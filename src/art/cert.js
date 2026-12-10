// 证书标题的飘带几何。页面（Doodle / SVG）和证书图片（canvas）共用同一份形状。

// 把折线的每条边按 step 插点：平滑以后边还是直的、角还是尖的
function dense(pts, step) {
  return pts.flatMap((a, i) => {
    const b = pts[(i + 1) % pts.length]
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step))
    return Array.from({ length: n }, (_, t) => [a[0] + ((b[0] - a[0]) * t) / n, a[1] + ((b[1] - a[1]) * t) / n])
  })
}

export const RIBBON = { band: '#cf4a3c', tail: '#b2392d', fold: '#862a20' }

// 飘带：W×H 的盒子。中间横幅高 H - drop；两端各露出一截尾巴，向下错开 drop，末端是燕尾缺口，
// 折进去的地方是一个更深的小三角。tail 是尾巴露出来的长度。
export function ribbon(W, H, tail = Math.round(H * 0.6)) {
  const drop = Math.round(H * 0.24)
  const h = H - drop
  const fold = Math.round(h * 0.32)
  const notch = Math.round(tail * 0.4)
  const step = Math.max(6, H / 7)
  const mir = (pts) => pts.map(([x, y]) => [W - x, y])
  const L = [[tail + fold, drop], [0, drop], [notch, drop + h / 2], [0, H], [tail + fold, H]]
  const F = [[tail, h], [tail + fold, H], [tail + fold, h]]
  const band = [[tail, 0], [W - tail, 0], [W - tail, h], [tail, h]]
  return [
    { pts: dense(L, step), closed: true, fill: RIBBON.tail },
    { pts: dense(mir(L), step), closed: true, fill: RIBBON.tail },
    { pts: dense(F, step / 2), closed: true, fill: RIBBON.fold },
    { pts: dense(mir(F), step / 2), closed: true, fill: RIBBON.fold },
    { pts: dense(band, step), closed: true, fill: RIBBON.band },
  ]
}
