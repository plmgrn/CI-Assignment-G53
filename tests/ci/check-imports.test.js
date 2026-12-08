import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { findBrokenModules, listSourceFiles } from './check-imports.js'

let dir

afterEach(() => {
  if (dir) rmSync(dir, { recursive: true, force: true })
})

describe('check-imports', () => {
  it('lists only top-level .js files and skips subdirectories', () => {
    dir = mkdtempSync(join(tmpdir(), 'imports-'))
    mkdirSync(join(dir, '.internal'))
    writeFileSync(join(dir, 'a.js'), 'export default 1')
    writeFileSync(join(dir, '.internal', 'b.js'), 'export default 2')
    writeFileSync(join(dir, 'LICENSE'), 'text')

    expect(listSourceFiles(dir).sort()).toEqual([join(dir, 'a.js')])
  })

  it('reports modules that fail to load', async () => {
    dir = mkdtempSync(join(tmpdir(), 'imports-'))
    writeFileSync(join(dir, 'ok.js'), 'export default 1')
    writeFileSync(join(dir, 'syntax.js'), 'export default (')
    writeFileSync(join(dir, 'missing.js'), "import './nope.js'")

    const failures = await findBrokenModules(listSourceFiles(dir))

    expect(failures.map((f) => f.file.replace(dir, '').replace(/^[\\/]/, '')).sort()).toEqual(['missing.js', 'syntax.js'])
  })
})
