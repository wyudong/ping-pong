// 生成 public/favicon.svg：用和页面图标同一套蜡笔画法（icons.js 里的 logo），
// 米色圆角底 + 红色球拍 + 橙色乒乓球，再盖一层同样的蜡笔颗粒。
// 构建时 vite-plugin-pwa 会用它生成浏览器标签图标、iPhone/安卓桌面图标。
import { writeFile, readFile } from 'node:fs/promises'
import { iconParts } from '../src/art/icons.js'
import { grainHoles } from '../src/art/rough.js'

const OUT = new URL('../public/favicon.svg', import.meta.url)
// 和页面上的 #grain 同一组小孔；桌面图标会放大到 512px，所以纹理缩小到 1/4，看起来是细细的蜡笔颗粒
const holes = grainHoles(11, 120, 56, 0.3, 0.8, 0.75)

const parts = iconParts('logo')
  .map((p) =>
    p.kind === 'fill'
      ? `<path d="${p.d}" fill="${p.color}"/>`
      : `<path d="${p.d}" fill="none" stroke="${p.color}" stroke-width="${p.w}" stroke-linecap="round" stroke-linejoin="round"/>`,
  )
  .join('')

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
<defs>
<pattern id="g" width="56" height="56" patternUnits="userSpaceOnUse" patternTransform="scale(.25)"><rect width="56" height="56" fill="#fff"/>${holes.map((h) => `<circle cx="${h.x}" cy="${h.y}" r="${h.r}" fill="#000" fill-opacity="${h.o}"/>`).join('')}</pattern>
<mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64"><rect width="64" height="64" fill="url(#g)"/></mask>
</defs>
<rect width="64" height="64" rx="14" fill="#f6eee7"/>
<g mask="url(#m)">${parts}</g>
</svg>
`
let prev = ''
try { prev = await readFile(OUT, 'utf8') } catch {}
if (prev !== svg) await writeFile(OUT, svg)
console.log(prev === svg ? '✅ 网站图标无需更新' : '✅ 网站图标已更新：public/favicon.svg')
