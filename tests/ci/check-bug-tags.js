import { readFileSync } from 'node:fs'
import process from 'node:process'
import { pathToFileURL } from 'node:url'

/**
 * Collects known-bug assertions that passed and failed from a Vitest JSON report.
 */
export function collectBugResults(report) {
  if (!Array.isArray(report.testResults)) {
    throw new TypeError('Vitest report must contain testResults')
  }

  const bugResults = []
  for (const file of report.testResults) {
    for (const assertion of file.assertionResults || []) {
      if (assertion.fullName.includes('[BUG]') || /\[BUG: [^\]]+\]/.test(assertion.fullName)) {
        bugResults.push({ name: assertion.fullName, status: assertion.status })
      }
    }
  }
  if (bugResults.length === 0) {
    throw new Error('Vitest report contains no [BUG] tests')
  }
  return bugResults
}

/**
 * Reports failing known-bug tests and exits unsuccessfully if a tagged test passes.
 */
export function checkBugTags(report) {
  const results = collectBugResults(report)
  const stale = results.filter(({ status }) => status === 'passed')
  for (const { name, status } of results) {
    if (status === 'failed') {
      globalThis.console.log(`FAIL ${name}`)
    }
  }
  for (const { name } of stale) {
    globalThis.console.error(`STALE [BUG] tag: ${name}`)
  }
  return stale.length === 0
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const reportPath = process.argv[2]
  if (!reportPath) {
    throw new Error('Usage: node tests/ci/check-bug-tags.js <vitest-json-report>')
  }
  const report = JSON.parse(readFileSync(reportPath, 'utf8'))
  if (!checkBugTags(report)) {
    process.exitCode = 1
  }
}
