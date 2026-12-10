// 装饰涂鸦：都返回 Doodle 组件能用的 strokes 数组（pts + color + w），
// at / len 控制「画出来」时每一笔的先后（以 dur 为单位）。
import { C } from './palette.js'
import { zigzag, star, wave, loop, ellipse, arc } from './rough.js'

// 线条画的奖章：上面一条 V 字形挂带，下面一个圆牌，圆牌里一颗星。
// (cx, cy) 是圆牌中心，r 是圆牌半径；整个奖章高约 2.95r（挂带顶端在 cy - 1.95r）。
// k 是线宽倍数，证书页面和证书图片共用这一份形状。
export function medal(cx, cy, r) {
  const at = (pts) => pts.map(([x, y]) => [cx + x * r, cy + y * r])
  // 沿直边多插几个点，平滑以后边还是直的、角还是尖的，不会鼓成兔耳朵
  const dense = (pts) => pts.flatMap((a, i) => {
    const b = pts[(i + 1) % pts.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.18))
    return Array.from({ length: n }, (_, t) => [a[0] + ((b[0] - a[0]) * t) / n, a[1] + ((b[1] - a[1]) * t) / n])
  })
  const ribbon = [[-0.9, -1.95], [-0.42, -1.95], [0, -1.22], [0.42, -1.95], [0.9, -1.95], [0.34, -0.93], [-0.34, -0.93]]
  return [
    { pts: at(dense(ribbon)), closed: true, k: 1, at: 0, len: 0.4 },
    { pts: at(ellipse(0, 0, 1, 1, 14)), closed: true, k: 1, at: 0.4, len: 0.35 },
    { pts: at(star(0, 0, 0.56, 0.25)), closed: true, k: 0.8, at: 0.75, len: 0.25 },
  ]
}

// 漫画里的强调线：一圈放射短线，夹几个感叹号
export function burst(cx, cy, r1, r2, n = 12, colors = [C.orange, C.yellow, C.pink, C.sky, C.green, C.teal]) {
  const out = []
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2 + (i % 2 ? 0.12 : -0.05)
    const k = i % 3 === 0 ? 1.1 : 1
    const color = colors[i % colors.length]
    if (i % 4 === 2) {
      // 感叹号：一竖 + 一点
      const ax = cx + Math.cos(a) * r1 * 1.02, ay = cy + Math.sin(a) * r1 * 1.02
      const bx = cx + Math.cos(a) * (r2 - 10), by = cy + Math.sin(a) * (r2 - 10)
      const px = cx + Math.cos(a) * (r2 + 2), py = cy + Math.sin(a) * (r2 + 2)
      out.push({ pts: [[ax, ay], [bx, by]], color, w: 6, at: i * 0.04, len: 0.35 })
      out.push({ pts: ellipse(px, py, 2.4, 2.4, 6), closed: true, color, w: 5, at: i * 0.04 + 0.3, len: 0.1 })
    } else {
      out.push({
        pts: [[cx + Math.cos(a) * r1, cy + Math.sin(a) * r1], [cx + Math.cos(a) * r2 * k, cy + Math.sin(a) * r2 * k]],
        color, w: 5, at: i * 0.04, len: 0.35,
      })
    }
  }
  return out
}

// 一串三角彩旗
export function bunting(x0, x1, y, sag, n, colors = [C.pink, C.yellow, C.sky, C.green, C.orange, C.teal]) {
  const rope = []
  for (let i = 0; i <= 16; i++) {
    const t = i / 16
    rope.push([x0 + (x1 - x0) * t, y + Math.sin(Math.PI * t) * sag])
  }
  const out = [{ pts: rope, color: C.brown, w: 2.2, at: 0, len: 0.5 }]
  for (let i = 0; i < n; i++) {
    const t0 = (i + 0.18) / n, t1 = (i + 0.82) / n, tm = (i + 0.5) / n
    const ya = (t) => y + Math.sin(Math.PI * t) * sag
    const a = [x0 + (x1 - x0) * t0, ya(t0)]
    const b = [x0 + (x1 - x0) * t1, ya(t1)]
    const c = [x0 + (x1 - x0) * tm, ya(tm) + 22]
    const col = colors[i % colors.length]
    out.push({ pts: [a, b, c], closed: true, fill: col })
    out.push({ pts: [a, c, b], color: col, w: 2.4, at: 0.45 + i * 0.05, len: 0.25 })
  }
  return out
}

