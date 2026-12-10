// 把寒蝉半圆体裁剪成两个小字体文件：
//   ui.woff2   —— 配置文件和页面代码里实际出现的字（首屏用，很小）
//   name.woff2 —— 字体里全部常用汉字（CJK 基本区约 2 万字），界面字体缺字时自动补上，孩子的名字也用它
// 文字没变时跳过，开发时不会每次都重新裁剪。
import { readFile, writeFile, mkdir, readdir, stat } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { join, extname } from 'node:path'
import subsetFont from 'subset-font'

const ROOT = new URL('..', import.meta.url).pathname
const SRC = join(ROOT, 'fonts-src/ChillRoundM.ttf')
const OUT = join(ROOT, 'src/assets/fonts')
const STAMP = join(OUT, '.stamp.json')

async function walk(dir, exts, acc = []) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name)
    if (e.isDirectory()) { if (e.name !== 'assets') await walk(p, exts, acc) }
    else if (exts.includes(extname(e.name))) acc.push(p)
  }
  return acc
}

const files = [join(ROOT, 'quest.config.js'), join(ROOT, 'index.html'), ...(await walk(join(ROOT, 'src'), ['.svelte', '.js']))]
// 去掉注释再收集用字，注释里的字不会显示在页面上
const stripComments = (s) =>
  s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1')
let text = ''
for (const f of files) text += stripComments(await readFile(f, 'utf8'))

const ascii = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('')
const punct = '，。！？、：；“”‘’（）《》〈〉…—–·～「」『』【】〔〕￥％＋－×÷＝０１２３４５６７８９'
const uiSet = new Set([...ascii, ...punct, ...[...text].filter((c) => c.codePointAt(0) > 0x7f && !/\s/.test(c))])

// CJK 基本区（U+4E00–U+9FFF）全部汉字，字体里没有的字会被自动跳过。
// 名字常用的 玥、珺、堃、祎 等不在 GB2312 里，所以不再只取一级字。
let cjk = ''
for (let cp = 0x4e00; cp <= 0x9fff; cp++) cjk += String.fromCodePoint(cp)
const nameSet = new Set([...uiSet, ...cjk, '〇'])

const uiText = [...uiSet].sort().join('')
const nameText = [...nameSet].sort().join('')
const srcStat = await stat(SRC)
const sig = createHash('sha1').update(uiText + '|' + nameText.length + '|' + srcStat.size + srcStat.mtimeMs).digest('hex')

await mkdir(OUT, { recursive: true })
let prev = null
try { prev = JSON.parse(await readFile(STAMP, 'utf8')) } catch {}
if (prev?.sig === sig) {
  console.log(`✅ 字体无需更新（界面用字 ${uiSet.size} 个）`)
  process.exit(0)
}

const font = await readFile(SRC)
const t0 = Date.now()
const ui = await subsetFont(font, uiText, { targetFormat: 'woff2' })
await writeFile(join(OUT, 'ui.woff2'), ui)
const name = await subsetFont(font, nameText, { targetFormat: 'woff2' })
await writeFile(join(OUT, 'name.woff2'), name)
await writeFile(STAMP, JSON.stringify({ sig }))
const kb = (b) => (b.length / 1024).toFixed(0) + 'KB'
console.log(`✅ 字体已裁剪：ui.woff2 ${kb(ui)}（${uiSet.size} 字），name.woff2 ${kb(name)}（${nameSet.size} 字），用时 ${((Date.now() - t0) / 1000).toFixed(1)}s`)
