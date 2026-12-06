<#
.SYNOPSIS
    Asks the autodev loop to stop after the current cycle finishes.
#>
$repo = Split-Path -Parent $PSScriptRoot
$stop = Join-Path (Join-Path $repo '.autodev') 'STOP'
New-Item -ItemType File -Path $stop -Force | Out-Null
Write-Host "Stop requested. The loop ends after the current cycle (or immediately if it is waiting)." -ForegroundColor Yellow
