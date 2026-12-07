<#
.SYNOPSIS
    Runs Claude Code forever on this repository, one fresh session per development cycle.

.DESCRIPTION
    Every cycle starts a NEW Claude Code session (clean context, so the conversation never
    needs to be compacted). The session reads .autodev/PROMPT.md and performs exactly one
    development cycle: orient, recover, build / research / audit, verify, commit, push.

    - Usage limit reached: waits until the reset time printed by Claude Code (or probes again
      every -LimitProbeMinutes when the time cannot be read), then continues.
    - Other failures: retries with exponential backoff (1, 2, 4 ... up to 30 minutes).
    - A cycle that runs longer than -CycleTimeoutMinutes is stopped; the next cycle recovers.
    - Keeps Windows awake while the loop runs.
    - Stop gracefully: create the file .autodev\STOP (scripts\stop-autodev.ps1 does it).
      The running cycle finishes first.

    Works with Windows PowerShell 5.1 and PowerShell 7+.

.EXAMPLE
    powershell -ExecutionPolicy Bypass -File .\scripts\autodev.ps1

.EXAMPLE
    pwsh -File .\scripts\autodev.ps1 -Model opus -CycleTimeoutMinutes 300

.EXAMPLE
    pwsh -File .\scripts\autodev.ps1 -MaxCycles 1      # run a single test cycle
#>
[CmdletBinding()]
param(
    # Repository root. Defaults to the parent folder of this script.
    [string]$RepoPath = '',

    # Optional model alias or full name (for example: opus, sonnet). Empty = account default.
    [string]$Model = 'opus',

    # Optional effort level passed to Claude Code (for example: high). Empty = default.
    [string]$Effort = 'medium',

    # auto = a safety classifier reviews each action (recommended).
    # bypassPermissions = no checks at all; only inside a VM or a dedicated user account.
    [ValidateSet('auto', 'bypassPermissions')]
    [string]$PermissionMode = 'auto',

    [int]$CycleTimeoutMinutes = 240,
    [int]$PauseBetweenCyclesSeconds = 20,
    [int]$LimitProbeMinutes = 20,

    # 0 = run forever.
    [int]$MaxCycles = 0,

    # Number of per-cycle log files to keep (two files per cycle).
    [int]$KeepLogFiles = 400
)

$ErrorActionPreference = 'Continue'

# ---------------------------------------------------------------------------------------------
# Paths
# ---------------------------------------------------------------------------------------------
if (-not $RepoPath) { $RepoPath = Split-Path -Parent $PSScriptRoot }
$RepoPath   = (Resolve-Path -LiteralPath $RepoPath).Path
$AutodevDir = Join-Path $RepoPath '.autodev'
$PromptFile = Join-Path $AutodevDir 'PROMPT.md'
$StopFile   = Join-Path $AutodevDir 'STOP'
$LogDir     = Join-Path $AutodevDir 'logs'
$MainLog    = Join-Path $LogDir 'autodev.log'
$EmptyInput = Join-Path $LogDir 'empty-stdin.txt'

if (-not (Test-Path -LiteralPath $LogDir)) { New-Item -ItemType Directory -Path $LogDir -Force | Out-Null }
[IO.File]::WriteAllText($EmptyInput, '')

$CyclePrompt = 'Read the file .autodev/PROMPT.md and execute exactly ONE autonomous development ' +
               'cycle as it describes. Never ask the user anything: decide, document and continue.'

# ---------------------------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------------------------
function Write-Log {
    param([string]$Message, [string]$Level = 'INFO')
    $line = '{0} [{1}] {2}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $Level, $Message
    $color = 'Gray'
    if ($Level -eq 'WARN')  { $color = 'Yellow' }
    if ($Level -eq 'ERROR') { $color = 'Red' }
    if ($Level -eq 'OK')    { $color = 'Green' }
    Write-Host $line -ForegroundColor $color
    try { Add-Content -LiteralPath $MainLog -Value $line -Encoding UTF8 } catch { }
}

function Get-Prop {
    param($Obj, [string]$Name)
    if ($null -eq $Obj) { return $null }
    $p = $Obj.PSObject.Properties[$Name]
    if ($p) { return $p.Value }
    return $null
}

