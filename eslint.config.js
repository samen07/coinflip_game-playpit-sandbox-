const globals = require("globals");

module.exports = [
  {
    ignores: ["backend/node_modules/**", "backend/src/**"],
  },
  {
    files: ["backend/**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "commonjs",
      globals: globals.node,
    },
  },
  {
    files: ["frontend/**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "script",
      globals: globals.browser,
    },
  },
  {
    rules: {
      "no-async-promise-executor": "error",
      "no-await-in-loop": "error",
      "no-constant-binary-expression": "error",
      "no-eval": "error",
      "no-implied-eval": "error",
      "no-new-func": "error",
      "no-prototype-builtins": "error",
      "no-self-assign": "error",
      "no-unreachable": "error",
      "no-unsafe-finally": "error",
      "no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern:
            "^(register|login|closeCustomAlert|playGame|exitGame|selectColor|goAddMoneyPage|addMoney|goGamePage)$",
        },
      ],
      "no-useless-catch": "error",
      "no-var": "error",
      "no-constant-condition": "error",
      "no-undef": "error",
    },
  },
];
