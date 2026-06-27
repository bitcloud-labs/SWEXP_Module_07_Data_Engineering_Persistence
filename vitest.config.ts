import { defineConfig } from 'vitest/config';

// `node:sqlite` is a Node built-in (>= 22.5) but it is newer than the builtin list
// bundled with this Vite version, so Vite tries to bundle it and fails. This plugin
// intercepts the specifier and hands back a module that pulls the real engine from
// Node at runtime via `createRequire`. The labs import `node:sqlite` normally.
function nodeSqlitePlugin() {
  const VIRTUAL = '\0virtual:node-sqlite';
  return {
    name: 'node-sqlite-builtin',
    enforce: 'pre' as const,
    resolveId(id: string) {
      if (id === 'node:sqlite' || id === 'sqlite') return VIRTUAL;
      return null;
    },
    load(id: string) {
      if (id === VIRTUAL) {
        return [
          "import { createRequire } from 'node:module';",
          "const require = createRequire(import.meta.url);",
          "const sqlite = require('node:sqlite');",
          'export const DatabaseSync = sqlite.DatabaseSync;',
          'export const StatementSync = sqlite.StatementSync;',
          'export default sqlite;',
        ].join('\n');
      }
      return null;
    },
  };
}

export default defineConfig({
  plugins: [nodeSqlitePlugin()],
  test: {
    include: ['labs/**/tests/**/*.test.ts', 'assignments/**/tests/**/*.test.ts'],
    typecheck: {
      enabled: false, // turned on by `npm run test:types` / the grader
      include: ['labs/**/tests/**/*.test-d.ts', 'assignments/**/tests/**/*.test-d.ts'],
      tsconfig: 'tsconfig.json',
    },
  },
});