function Get-EventText {
    param($Evt)
    $content = Get-Prop (Get-Prop $Evt 'message') 'content'
    $texts = @()
    foreach ($c in @($content)) {
        $t = Get-Prop $c 'text'
        if ($t) { $texts += [string]$t }
    }
    return ($texts -join ' ')
}

function ConvertTo-Arg {
    param([string]$Value)
    if ($Value -notmatch '[\s"]') { return $Value }
    return '"' + ($Value -replace '"', '\"') + '"'
}

# Keep Windows awake (ES_CONTINUOUS | ES_SYSTEM_REQUIRED) while the loop runs.
$keepAwakeSignature = @'
[DllImport("kernel32.dll", SetLastError = true)]
public static extern uint SetThreadExecutionState(uint esFlags);
'@
try { Add-Type -Namespace AutoDev -Name Power -MemberDefinition $keepAwakeSignature -ErrorAction Stop } catch { }

function Set-KeepAwake {
    param([bool]$On)
    try {
        if ($On) { [void][AutoDev.Power]::SetThreadExecutionState([uint32]2147483649) }
        else     { [void][AutoDev.Power]::SetThreadExecutionState([uint32]2147483648) }
    } catch { }
}

function Get-ClaudeVersion {
    param([string]$ClaudePath)
    try {
        $out = (& $ClaudePath --version 2>$null | Out-String)
        $m = [regex]::Match($out, '(\d+)\.(\d+)\.(\d+)')
        if ($m.Success) { return [version]('{0}.{1}.{2}' -f $m.Groups[1].Value, $m.Groups[2].Value, $m.Groups[3].Value) }
    } catch { }
    return $null
}

function Get-LastActivity {
    param([string]$File)
    try {
        $lines = @(Get-Content -LiteralPath $File -Tail 8 -Encoding UTF8 -ErrorAction Stop)
        [array]::Reverse($lines)
        foreach ($l in $lines) {
            if (-not $l -or -not $l.TrimStart().StartsWith('{')) { continue }
            $e = $l | ConvertFrom-Json -ErrorAction Stop
            if ((Get-Prop $e 'type') -ne 'assistant') { continue }
            foreach ($c in @(Get-Prop (Get-Prop $e 'message') 'content')) {
                $ct = Get-Prop $c 'type'
                if ($ct -eq 'tool_use') { return 'last tool: ' + (Get-Prop $c 'name') }
                if ($ct -eq 'text') {
                    $t = ([string](Get-Prop $c 'text')) -replace '\s+', ' '
                    return 'last message: ' + $t.Substring(0, [Math]::Min(100, $t.Length))
                }
            }
        }
    } catch { }
    return ''
}

function Get-CycleOutcome {
    param([string]$OutFile, [string]$ErrFile, [int]$ExitCode)
    $tail = @()
    if (Test-Path -LiteralPath $OutFile) { $tail = @(Get-Content -LiteralPath $OutFile -Tail 80 -Encoding UTF8) }
    $errText = ''
    if (Test-Path -LiteralPath $ErrFile) {
        $raw = Get-Content -LiteralPath $ErrFile -Raw -Encoding UTF8
        if ($raw) { $errText = [string]$raw }
    }

    $resultText = ''
    $isError = $false
    $cost = $null
    $apiErrorText = ''
    foreach ($line in $tail) {
        if (-not $line -or -not $line.TrimStart().StartsWith('{')) { continue }
        try { $evt = $line | ConvertFrom-Json -ErrorAction Stop } catch { continue }
        if ((Get-Prop $evt 'type') -eq 'result') {
            $resultText = [string](Get-Prop $evt 'result')
            $isError    = [bool](Get-Prop $evt 'is_error')
            $cost       = Get-Prop $evt 'total_cost_usd'
        }
        # Final API errors arrive as synthetic assistant messages. Transient retries
        # (type "system", subtype "api_retry") are ignored on purpose.
        if ((Get-Prop $evt 'isApiErrorMessage') -or (((Get-Prop $evt 'type') -eq 'assistant') -and (Get-Prop $evt 'error'))) {
            $apiErrorText += ' ' + [string](Get-Prop $evt 'error') + ' ' + (Get-EventText $evt)
        }
    }

    $sawResult = $false
    foreach ($line in $tail) { if ($line -match '"type"\s*:\s*"result"') { $sawResult = $true; break } }

    $diag = ($resultText + ' ' + $apiErrorText + ' ' + $errText).Trim()
    $failed = ($ExitCode -ne 0) -or $isError -or ((-not $sawResult) -and ($apiErrorText.Trim().Length -gt 0))

    $kind = 'ok'
    if ($failed) {
        $kind = 'error'
        if ($diag -match "(?i)(hit your [a-z0-9 .'-]*limit|usage limit|limit reached|out of extra usage|rate_limit)") {
            $kind = 'limit'
        } elseif ($diag -match '(?i)(not logged in|/login|invalid api key|authentication_failed|oauth token)') {
            $kind = 'auth'
        }
    }
    $short = $diag -replace '\s+', ' '
    if ($short.Length -gt 400) { $short = $short.Substring(0, 400) + '...' }
    return @{ Kind = $kind; Text = $diag; Short = $short; Cost = $cost }
}

