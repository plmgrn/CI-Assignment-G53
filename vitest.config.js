import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/**'],
      exclude: ['**/.internal/**', '**/node_modules/**'],
      thresholds: {
        statements: 40,
        branches: 30,
        functions: 20,
        lines: 40,
      },
    },
  },
})
