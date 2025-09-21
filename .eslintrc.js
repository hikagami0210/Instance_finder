module.exports = {
  extends: [
    "eslint:recommended",
    "@typescript-eslint",
    "plugin:@figma/figma-plugins/recommended",
  ],
  parser: "@typescript-eslint/parser",
  parserOptions: {
    ecmaVersion: 2022,
    sourceType: "module",
    project: "./tsconfig.json",
  },
  plugins: ["@typescript-eslint", "@figma/figma-plugins"],
  root: true,
  env: {
    browser: true,
    es2022: true,
    node: true,
  },
  globals: {
    figma: "readonly",
    parent: "readonly",
    __html__: "readonly",
    InstanceNode: "readonly",
    ComponentNode: "readonly",
    ComponentSetNode: "readonly",
    BaseNode: "readonly",
    PageNode: "readonly",
    SceneNode: "readonly",
  },
  rules: {
    "no-unused-vars": [
      "error",
      {
        argsIgnorePattern: "^_",
        varsIgnorePattern: "^_",
        caughtErrorsIgnorePattern: "^_",
      },
    ],
  },
  ignorePatterns: [
    "node_modules/",
    "dist/",
    "vite.config.ts",
    "postcss.config.js",
    "tailwind.config.js",
    ".eslintrc.js",
  ],
};