function Get-ResetTime {
    # Understands messages such as:
    #   "You've hit your session limit - resets 3:45pm"
    #   "You've hit your weekly limit - resets Mon 12:00am"
    #   "You're out of extra usage - resets 6:40pm (America/New_York)"
    #   "Claude AI usage limit reached|1717000000"
    #   "resets in 2h 15m"
    param([string]$Text)
    $now = Get-Date

    $m = [regex]::Match($Text, 'limit reached\|(\d{10})')
    if ($m.Success) { return [DateTimeOffset]::FromUnixTimeSeconds([int64]$m.Groups[1].Value).LocalDateTime }

    $m = [regex]::Match($Text, '(?i)resets?\s+in\s*:?\s*(?:(\d+)\s*d)?\s*(?:(\d+)\s*h)?\s*(?:(\d+)\s*m)?')
    if ($m.Success -and ($m.Groups[1].Success -or $m.Groups[2].Success -or $m.Groups[3].Success)) {
        $t = $now
        if ($m.Groups[1].Success) { $t = $t.AddDays([int]$m.Groups[1].Value) }
        if ($m.Groups[2].Success) { $t = $t.AddHours([int]$m.Groups[2].Value) }
        if ($m.Groups[3].Success) { $t = $t.AddMinutes([int]$m.Groups[3].Value) }
        return $t
    }

    $m = [regex]::Match($Text, '(?i)resets?\s+(?:at\s+)?(?:(mon|tue|wed|thu|fri|sat|sun)[a-z]*\.?\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)?')
    if (-not $m.Success) { return $null }
    $hour = [int]$m.Groups[2].Value
    $minute = 0
    if ($m.Groups[3].Success) { $minute = [int]$m.Groups[3].Value }
    if ($m.Groups[4].Success) {
        $ampm = $m.Groups[4].Value.ToLowerInvariant()
        if ($ampm -eq 'pm' -and $hour -lt 12) { $hour += 12 }
        if ($ampm -eq 'am' -and $hour -eq 12) { $hour = 0 }
    }
    if ($hour -gt 23 -or $minute -gt 59) { return $null }

    # Optional IANA time zone in parentheses, e.g. "(America/Sao_Paulo)". Converted when the
    # .NET runtime understands IANA ids (PowerShell 7); otherwise local time is assumed.
    $tz = $null
    $tzMatch = [regex]::Match($Text, '\(([A-Za-z_]+/[A-Za-z_/+\-]+)\)')
    if ($tzMatch.Success) {
        try { $tz = [TimeZoneInfo]::FindSystemTimeZoneById($tzMatch.Groups[1].Value) } catch { $tz = $null }
    }
    $nowRef = $now
    if ($tz) { $nowRef = [TimeZoneInfo]::ConvertTime($now, $tz) }

    $candidate = [datetime]::SpecifyKind($nowRef.Date.AddHours($hour).AddMinutes($minute), [DateTimeKind]::Unspecified)
    if ($m.Groups[1].Success) {
        $days = @{ sun = 0; mon = 1; tue = 2; wed = 3; thu = 4; fri = 5; sat = 6 }
        $target = $days[$m.Groups[1].Value.Substring(0, 3).ToLowerInvariant()]
        $delta = ($target - [int]$nowRef.DayOfWeek + 7) % 7
        $candidate = $candidate.AddDays($delta)
        if ($candidate -le $nowRef) { $candidate = $candidate.AddDays(7) }
    } elseif ($candidate -le $nowRef) {
        $candidate = $candidate.AddDays(1)
    }
    if ($tz) {
        try { $candidate = [TimeZoneInfo]::ConvertTime($candidate, $tz, [TimeZoneInfo]::Local) } catch { }
    }

    $wait = $candidate - $now
    if ($wait.TotalMinutes -lt 0 -or $wait.TotalDays -gt 8) { return $null }
    return $candidate
}

