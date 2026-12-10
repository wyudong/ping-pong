// 蜡笔手绘风图标，坐标空间 64×64。
// 每个图标由「色块 fill」和「蜡笔线 line」组成；盖章时只用单色印泥重画同一份几何。
import { C } from './palette.js'
import { ellipse, loop, arc, star, smooth, jitter, rng, hash } from './rough.js'

const L = (pts, color, w = 2.6, closed = false) => ({ kind: 'line', pts, color, w, closed })
const F = (pts, color) => ({ kind: 'fill', pts, color, closed: true })

const DARK = { orange: '#c4560a', red: '#b8382d', yellow: '#b97f00', wood: '#8f5a26' }

// 小乒乓球：点多一些、抖动很小，画得圆；够大时左上角加一道白色高光
const ball = (cx, cy, r, w = 2.2) => [
  { ...F(ellipse(cx, cy, r, r, 18), C.orange), j: 0.12 },
  { ...L(ellipse(cx, cy, r + 0.2, r + 0.2, 18), DARK.orange, w, true), j: 0.15 },
  ...(r >= 5 ? [{ ...L(arc(cx, cy, r * 0.58, -2.75, -1.75, 5), '#fff', Math.max(1.6, r * 0.26)), j: 0.1 }] : []),
]

// 一支乒乓球拍：拍面中心 (cx, cy)，柄沿拍面中轴线伸出，不会歪。
// deg 是柄偏离正下方的角度，正数朝右下、负数朝左下；size 是拍面半径。
// round 为 true 时拍面画成正圆、抖动很小（网站图标用）
const paddle = (cx, cy, deg, size, face, edge, lenK = 1.25, round = false) => {
  const t = (deg * Math.PI) / 180
  const d = [Math.sin(t), Math.cos(t)] // 柄的方向
  const s = [Math.cos(t), -Math.sin(t)] // 拍面横向
  const at = ([x, y]) => [cx + x * s[0] + y * d[0], cy + x * s[1] + y * d[1]]
  const rx = size, ry = size * (round ? 1 : 1.08)
  const neck = ry - 2.5, len = size * lenK, hw = size * 0.23
  const handle = [[-hw * 0.7, neck], [hw * 0.7, neck], [hw, neck + len - hw], [hw * 0.55, neck + len], [-hw * 0.55, neck + len], [-hw, neck + len - hw]].map(at)
  return [
    F(handle, C.wood),
    L(handle, DARK.wood, 2.2, true),
    // 拍面和边缘：同一圈点，抖动调小，边缘是一圈圆润的胶皮边，不会叠出疙瘩
    { ...F(ellipse(0, 0, rx, ry, 24).map(at), face), j: round ? 0.08 : 0.2 },
    { ...L(ellipse(0, 0, rx, ry, 24).map(at), edge, 3, true), j: round ? 0.1 : 0.25 },
  ]
}

