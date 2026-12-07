import reactHooks from "eslint-plugin-react-hooks";
import root from "../../eslint.config.mjs";

export default [
  ...root,
  { ignores: ["metro.config.js"] },
  {
    // CH-010: the classic hook rules only; the React Compiler rules in the plugin's
    // recommended preset are evaluated separately (see BACKLOG CH-011).
    files: ["**/*.{ts,tsx}"],
    plugins: { "react-hooks": reactHooks },
    rules: {
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "error",
    },
  },
];
