import fs from 'node:fs'
import path from 'node:path'

// Har relative import (./ ya ../) check karta hai ki file ka naam exactly match karta hai ya nahi.
// Windows par galat bade-chhote akshar chal jate hain, Linux (Vercel/Render) par nahi.

const roots = process.argv.slice(2)
if (roots.length === 0) {
  console.log('Use: node tools/checkImports.mjs src server')
  process.exit(1)
}

const EXTS = ['', '.js', '.jsx', '.mjs', '.json', '.css']

function exactExists(file) {
  const abs = path.resolve(file)
  const { root } = path.parse(abs)
  let cur = root
  for (const part of path.relative(root, abs).split(path.sep)) {
    let entries
    try {
      entries = fs.readdirSync(cur)
    } catch {
      return false
    }
    if (!entries.includes(part)) return false
    cur = path.join(cur, part)
  }
  return fs.statSync(abs).isFile()
}

function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === 'dist' || e.name.startsWith('.')) continue
    const full = path.join(dir, e.name)
    if (e.isDirectory()) yield* walk(full)
    else if (/\.(js|jsx|mjs)$/.test(e.name)) yield full
  }
}

const importRe = /(?:from\s+|import\s*\(\s*|import\s+)['"](\.{1,2}\/[^'"]*)['"]/g
let problems = 0

for (const root of roots) {
  for (const file of walk(root)) {
    const code = fs.readFileSync(file, 'utf8')
    for (const m of code.matchAll(importRe)) {
      const base = path.resolve(path.dirname(file), m[1])
      const candidates = EXTS.flatMap((x) => [base + x, path.join(base, 'index' + x)])

      if (candidates.some(exactExists)) continue

      const loose = candidates.some((c) => fs.existsSync(c) && fs.statSync(c).isFile())
      problems++
      console.log(
        `${loose ? 'CASE MISMATCH' : 'NOT FOUND   '}  ${path.relative('.', file)}  ->  ${m[1]}`
      )
    }
  }
}

console.log(problems === 0 ? 'Sab imports sahi hain ✓' : `${problems} problem mili`)
process.exit(problems === 0 ? 0 : 1)