function Wait-Until {
    # Returns $false when a STOP was requested during the wait.
    param([datetime]$Until, [string]$Reason)
    $mins = [Math]::Max(0, ($Until - (Get-Date)).TotalMinutes)
    Write-Log ('{0}. Waiting until {1:yyyy-MM-dd HH:mm} ({2:N0} min).' -f $Reason, $Until, $mins) 'WARN'
    $nextNote = (Get-Date).AddMinutes(30)
    while ((Get-Date) -lt $Until) {
        if (Test-Path -LiteralPath $StopFile) { return $false }
        Set-KeepAwake $true
        Start-Sleep -Seconds 30
        if ((Get-Date) -ge $nextNote) {
            Write-Log ('Still waiting: {0:N0} min left.' -f ($Until - (Get-Date)).TotalMinutes)
            $nextNote = (Get-Date).AddMinutes(30)
        }
    }
    return $true
}

function Invoke-SafetyPush {
    # The agent pushes its own commits. This only catches commits that were made but not pushed
    # (for example when the network failed at the end of a cycle). It never commits anything.
    Push-Location -LiteralPath $RepoPath
    try {
        $upstream = (& git rev-parse --abbrev-ref --symbolic-full-name '@{u}' 2>$null)
        if ($LASTEXITCODE -eq 0 -and $upstream) {
            $ahead = (& git rev-list --count '@{u}..HEAD' 2>$null)
            if ($LASTEXITCODE -eq 0 -and $ahead -and [int]$ahead -gt 0) {
                Write-Log ('{0} unpushed commit(s); pushing to {1}.' -f $ahead, $upstream)
                $pushOut = (& git push --quiet 2>&1 | Out-String)
                if ($LASTEXITCODE -ne 0) { Write-Log ('git push failed: ' + $pushOut.Trim()) 'WARN' }
            }
        }
        $dirty = (& git status --porcelain 2>$null | Out-String)
        if ($dirty.Trim()) { Write-Log 'Working tree has uncommitted changes; the next cycle will recover them.' 'WARN' }
    } finally {
        Pop-Location
    }
}

function Remove-OldLogs {
    $files = @(Get-ChildItem -LiteralPath $LogDir -Filter 'cycle-*' -File -ErrorAction SilentlyContinue |
               Sort-Object LastWriteTime -Descending)
    if ($files.Count -gt $KeepLogFiles) {
        $files | Select-Object -Skip $KeepLogFiles | Remove-Item -Force -ErrorAction SilentlyContinue
    }
}

function Stop-ProcessTree {
    param([int]$ProcessId)
    & taskkill.exe /PID $ProcessId /T /F 2>&1 | Out-Null
}

# ---------------------------------------------------------------------------------------------
# Pre-flight checks
# ---------------------------------------------------------------------------------------------
$claudeCmd = Get-Command claude -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $claudeCmd) {
    Write-Log "Claude Code was not found. Install it with:  irm https://claude.ai/install.ps1 | iex" 'ERROR'
    exit 1
}
$Claude = $claudeCmd.Source

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Log 'Git was not found. Install Git for Windows: https://git-scm.com/download/win' 'ERROR'
    exit 1
}
& git -C $RepoPath rev-parse --is-inside-work-tree 2>$null | Out-Null
if ($LASTEXITCODE -ne 0) { Write-Log "$RepoPath is not a git repository." 'ERROR'; exit 1 }
if (-not (Test-Path -LiteralPath $PromptFile)) { Write-Log "Missing $PromptFile" 'ERROR'; exit 1 }

