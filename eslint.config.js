import eslint from "@eslint/js";
import tseslint from "typescript-eslint";
import globals from "globals";

export default tseslint.config(
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: {
      globals: globals.node,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    ignores: [
      "artifacts/**",
      "cache/**",
      "typechain-types/**",
      "frontend/**",
      "dist/**",
      "eslint.config.js",
      "hardhat.config.cjs",
      "scripts/deploy.cjs",
      "scripts/register-agent.cjs",
    ],
  },
);
