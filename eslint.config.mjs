import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  // .runtime/** holds local server logs and throwaway git worktrees (AGENTS.md);
  // a nested worktree's own .next output is not this repository's source.
  globalIgnores([".next/**", "out/**", "node_modules/**", ".runtime/**"]),
]);
