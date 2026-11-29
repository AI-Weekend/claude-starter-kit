import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["node_modules/**"] },
  ...tseslint.configs.recommended,
  { files: ["app/**/*.ts", "mcp/**/*.ts"], rules: { "no-console": "error" } },
);
