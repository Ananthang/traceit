import {defineConfig} from 'vitest/config';
import {resolve} from 'node:path';

// Vitest only defaults NODE_ENV to 'test' when unset; an ambient
// NODE_ENV=production makes react-dom resolve its production test-utils,
// where act() throws "React.act is not a function". Tests must always run
// against development builds.
process.env.NODE_ENV = 'test';

import {
  productionSourceGlobs,
  requiredVitestProjects,
} from './tools/verification/manifest.ts';

const includeByProject: Record<string, string[]> = {
  unit: ['tests/unit/**/*.test.ts', 'tests/unit/**/*.test.tsx'],
  'protocol-contracts': ['tests/contracts/**/*.test.ts'],
  indexeddb: ['tests/repository/**/*.test.ts'],
  'browser-runtime': ['tests/browser/**/*.test.ts'],
  'fixture-build': ['tests/builders/**/*.test.ts'],
};

// Only the unit layer renders components, so only it needs a DOM. The other
// layers stay on the node environment and keep their explicit stubs.
const environmentByProject: Record<string, 'jsdom' | 'node'> = {
  unit: 'jsdom',
};

const setupByProject: Record<string, string[]> = {
  unit: ['tests/setup/dom.ts'],
};

export default defineConfig({
  resolve: {
    alias: {
      '@/lib/utils': resolve('src/ui/primitives/cn.ts'),
      '@': resolve('src'),
    },
  },
  test: {
    // Project layers are derived from the verification manifest, so a layer
    // cannot be renamed in one place and silently missed in the other.
    projects: requiredVitestProjects.map((name) => ({
      extends: true,
      test: {
        name,
        include: includeByProject[name] ?? [],
        environment: environmentByProject[name] ?? 'node',
        setupFiles: setupByProject[name] ?? [],
      },
    })),
    coverage: {
      provider: 'v8',
      include: [...productionSourceGlobs],
      reporter: ['text', 'json', 'lcov'],
      reportsDirectory: 'coverage',
      thresholds: {
        // perFile makes the threshold a per-production-path requirement
        // rather than a global average one uncovered file can hide behind.
        perFile: true,
        statements: 100,
        branches: 100,
        functions: 100,
        lines: 100,
      },
    },
  },
});