$remote = (& git -C $RepoPath remote 2>$null | Out-String).Trim()
if (-not $remote) { Write-Log 'No git remote configured: commits will stay local until you add one.' 'WARN' }

$version = Get-ClaudeVersion $Claude
$supportsPromptsFlag = $true
if ($version) {
    Write-Log ('Claude Code {0} at {1}' -f $version, $Claude)
    if ($version -lt [version]'2.1.259') {
        $supportsPromptsFlag = $false
        Write-Log 'This Claude Code version is old. Run "claude update" for the best unattended behaviour.' 'WARN'
    }
} else {
    Write-Log "Could not read the Claude Code version (continuing). Path: $Claude" 'WARN'
}

# One loop per repository.
$hasher = New-Object System.Security.Cryptography.SHA256Managed
$hash = [BitConverter]::ToString($hasher.ComputeHash([Text.Encoding]::UTF8.GetBytes($RepoPath.ToLowerInvariant()))).Replace('-', '').Substring(0, 16)
$mutex = New-Object System.Threading.Mutex($false, "Local\autodev-$hash")
$haveMutex = $false
try { $haveMutex = $mutex.WaitOne(0) }
catch {
    # A previous loop that was killed leaves an abandoned mutex: we now own it.
    $ex = $_.Exception
    if ($ex -is [System.Threading.AbandonedMutexException] -or $ex.InnerException -is [System.Threading.AbandonedMutexException]) { $haveMutex = $true }
}
if (-not $haveMutex) { Write-Log 'Another autodev loop is already running for this repository.' 'ERROR'; exit 1 }

if (Test-Path -LiteralPath $StopFile) {
    Remove-Item -LiteralPath $StopFile -Force
    Write-Log 'Removed an old STOP file from a previous run.'
}

# Claude Code arguments for every cycle.
$claudeArgs = @('-p', $CyclePrompt, '--permission-mode', $PermissionMode, '--output-format', 'stream-json', '--verbose')
if ($supportsPromptsFlag) { $claudeArgs += @('--permission-prompts', 'none') }
if ($Model)  { $claudeArgs += @('--model', $Model) }
if ($Effort) { $claudeArgs += @('--effort', $Effort) }
$argString = ($claudeArgs | ForEach-Object { ConvertTo-Arg $_ }) -join ' '

Write-Log ('Autodev loop started for {0}. Permission mode: {1}. Stop with: scripts\stop-autodev.ps1' -f $RepoPath, $PermissionMode) 'OK'
if ($PermissionMode -eq 'bypassPermissions') {
    Write-Log 'bypassPermissions skips all safety checks. Use it only inside a VM or a dedicated Windows user.' 'WARN'
}