const DEFS = {
  // 网站图标（favicon / 桌面图标）专用：一支球拍加一颗球，整体收在中心圆里，安卓裁成圆形也不会切到
  logo: () => [
    ...paddle(25, 30, 38, 13, C.red, DARK.red, 1.15, true),
    ...ball(45, 17, 6.5),
  ],
  ball: () => [
    F(ellipse(32, 33, 19), C.orange),
    L(loop(32, 33, 19.5), DARK.orange, 3),
    L(arc(32, 33, 12, -2.7, -1.8, 5), '#fff', 3.4),
  ],
  // 只有一支球拍，没有球
  racket: () => [
    ...paddle(28, 25, 35, 17, C.red, DARK.red),
  ],
  // 两支球拍像扇子一样张开：拍面在上面稍微叠在一起，柄顺着各自的拍面朝左下、右下伸出
  rackets: () => [
    ...paddle(40, 29, 32, 13, '#46505a', '#2a3038', 1.35),
    ...paddle(24, 29, -32, 13, C.red, DARK.red, 1.35),
    ...ball(32, 11, 5),
  ],
  trophy: () => [
    L([[19, 15], [10, 16], [10, 24], [20, 29]], DARK.yellow, 2.8),
    L([[45, 15], [54, 16], [54, 24], [44, 29]], DARK.yellow, 2.8),
    F([[18, 11], [46, 11], [45, 25], [40, 33], [32, 37], [24, 33], [19, 25]], C.yellow),
    L([[18, 11], [46, 11], [45, 25], [40, 33], [32, 37], [24, 33], [19, 25]], DARK.yellow, 2.8, true),
    F([[29, 37], [35, 37], [35, 46], [29, 46]], '#e59a00'),
    F([[20, 46], [44, 46], [46, 55], [18, 55]], C.wood),
    L([[20, 46], [44, 46], [46, 55], [18, 55]], DARK.wood, 2.4, true),
    L(star(32, 22, 6, 2.8), '#fff', 2, true),
  ],
  medal: () => [
    F([[19, 5], [29, 5], [36, 26], [28, 30]], C.sky),
    F([[45, 5], [35, 5], [28, 26], [36, 30]], C.pink),
    F(ellipse(32, 41, 15), C.yellow),
    L(loop(32, 41, 15.5), DARK.yellow, 2.8),
    L(star(32, 41, 7.5, 3.4), DARK.yellow, 2.2, true),
  ],
  star: () => [
    F(star(32, 33, 23, 10.5), C.yellow),
    L(star(32, 33, 23.4, 10.8), '#c98a00', 2.8, true),
    L([[51, 9], [56, 5]], C.orange, 2.6),
    L([[54, 15], [60, 14]], C.orange, 2.6),
    L([[9, 52], [5, 57]], C.orange, 2.6),
  ],
  // 发球：一张侧面的球台和球网。球从左上方落下，先在自己这边弹一下，
  // 越过球网，再落到对面——虚线画出这条合规发球的路线
  serve: () => {
    const T = 39 // 台面高度
    const path = []
    for (let k = 0; k <= 8; k++) path.push([10 + (k * 9) / 8, 25 + (k * (T - 1 - 25)) / 8]) // 斜斜地落向自己这边
    for (let x = 19; x <= 51; x += 1) path.push([x, T - 1 - 15 * (1 - ((x - 34) / 15) ** 2)]) // 低低地擦过球网
    // 把路线切成一段一段的虚线
    const dashes = []
    let run = [path[0]], len = 0, on = true
    for (let k = 1; k < path.length; k++) {
      const [ax, ay] = path[k - 1], [bx, by] = path[k]
      len += Math.hypot(bx - ax, by - ay)
      if (on) run.push(path[k])
      if (len >= (on ? 5 : 3.2)) {
        if (on && run.length > 1) dashes.push(run)
        on = !on, len = 0, run = [path[k]]
      }
    }
    if (on && run.length > 1) dashes.push(run)
    const top = [[2, T], [62, T], [62, T + 5], [2, T + 5]]
    const net = [[30, T - 10], [37, T - 10], [37, T], [30, T]]
    return [
      L([[9, T + 5], [9, T + 15]], C.ink, 2.8),
      L([[55, T + 5], [55, T + 15]], C.ink, 2.8),
      { ...F(top, C.sky), j: 0.2 },
      { ...L(top, C.deep, 2.2, true), j: 0.25 },
      F(net, '#fff'),
      L([[33.5, T - 9], [33.5, T - 1]], C.mute, 1.2),
      L([[30, T - 5], [37, T - 5]], C.mute, 1.2),
      L(net, C.ink, 2.2, true),
      ...dashes.map((d) => L(d, C.orange, 2.8)),
      ...ball(6.5, 19.5, 4.5, 1.8).map((p) => ({ ...p, j: 0.12 })), // 小球抖动调小，不然会画成一坨
    ]
  },
  // 照相机：蓝色机身、白色大镜头、红色快门
  camera: () => {
    const body = [[10, 20], [54, 20], [58, 24], [58, 50], [54, 54], [10, 54], [6, 50], [6, 24]]
    const top = [[21, 13], [37, 13], [40, 20], [18, 20]]
    return [
      F(top, C.deep),
      L(top, '#065a8a', 2.2, true),
      F(ellipse(48, 17, 4, 2.6, 10), C.red),
      { ...F(body, C.sky), j: 0.3 },
      { ...L(body, C.deep, 2.6, true), j: 0.4 },
      F(ellipse(32, 37, 11.5, 11.5, 16), '#fff'),
      L(loop(32, 37, 11.8, 11.8), C.deep, 2.8),
      F(ellipse(32, 37, 6, 6, 12), C.deep),
      L(arc(32, 37, 3.6, -2.6, -1.6, 4), '#fff', 1.8),
      F([[11, 25], [18, 25], [18, 29], [11, 29]], C.yellow),
    ]
  },
  // 一本打开的故事书
  book: () => {
    const cover = [[32, 27], [18, 21], [4, 22], [4, 54], [18, 52], [32, 57], [46, 52], [60, 54], [60, 22], [46, 21]]
    const left = [[32, 25], [19, 19], [8, 20], [8, 50], [19, 48], [32, 53]]
    const right = [[32, 25], [45, 19], [56, 20], [56, 50], [45, 48], [32, 53]]
    // 去掉小球后整本书往上挪 5，在图标里居中
    const up = (p) => ({ ...p, pts: p.pts.map(([x, y]) => [x, y - 5]) })
    return [
      { ...F(cover, C.teal), j: 0.3 },
      { ...L(cover, '#1f8f86', 2.6, true), j: 0.4 },
      F(left, '#fff'), L(left, C.deep, 2.2, true),
      F(right, '#fff'), L(right, C.deep, 2.2, true),
      ...[29, 35, 41].map((y) => L([[13, y - 3], [27, y]], C.mute, 1.6)),
      ...[29, 35, 41].map((y) => L([[37, y], [51, y - 3]], C.mute, 1.6)),
    ].map(up)
  },
  // 首页装饰：一瓶矿泉水，瓶身斜放、瓶盖朝右上。浅蓝瓶身、深一点的蓝色标签、白色瓶盖，下半截有两道捏痕
  bottle: () => {
    const t = Math.PI / 4, c = Math.cos(t), s = Math.sin(t)
    const at = ([x, y]) => [32 + x * c - y * s, 33 + x * s + y * c] // 先画竖着的瓶子，再顺时针转 45°
    const rot = (p) => ({ ...p, pts: p.pts.map(at) })
    const body = [[-4.5, -19], [4.5, -19], [5, -15], [9, -10], [9, 22], [7, 25], [-7, 25], [-9, 22], [-9, -10], [-5, -15]]
    const label = [[-9, -4], [9, -4], [9, 7], [-9, 7]]
    // 瓶盖：圆角小方块，点取得密、抖动很小，填色和描边用同一圈点，抖起来不会变形、也不会露白
    const rr = (x0, y0, x1, y1, k) => [
      [x0 + k, y0], [(x0 + x1) / 2, y0], [x1 - k, y0], [x1 - k * 0.3, y0 + k * 0.3], [x1, y0 + k], [x1, (y0 + y1) / 2], [x1, y1 - k * 0.6],
      [x1 - k * 0.6, y1], [(x0 + x1) / 2, y1], [x0 + k * 0.6, y1], [x0, y1 - k * 0.6], [x0, (y0 + y1) / 2], [x0, y0 + k], [x0 + k * 0.3, y0 + k * 0.3],
    ]
    const cap = rr(-6, -28, 6, -21, 2.4)
    const ring = rr(-5, -21, 5, -18.6, 0.8) // 瓶盖下面一圈细细的瓶口环
    return [
      { ...F(body, '#cfe9fa'), j: 0.25 },
      F(label, C.sky),
      L([[-9, -4], [9, -4]], C.deep, 2.2),
      L([[-9, 7], [9, 7]], C.deep, 2.2),
      // 下半截两道横穿瓶身的捏痕
      L([[-9, 13], [9, 13]], C.deep, 2.2),
      L([[-9, 19], [9, 19]], C.deep, 2.2),
      L([[-4.5, -12], [-6, -8]], '#fff', 2.2),
      { ...L(body, C.deep, 2.6, true), j: 0.3 },
      { ...F(ring, '#fff'), j: 0.08 },
      { ...L(ring, C.deep, 1.8, true), j: 0.1 },
      { ...F(cap, '#fff'), j: 0.1 },
      ...[-3, 0, 3].map((x) => ({ ...L([[x, -26.2], [x, -22.8]], C.sky, 1.4), j: 0.08 })), // 瓶盖上的竖纹
      { ...L(cap, C.deep, 2.4, true), j: 0.12 },
    ].map(rot)
  },
}

// 这两个不给关卡用：logo 是网站图标，bottle 是首页装饰
export const ICON_NAMES = Object.keys(DEFS).filter((n) => !['logo', 'bottle'].includes(n))

// 给 <Doodle> 用的线条：同一份几何，Doodle 会画出 3 个略有差别的版本轮流显示，像漩涡那样抖动
export function iconStrokes(name) {
  return DEFS[name]().map((p) => ({
    pts: p.pts,
    closed: p.closed,
    ...(p.kind === 'fill' ? { fill: p.color } : { color: p.color, w: p.w }),
    wobble: p.j ?? (p.kind === 'fill' ? 0.5 : 0.7),
  }))
}

const cache = new Map()
// 返回带 path d 的图标部件；同名图标每次结果相同（固定种子），页面和证书图片完全一致
export function iconParts(name) {
  if (!DEFS[name]) name = 'ball'
  if (cache.has(name)) return cache.get(name)
  const r = rng(hash(name))
  const parts = DEFS[name]().map((p) => ({
    ...p,
    d: smooth(jitter(p.pts, p.j ?? (p.kind === 'fill' ? 0.5 : 0.7), r), p.closed),
  }))
  cache.set(name, parts)
  return parts
}
