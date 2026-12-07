import { defineConfig } from 'vitest/config'
import baseConfig from './vitest.config.js'

export default defineConfig({
  ...baseConfig,
  test: {
    ...baseConfig.test,
    coverage: {
      ...baseConfig.test.coverage,
      include: [
        'src/add.js',
        'src/chunk.js',
        'src/clamp.js',
        'src/filter.js',
        'src/get.js',
        'src/isEmpty.js',
        'src/reduce.js',
        'src/slice.js',
        'src/toNumber.js',
        'src/upperFirst.js',
      ],
      thresholds: {
        perFile: true,
        lines: 80,
        branches: 80,
      },
    },
  },
})