# ---------------------------------------------------------------------------------------------
# Main loop
# ---------------------------------------------------------------------------------------------
$cycle = 0
$consecutiveFailures = 0
Set-KeepAwake $true
try {
    while ($true) {
        if (Test-Path -LiteralPath $StopFile) { Write-Log 'STOP file found. Leaving the loop.' 'OK'; break }
        if ($MaxCycles -gt 0 -and $cycle -ge $MaxCycles) { Write-Log "Reached -MaxCycles $MaxCycles." 'OK'; break }

        $cycle++
        Remove-OldLogs
        $stamp   = Get-Date -Format 'yyyyMMdd-HHmmss'
        $outFile = Join-Path $LogDir ('cycle-{0:D5}-{1}.jsonl' -f $cycle, $stamp)
        $errFile = Join-Path $LogDir ('cycle-{0:D5}-{1}.err.log' -f $cycle, $stamp)

        Write-Log ('Cycle {0} starting (new Claude Code session).' -f $cycle)
        $started = Get-Date
        $proc = $null
        try {
            $proc = Start-Process -FilePath $Claude -ArgumentList $argString -WorkingDirectory $RepoPath `
                        -NoNewWindow -PassThru -RedirectStandardInput $EmptyInput `
                        -RedirectStandardOutput $outFile -RedirectStandardError $errFile -ErrorAction Stop
        } catch {
            Write-Log ('Could not start Claude Code: ' + $_.Exception.Message) 'ERROR'
        }
        if (-not $proc) {
            $consecutiveFailures++
            if (-not (Wait-Until -Until (Get-Date).AddMinutes([Math]::Min(30, 2 * $consecutiveFailures)) -Reason 'Retrying the start')) { break }
            continue
        }
        $null = $proc.Handle   # keeps ExitCode available after the process ends

        $deadline = $started.AddMinutes($CycleTimeoutMinutes)
        $nextBeat = $started.AddMinutes(5)
        $timedOut = $false
        while (-not $proc.WaitForExit(15000)) {
            Set-KeepAwake $true
            $now = Get-Date
            if ($now -ge $deadline) {
                Write-Log ('Cycle {0} exceeded {1} minutes; stopping it. The next cycle will recover.' -f $cycle, $CycleTimeoutMinutes) 'WARN'
                Stop-ProcessTree -ProcessId $proc.Id
                $null = $proc.WaitForExit(30000)
                $timedOut = $true
                break
            }
            if ($now -ge $nextBeat) {
                $sizeKb = 0
                if (Test-Path -LiteralPath $outFile) { $sizeKb = (Get-Item -LiteralPath $outFile).Length / 1KB }
                $note = ''
                if (Test-Path -LiteralPath $StopFile) { $note = ' | STOP requested: will stop after this cycle' }
                Write-Log ('Cycle {0}: {1:N0} min, log {2:N0} KB. {3}{4}' -f $cycle, ($now - $started).TotalMinutes, $sizeKb, (Get-LastActivity $outFile), $note)
                $nextBeat = $now.AddMinutes(5)
            }
        }

        $exitCode = -1
        try { $exitCode = [int]$proc.ExitCode } catch { }
        $minutes = ((Get-Date) - $started).TotalMinutes

        if ($timedOut) {
            Invoke-SafetyPush
            Start-Sleep -Seconds $PauseBetweenCyclesSeconds
            continue
        }

        $outcome = Get-CycleOutcome -OutFile $outFile -ErrFile $errFile -ExitCode $exitCode

        if ($outcome.Kind -eq 'ok') {
            $consecutiveFailures = 0
            $costNote = ''
            if ($null -ne $outcome.Cost) { $costNote = (' | estimated cost {0:N2} USD' -f [double]$outcome.Cost) }
            Write-Log ('Cycle {0} finished in {1:N0} min{2}.' -f $cycle, $minutes, $costNote) 'OK'
            Invoke-SafetyPush
            Start-Sleep -Seconds $PauseBetweenCyclesSeconds
        }
        elseif ($outcome.Kind -eq 'limit') {
            Write-Log ('Cycle {0}: usage limit. {1}' -f $cycle, $outcome.Short) 'WARN'
            Invoke-SafetyPush
            $reset = Get-ResetTime $outcome.Text
            if ($reset) { $until = $reset.AddMinutes(2); $why = 'Usage limit reached (reset time read from Claude Code)' }
            else { $until = (Get-Date).AddMinutes($LimitProbeMinutes); $why = 'Usage limit reached (reset time unknown, probing again)' }
            if (-not (Wait-Until -Until $until -Reason $why)) { Write-Log 'STOP requested during the wait.' 'OK'; break }
        }
        elseif ($outcome.Kind -eq 'auth') {
            Write-Log ('Cycle {0}: authentication problem. Open a terminal, run "claude" and use /login. {1}' -f $cycle, $outcome.Short) 'ERROR'
            if (-not (Wait-Until -Until (Get-Date).AddMinutes(15) -Reason 'Waiting for you to log in again')) { break }
        }
        else {
            $consecutiveFailures++
            $backoff = [Math]::Min(30, [Math]::Pow(2, $consecutiveFailures - 1))
            Write-Log ('Cycle {0} failed (exit {1}, failure #{2}). {3}' -f $cycle, $exitCode, $consecutiveFailures, $outcome.Short) 'ERROR'
            Write-Log ('Details: {0} and {1}' -f $outFile, $errFile) 'ERROR'
            Invoke-SafetyPush
            if (-not (Wait-Until -Until (Get-Date).AddMinutes($backoff) -Reason 'Backing off after a failure')) { break }
        }
    }
}
finally {
    Set-KeepAwake $false
    if ($haveMutex) { try { $mutex.ReleaseMutex() } catch { } }
    Write-Log 'Autodev loop stopped.' 'OK'
}
