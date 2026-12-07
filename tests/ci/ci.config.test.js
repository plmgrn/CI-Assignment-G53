import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const workflow = readFileSync(resolve('.github/workflows/ci.yml'), 'utf8')
const coverageConfig = readFileSync(resolve('vitest.ci.config.js'), 'utf8')
const mutationConfig = readFileSync(resolve('stryker.config.json'), 'utf8')
const vitestConfig = readFileSync(resolve('vitest.config.js'), 'utf8')

describe('CI testing policy', () => {
  it('defines unit, integration, and E2E groups for push validation', () => {
    expect(workflow).toContain('Unit and integration tests')
    expect(workflow).toContain("run: npx vitest run tests/e2e --testNamePattern '\\[smoke\\]'")
    expect(workflow).toContain('Full E2E suite on default branch')
    expect(workflow).toContain('github.event.repository.default_branch')
  })

  it('tags known-failing tests with readable bug-linked CI output', () => {
    expect(workflow).toContain("continue-on-error: true")
    expect(workflow).toContain("--testNamePattern '\\[BUG'")
    expect(workflow).toContain("--testNamePattern '^(?!.*\\[BUG).*$'")
    expect(workflow).toContain('node tests/ci/check-bug-tags.js known-bug-tests.json')
  })

  it('defines and enforces line and branch coverage thresholds', () => {
    expect(coverageConfig).toContain('lines: 80')
    expect(coverageConfig).toContain('branches: 80')
    expect(coverageConfig).toContain('perFile: true')
    expect(workflow).toContain('--config vitest.ci.config.js --coverage')
  })

  it('defines the scheduled and change-triggered mutation run', () => {
    const job = workflow.match(/^  mutation:[ \t]*\r?\n((?:[ \t]{4,}[^\r\n]*(?:\r?\n|$)|[ \t]*\r?\n)*)/m)?.[1] || ''
    const pkg = JSON.parse(readFileSync(resolve('package.json'), 'utf8'))
    const config = JSON.parse(mutationConfig)

    expect(workflow).toContain("cron: '0 6 * * 1'")
    expect(workflow).toContain("github.event_name == 'pull_request'")
    expect(workflow).toContain("github.event_name == 'workflow_dispatch'")
    expect(workflow).toContain('npm run test:mutation')
    expect(mutationConfig).toContain('"thresholds"')
    expect(workflow).toMatch(/^  schedule:\r?\n[ \t]+- cron: ['"][^'"]+['"]/m)
    expect(workflow).toContain("git diff --name-only \"$BASE_SHA...$HEAD_SHA\" -- src tests")
    expect(job).toContain("needs: [mutation-path-filter]")
    expect(job).toContain("needs.mutation-path-filter.outputs.affected == 'true'")
    expect(job).toMatch(/^      - run: npm run test:mutation[ \t]*$/m)
    expect(job).not.toMatch(/^\s*continue-on-error:/m)
    expect(pkg.scripts['test:mutation']).toBe('stryker run')
    expect(config.thresholds.break).toBe(81.65)
    expect(config.thresholds.high).toBe(80)
    expect(config.reporters).toContain('clear-text')
    expect(config.reporters).toContain('html')
    expect(config.reporters).toContain('json')
    expect(vitestConfig).toContain("testNamePattern: '^(?!.*\\\\[BUG).*$'")
  })

  it('defines bounded retries and visible reporting for flaky tests', () => {
    expect(workflow).toContain('--retry=1')
    expect(workflow).toContain('--reporter=verbose')
  })
})
