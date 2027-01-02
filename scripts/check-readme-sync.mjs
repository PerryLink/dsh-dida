// README sync gate: every README must carry the same number of `## ` sections
// as the English source, state the install command, link all 11 canonical
// READMEs in the language switcher, and contain every configuration-table key.
import { readFileSync, existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const FILES = [
  'README-en.md',
  'README.md',
  'README-zh-TW.md',
  'README-ja.md',
  'README-ko.md',
  'README-hi.md',
  'README-es.md',
  'README-pt.md',
  'README-fr.md',
  'README-de.md',
  'README-ru.md',
]
const INSTALL_RE = /dsh plugin --profile \S+ add (?:@perrylink\/)?dsh-dida/
const HEADER_CELLS = new Set([
  'Key', 'Flag', 'Option', 'Name', 'Setting', 'Field',
  '键', '配置键', '配置项', '参数', '选项', '字段',
  '設定鍵', 'キー', '키', 'Clave', 'Chave', 'कुंजी', 'Clé', 'Schlüssel', 'Ключ',
])

const failures = []
const read = (file) => {
  const filePath = path.join(root, file)
  if (!existsSync(filePath)) {
    failures.push(`${file} is missing`)
    return ''
  }
  return readFileSync(filePath, 'utf8')
}

const sectionCount = (text) => (text.match(/^## /gmu) ?? []).length

const configKeysOf = (text) => {
  const lines = text.split(/\r?\n/u)
  const start = lines.findIndex(line => /^##\s+(?:Configuration|配置)\s*$/u.test(line))
  if (start === -1) return []
  const end = lines.findIndex((line, index) => index > start && /^##\s+/u.test(line))
  const section = lines.slice(start, end === -1 ? undefined : end)
  const keys = []
  for (let i = 0; i < section.length; i++) {
    const line = section[i]
    if (!line.startsWith('|')) continue
    const nextLine = section[i + 1] ?? ''
    if (/^\|\s*:?-{2,}:?\s*(?:\|\s*:?-{2,}:?\s*)+\|?\s*$/u.test(nextLine)) continue
    const cells = line.split('|').map(cell => cell.trim())
    const key = cells[1]
    if (key === undefined || key === '' || HEADER_CELLS.has(key) || /^[\s:-]+$/u.test(key)) continue
    const tokens = [...key.matchAll(/`([^`]+)`/gu)].map(match => match[1])
    if (tokens.length > 0) keys.push(...tokens)
    else keys.push(key)
  }
  return keys
}

const contents = FILES.map(read)
const source = contents[0]
if (source === undefined) process.exit(1)
const expectedSections = sectionCount(source)
const expectedKeys = configKeysOf(source)

for (let index = 0; index < FILES.length; index++) {
  const file = FILES[index]
  const text = contents[index]
  if (text === undefined || text === '') continue
  if (sectionCount(text) !== expectedSections) {
    failures.push(`${file}: ${sectionCount(text)} '## ' sections, expected ${expectedSections}`)
  }
  if (!INSTALL_RE.test(text)) {
    failures.push(`${file}: missing the install command`)
  }
  for (const target of FILES) {
    if (!text.includes(`(${target})`)) {
      failures.push(`${file}: missing language-switcher link to (${target})`)
    }
  }
  for (const key of expectedKeys) {
    if (!text.includes(`\`${key}\``)) failures.push(`${file}: missing the config key \`${key}\``)
  }
}

if (failures.length > 0) {
  console.error('readme-sync failed:')
  for (const failure of failures) console.error(`  - ${failure}`)
  process.exit(1)
}
console.log(`readme-sync: all ${FILES.length} READMEs share ${expectedSections} sections, the install command, and ${expectedKeys.length} config keys`)
