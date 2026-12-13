// verify-artifacts.mjs — gate the build output of the packed npm artifact:
// the host entry, the typert manifest, the client bundle, and the
// declaration tree must all exist, and no emitted JS may still import a
// `.ts` specifier (the ESM-crash trap).
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const repo = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')
const lib = join(repo, 'lib')
const required = [
  'lib/index.js',
  'lib/typert.host.js',
  'lib/client.js',
  'lib/types/index.d.ts',
  'lib/types/typert.host.d.ts',
  'lib/types/client/index.d.ts',
]
const missing = required.filter(file => !existsSync(join(repo, file)))
if (missing.length > 0) {
  console.error(`verify-artifacts: missing build outputs: ${missing.join(', ')}`)
  process.exit(1)
}

const offenders = []
const scan = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) scan(full)
    else if (entry.name.endsWith('.js')) {
      const text = readFileSync(full, 'utf8')
      if (/(?:from\s+|import\()['"]\.\.?\/[^'"]+\.tsx?['"]/.test(text)) offenders.push(full)
    }
  }
}
scan(lib)
if (offenders.length > 0) {
  console.error(`verify-artifacts: emitted .ts specifiers in: ${offenders.join(', ')}`)
  process.exit(1)
}

const client = readFileSync(join(repo, 'lib/client.js'), 'utf8')
// The registration id is the boot graph row id, which is the package name;
// derive it from package.json so a rename can never leave a stale banner here.
const pkg = JSON.parse(readFileSync(join(repo, 'package.json'), 'utf8'))
const banner = `window.__ModuleLoader__.load({ id: ${JSON.stringify(pkg.name)}, factory: (require) => {`
// The formatter may reflow the banner; compare on whitespace-normalized text.
if (!client.replace(/\s+/g, ' ').includes(banner)) {
  console.error(`verify-artifacts: client bundle missing the ModuleLoader banner with the package name "${pkg.name}"`)
  process.exit(1)
}
console.log(`verify-artifacts: ${required.length} outputs present, no .ts residue, banner intact (${statSync(lib).isDirectory() ? 'lib tree' : 'lib'})`)
