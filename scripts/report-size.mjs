// 构建后打印各文件体积（gzip 后），并估算首次打开要下载多少（不含后台缓存的名字字体和图标）。
import { readdir, readFile } from 'node:fs/promises'
import { join, relative } from 'node:path'
import { gzipSync } from 'node:zlib'

const DIST = new URL('../dist', import.meta.url).pathname
const rows = []
async function walk(d) {
  for (const e of await readdir(d, { withFileTypes: true })) {
    const p = join(d, e.name)
    if (e.isDirectory()) await walk(p)
    else {
      const buf = await readFile(p)
      const compressible = /\.(js|css|html|svg|webmanifest)$/.test(p)
      rows.push({ f: relative(DIST, p), raw: buf.length, gz: compressible ? gzipSync(buf).length : buf.length })
    }
  }
}
await walk(DIST)
rows.sort((a, b) => b.gz - a.gz)
const kb = (n) => (n / 1024).toFixed(1).padStart(7) + ' KB'
console.log('\n文件（传输体积）')
for (const r of rows) console.log(kb(r.gz), ' ', r.f)
const first = rows.filter((r) => /^(index\.html|assets\/.*\.(js|css)|assets\/ui-.*\.woff2)$/.test(r.f) && !/workbox|sw\.js/.test(r.f))
const sum = first.reduce((n, r) => n + r.gz, 0)
const all = rows.reduce((n, r) => n + r.gz, 0)
console.log(`\n首次打开需要：${kb(sum).trim()}（html + js + css + 界面字体）`)
console.log(`全部离线缓存：${kb(all).trim()}\n`)

// 检查 Service Worker 的预缓存清单：同一个地址出现两次时，Workbox 会直接放弃缓存，离线就不能用了。
const sw = await readFile(join(DIST, 'sw.js'), 'utf8')
const urls = [...sw.matchAll(/url:"([^"]+)"/g)].map((m) => m[1])
const dup = urls.filter((u, i) => urls.indexOf(u) !== i)
const must = ['index.html', 'manifest.webmanifest']
const missing = must.filter((u) => !urls.includes(u))
if (!rows.some((r) => /^assets\/ui-.*\.woff2$/.test(r.f) && urls.includes(r.f))) missing.push('assets/ui-*.woff2')
if (dup.length || missing.length) {
  if (dup.length) console.error('✖ 预缓存清单里有重复地址：' + [...new Set(dup)].join('、'))
  if (missing.length) console.error('✖ 预缓存清单缺少：' + missing.join('、'))
  process.exit(1)
}
console.log(`✔ 预缓存清单：${urls.length} 个文件，没有重复\n`)
