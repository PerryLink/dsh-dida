// check-bundle-id.mjs — offline assertion that the built client bundle loads
// under the package name. The host's client module system keys its boot graph
// by npm package name (`graphRow(packageName, ...)` in
// packages/client/modules/src/index.ts) and refuses a bundle whose
// `window.__ModuleLoader__.load({ id })` differs:
// `client-modules: loaded without registering "<package name>" ...`
// (packages/client/modules/src/client/system.ts). Run after `pnpm run build`.
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createContext, runInContext } from 'node:vm'

const repo = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')
const pkg = JSON.parse(readFileSync(join(repo, 'package.json'), 'utf8'))
const bundle = join(repo, 'lib/client.js')
if (!existsSync(bundle)) {
  console.error('check-bundle-id: lib/client.js is missing — run `pnpm run build` first')
  process.exit(1)
}

// Execute the bundle against a fake loader: the top level only calls
// `window.__ModuleLoader__.load({ id, factory })`, so capturing that handoff
// needs no DOM and no React. The factory is never invoked.
const source = readFileSync(bundle, 'utf8')
let handoff
const sandbox = {
  window: {
    __ModuleLoader__: {
      load(registration) {
        handoff = registration
      },
    },
  },
}
runInContext(source, createContext(sandbox), { filename: bundle })

const failures = []
if (handoff === undefined) {
  failures.push('lib/client.js did not call window.__ModuleLoader__.load')
} else {
  if (handoff.id !== pkg.name) {
    failures.push(`load() registers id ${JSON.stringify(handoff.id)}, package.json#name is ${JSON.stringify(pkg.name)}`)
  }
  if (typeof handoff.factory !== 'function') failures.push('the load() handoff carries no factory function')
}
const clientExport = pkg.exports?.['./client']?.default
if (clientExport !== './lib/client.js') failures.push(`package.json#exports["./client"].default is ${JSON.stringify(clientExport)}, expected "./lib/client.js"`)
if (pkg.dsh?.client?.platform !== 'web') failures.push(`package.json#dsh.client.platform is ${JSON.stringify(pkg.dsh?.client?.platform)}, expected "web"`)

if (failures.length > 0) {
  console.error('check-bundle-id failed:')
  for (const failure of failures) console.error(`  - ${failure}`)
  process.exit(1)
}
console.log(`check-bundle-id: load() registers "${handoff.id}" == package.json#name; dsh.client.platform=web; exports["./client"]="${clientExport}"`)
