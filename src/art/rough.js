// 手绘线条工具：带种子的随机数、点列抖动、平滑曲线、常用涂鸦形状。
// 同一份几何既给 SVG 用（path d），也给 canvas 用（Path2D），保证页面和证书图片一致。

export function rng(seed = 1) {
  let s = seed >>> 0 || 1
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function hash(str) {
  let h = 2166136261
  for (const ch of String(str)) h = Math.imul(h ^ ch.codePointAt(0), 16777619)
  return h >>> 0
}

// 蜡笔颗粒：一组随机小孔（位置、半径、深浅），页面遮罩和网站图标共用
export function grainHoles(seed, count, size, rmin, rmax, alpha) {
  const r = rng(seed)
  return Array.from({ length: count }, () => ({
    x: +(r() * size).toFixed(1),
    y: +(r() * size).toFixed(1),
    r: +(rmin + r() * (rmax - rmin)).toFixed(2),
    o: +(alpha * (0.45 + r() * 0.55)).toFixed(2),
  }))
}

export const jitter = (pts, amt, r) => pts.map(([x, y]) => [x + (r() - 0.5) * 2 * amt, y + (r() - 0.5) * 2 * amt])

const f = (n) => Math.round(n * 10) / 10

// Catmull-Rom → 三次贝塞尔，得到顺滑的手绘线
export function smooth(pts, closed = false) {
  if (pts.length < 2) return ''
  if (pts.length === 2) return `M${f(pts[0][0])} ${f(pts[0][1])}L${f(pts[1][0])} ${f(pts[1][1])}`
  const p = closed ? [pts[pts.length - 1], ...pts, pts[0], pts[1]] : [pts[0], ...pts, pts[pts.length - 1]]
  let d = `M${f(p[1][0])} ${f(p[1][1])}`
  const end = closed ? p.length - 2 : p.length - 2
  for (let i = 1; i < end; i++) {
    const [x0, y0] = p[i - 1], [x1, y1] = p[i], [x2, y2] = p[i + 1], [x3, y3] = p[i + 2]
    d += `C${f(x1 + (x2 - x0) / 6)} ${f(y1 + (y2 - y0) / 6)} ${f(x2 - (x3 - x1) / 6)} ${f(y2 - (y3 - y1) / 6)} ${f(x2)} ${f(y2)}`
  }
  return closed ? d + 'Z' : d
}

// ---------- 形状生成（都返回点列） ----------

export function ellipse(cx, cy, rx, ry = rx, n = 14, start = 0) {
  const out = []
  for (let i = 0; i < n; i++) {
    const a = start + (i / n) * Math.PI * 2
    out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry])
  }
  return out
}

// 手画的圆：首尾故意错开一点再多画一小段，像蜡笔一笔画圈
export function loop(cx, cy, r, r2 = r, overshoot = 0.18, n = 16, start = -2.2) {
  const out = []
  const total = Math.PI * 2 * (1 + overshoot)
  for (let i = 0; i <= n * (1 + overshoot); i++) {
    const a = start + (i / n) * Math.PI * 2
    if (a - start > total) break
    const k = 1 + (i / n) * 0.06
    out.push([cx + Math.cos(a) * r * k, cy + Math.sin(a) * r2 * k])
  }
  return out
}

export function arc(cx, cy, r, a0, a1, n = 8) {
  const out = []
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n
    out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r])
  }
  return out
}

export function zigzag(x, y, w, h, n) {
  const out = []
  for (let i = 0; i <= n; i++) out.push([x + (w * i) / n, y + (i % 2 ? h : 0)])
  return out
}

export function wave(x, y, w, amp, n) {
  const out = []
  for (let i = 0; i <= n * 2; i++) out.push([x + (w * i) / (n * 2), y + (i % 2 ? amp : -amp) * (i === 0 || i === n * 2 ? 0 : 1)])
  return out
}

export function spiral(cx, cy, r, turns = 2.4, n = 30) {
  const out = []
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const a = t * turns * Math.PI * 2
    out.push([cx + Math.cos(a) * r * t, cy + Math.sin(a) * r * t])
  }
  return out
}

export function star(cx, cy, r1, r2 = r1 * 0.45, n = 5, rot = -Math.PI / 2) {
  const out = []
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? r2 : r1
    const a = rot + (i / (n * 2)) * Math.PI * 2
    out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r])
  }
  return out
}

export function heart(cx, cy, s) {
  const out = []
  for (let i = 0; i < 20; i++) {
    const t = (i / 20) * Math.PI * 2
    const x = 16 * Math.sin(t) ** 3
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)
    out.push([cx + (x / 17) * s, cy - (y / 17) * s])
  }
  return out
}

// 印章外圈的波浪花边
export function scallop(cx, cy, r, bumps = 18, depth = 3.2) {
  const out = []
  const n = bumps * 4
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    const rr = r + Math.cos(a * bumps) * depth
    out.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr])
  }
  return out
}

// 云朵：椭圆上加一圈圆鼓包
export function cloud(cx, cy, rx, ry, bumps = 7, depth = 0.16, r = rng(7)) {
  const out = []
  const n = bumps * 6
  const ph = r() * Math.PI
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    const k = 1 + depth * Math.abs(Math.sin(a * (bumps / 2) + ph))
    out.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k])
  }
  return out
}

// 一笔变多份：给同一条线生成几个略有差别的版本，用来做「抖线」
export function variants(strokes, count, amt, seed) {
  const r = rng(seed)
  return Array.from({ length: count }, () =>
    strokes.map((s) => ({ ...s, d: smooth(jitter(s.pts, s.wobble ?? amt, r), s.closed) })),
  )
}
