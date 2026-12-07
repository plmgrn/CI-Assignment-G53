import { describe, expect, it, vi } from 'vitest'
import { checkBugTags, collectBugResults } from './check-bug-tags.js'

describe('known-bug tag checker', () => {
  it('finds a passing tagged assertion in a Vitest report', () => {
    const report = {
      testResults: [{
        assertionResults: [
          { fullName: 'unit [BUG: no matching filter results] broken behavior', status: 'passed' },
          { fullName: 'unit normal behavior', status: 'failed' },
        ],
      }],
    }

    expect(collectBugResults(report)).toEqual([
      { name: 'unit [BUG: no matching filter results] broken behavior', status: 'passed' },
    ])
  })

  it('prints failing tagged assertions and accepts a report with no stale tags', () => {
    const log = vi.spyOn(globalThis.console, 'log').mockImplementation(() => {})
    const report = {
      testResults: [{
        assertionResults: [{ fullName: 'unit [BUG: missing pagination results] lost chunk', status: 'failed' }],
      }],
    }

    expect(checkBugTags(report)).toBe(true)
    expect(log).toHaveBeenCalledWith('FAIL unit [BUG: missing pagination results] lost chunk')
    log.mockRestore()
  })

  it('rejects a tagged assertion that passes', () => {
    const error = vi.spyOn(globalThis.console, 'error').mockImplementation(() => {})
    const report = {
      testResults: [{
        assertionResults: [{ fullName: 'unit [BUG: spoofed Map detection] spoofed Map', status: 'passed' }],
      }],
    }

    expect(checkBugTags(report)).toBe(false)
    expect(error).toHaveBeenCalledWith('STALE [BUG] tag: unit [BUG: spoofed Map detection] spoofed Map')
    error.mockRestore()
  })
})
