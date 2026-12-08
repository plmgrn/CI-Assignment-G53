import { readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import console from 'node:console'
import process from 'node:process'
import { pathToFileURL } from 'node:url'

/**
 * Lists the .js files directly inside a directory; subdirectories such as src/.internal are not entry points.
 */
export function listSourceFiles(dir) {
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.js'))
    .map((entry) => join(dir, entry.name))
}

/**
 * Imports each file and returns the ones that fail to load (syntax errors, broken imports).
 */
export async function findBrokenModules(files) {
  const failures = []
  for (const file of files) {
    try {
      await import(pathToFileURL(resolve(file)).href)
    } catch (error) {
      failures.push({ file, message: error.message })
    }
  }
  return failures
}

async function main() {
  const files = listSourceFiles(process.argv[2] || 'src')
  if (files.length === 0) {
    console.error('No source files found to import')
    process.exit(1)
  }

  const failures = await findBrokenModules(files)
  for (const { file, message } of failures) {
    console.error(`FAIL ${file}: ${message}`)
  }
  if (failures.length > 0) process.exit(1)
  console.log(`Imported ${files.length} modules successfully`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main()
}