export const underlineWave = (w, color = C.orange, sw = 4) => [{ pts: wave(4, 10, w - 8, 5, Math.max(3, Math.round(w / 34))), color, w: sw }]
export const underlineZig = (w, color = C.green, sw = 4) => [{ pts: zigzag(4, 4, w - 8, 10, Math.max(6, Math.round(w / 14))), color, w: sw }]

// 首页装饰小涂鸦
export const decor = {
  // 小太阳：黄色圆脸 + 橙色描边，光芒一根一根画出来，长短交替
  sun: (face = C.yellow, ray = C.orange) => [
    { pts: ellipse(30, 30, 12, 12, 12), closed: true, fill: face },
    { pts: loop(30, 30, 12.5), color: ray, w: 3.5, at: 0, len: 0.4 },
    ...Array.from({ length: 8 }, (_, k) => {
      const a = (k / 8) * Math.PI * 2 - Math.PI / 2
      const r2 = k % 2 ? 23 : 27
      return { pts: [[30 + Math.cos(a) * 18, 30 + Math.sin(a) * 18], [30 + Math.cos(a) * r2, 30 + Math.sin(a) * r2]], color: ray, w: 3.5, at: 0.4 + k * 0.07, len: 0.12 }
    }),
  ],
  medal: (color = C.orange) => medal(30, 38, 18).map(({ k, ...p }) => ({ ...p, color, w: 3.4 * k, wobble: 0.6 })),
  star: (color = C.yellow) => [{ pts: star(30, 30, 22, 9), closed: true, color, w: 4 }],
  sparkle: (color = C.sky) => [
    { pts: [[30, 6], [30, 54]], color, w: 4 },
    { pts: [[6, 30], [54, 30]], color, w: 4 },
    { pts: [[14, 14], [46, 46]], color, w: 3 },
    { pts: [[46, 14], [14, 46]], color, w: 3 },
  ],
  bang: (color = C.pink) => [
    { pts: [[30, 6], [27, 38]], color, w: 6 },
    { pts: ellipse(26, 51, 2.5, 2.5, 6), closed: true, color, w: 6 },
  ],
  flower: (color = C.pink) => [
    ...[0, 1, 2, 3, 4].map((k) => {
      const a = (k / 5) * Math.PI * 2
      return { pts: ellipse(30 + Math.cos(a) * 11, 26 + Math.sin(a) * 11, 8, 8, 8), closed: true, fill: color }
    }),
    { pts: ellipse(30, 26, 6, 6, 8), closed: true, fill: C.yellow },
    { pts: [[30, 40], [31, 58]], color: C.green, w: 3.5 },
  ],
  ladybug: () => [
    { pts: ellipse(30, 32, 18, 14, 12), closed: true, fill: C.red },
    { pts: arc(30, 22, 9, Math.PI, Math.PI * 2, 6).concat([[39, 22]]), closed: true, fill: C.ink },
    { pts: [[30, 20], [30, 46]], color: C.ink, w: 2 },
    ...[[22, 30], [38, 30], [24, 39], [36, 39]].map(([x, y]) => ({ pts: ellipse(x, y, 2.8, 2.8, 6), closed: true, fill: C.ink })),
  ],
}

// 证书的手绘波浪边框（按真实像素尺寸生成，避免拉伸）
export function frame(w, h, inset = 10, step = 26) {
  const pts = []
  const amp = 3
  const edge = (x0, y0, x1, y1) => {
    const len = Math.hypot(x1 - x0, y1 - y0)
    const n = Math.max(2, Math.round(len / step))
    const nx = -(y1 - y0) / len, ny = (x1 - x0) / len
    for (let i = 0; i < n; i++) {
      const t = i / n
      const o = i % 2 ? amp : -amp
      pts.push([x0 + (x1 - x0) * t + nx * o, y0 + (y1 - y0) * t + ny * o])
    }
  }
  const a = inset, b = w - inset, c = h - inset
  edge(a, a, b, a); edge(b, a, b, c); edge(b, c, a, c); edge(a, c, a, a)
  return pts
}

