// 用 canvas 画一张 1080×1440 的证书 PNG（内容与页面上的证书一致），用于保存到相册。
// 不用 DOM 截图库：直接用同一份手绘几何（Path2D）和同一套字体来画。
import { C } from '../art/palette.js'
import { stampGeo } from '../art/stamp.js'
import { frame, medal } from '../art/doodles.js'
import { ribbon } from '../art/cert.js'
import { smooth, jitter, rng, cloud, star } from '../art/rough.js'

const W = 1080, H = 1440

function grain(ctx, x, y, w, h, seed, n, rmax = 1.6) {
  const r = rng(seed)
  ctx.save()
  ctx.globalCompositeOperation = 'destination-out'
  for (let i = 0; i < n; i++) {
    ctx.globalAlpha = 0.3 + r() * 0.6
    ctx.beginPath()
    ctx.arc(x + r() * w, y + r() * h, 0.6 + r() * rmax, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

// 在独立图层上画带颗粒的线条，再合成到主画布，避免颗粒误伤文字
function layer(draw, seed, density = 0.012) {
  const cv = document.createElement('canvas')
  cv.width = W
  cv.height = H
  const g = cv.getContext('2d')
  g.lineCap = g.lineJoin = 'round'
  draw(g)
  grain(g, 0, 0, W, H, seed, Math.round(W * H * density / 10))
  return cv
}

function strokePts(g, pts, color, w, closed = false, seed = 1, amt = 1.6) {
  const r = rng(seed)
  g.strokeStyle = color
  g.lineWidth = w
  g.stroke(new Path2D(smooth(jitter(pts, amt, r), closed)))
}

function drawStamp(ctx, level, cx, cy, size) {
  const g0 = stampGeo(level)
  const S = Math.ceil(size * 1.2)
  const cv = document.createElement('canvas')
  cv.width = cv.height = S
  const g = cv.getContext('2d')
  g.translate(S / 2, S / 2)
  g.rotate((g0.rot * Math.PI) / 180)
  g.scale(size / 120, size / 120)
  g.translate(-60, -60)
  g.lineCap = g.lineJoin = 'round'
  g.strokeStyle = g.fillStyle = g0.color
  g.lineWidth = 4.4
  g.stroke(new Path2D(g0.ring))
  g.lineWidth = 1.7
  g.stroke(new Path2D(g0.inner))
  g.save()
  g.translate(g0.iconTx.x, g0.iconTx.y)
  g.scale(g0.iconTx.s, g0.iconTx.s)
  for (const p of g0.icon) {
    if (p.kind === 'fill') { g.globalAlpha = 0.2; g.fill(new Path2D(p.d)); g.globalAlpha = 1 }
    else if (p.color !== '#fff') { g.lineWidth = p.w * 1.15; g.stroke(new Path2D(p.d)) }
  }
  g.restore()
  g.font = `400 ${g0.fontSize}px Chill, "PingFang SC", sans-serif`
  g.textAlign = 'center'
  g.textBaseline = 'alphabetic'
  g.fillText(g0.text, 60, g0.textY)
  g.setTransform(1, 0, 0, 1, 0, 0)
  grain(g, 0, 0, S, S, level.id.length * 97 + 3, Math.round(S * S * 0.006), 1.8)
  ctx.drawImage(cv, cx - S / 2, cy - S / 2)
}

// 画 Doodle 格式的 strokes（色块 + 线条），整体平移 (x, y)、缩放 s
function paint(g, strokes, { x = 0, y = 0, s = 1, seed = 1, amt = 1.4 } = {}) {
  const r = rng(seed)
  for (const st of strokes) {
    const pts = st.pts.map(([px, py]) => [x + px * s, y + py * s])
    const p = new Path2D(smooth(jitter(pts, (st.wobble ?? 1) * amt, r), st.closed))
    if (st.fill) { g.fillStyle = st.fill; g.fill(p) }
    else { g.strokeStyle = st.color; g.lineWidth = (st.w ?? 3) * s; g.stroke(p) }
  }
}

// 逐字排开的文字（canvas 的 letterSpacing 在旧版 iOS 上不支持），以 cx 为中心
function spaced(ctx, text, cx, y, gap) {
  const chars = [...text]
  const ws = chars.map((c) => ctx.measureText(c).width)
  let x = cx - (ws.reduce((a, b) => a + b, 0) + gap * (chars.length - 1)) / 2
  const align = ctx.textAlign
  ctx.textAlign = 'left'
  chars.forEach((c, i) => { ctx.fillText(c, x, y); x += ws[i] + gap })
  ctx.textAlign = align
}

function fitText(ctx, text, font, size, maxW) {
  let s = size
  ctx.font = font(s)
  while (ctx.measureText(text).width > maxW && s > 24) { s -= 4; ctx.font = font(s) }
  return s
}

export async function renderCertificate({ name, levels, event, certificate, dateText }) {
  try {
    await Promise.all([
      document.fonts.load('400 120px ChillName', name),
      document.fonts.load('400 60px Chill', certificate.title + certificate.signer + dateText + event.place + '探险家证书荣获「」称号'),
    ])
  } catch {}

  const cv = document.createElement('canvas')
  cv.width = W
  cv.height = H
  const ctx = cv.getContext('2d')
  const r = rng(2026)

  // 底色 + 云朵
  ctx.fillStyle = C.bg
  ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = '#d9effb'
  ctx.fill(new Path2D(smooth(cloud(930, 120, 190, 100, 7, 0.2, rng(4)), true)))
  ctx.fillStyle = '#fff'
  ctx.fill(new Path2D(smooth(cloud(130, H - 100, 200, 96, 7, 0.2, rng(9)), true)))

  // 纸张 + 手绘波浪边框
  const P = { x: 70, y: 90, w: W - 140, h: H - 180 }
  ctx.fillStyle = C.paper
  ctx.fill(new Path2D(smooth(jitter(frame(P.w, P.h, 0, 60).map(([x, y]) => [x + P.x, y + P.y]), 2, r), true)))

  const font = (s) => `400 ${s}px Chill, "PingFang SC", sans-serif`
  const nameFont = (s) => `400 ${s}px ChillName, Chill, "PingFang SC", sans-serif`

  // 飘带：横幅高 120，尾巴向下错开 38
  ctx.font = font(64)
  const ribbonText = '探险家证书', rGap = 16
  const rtw = [...ribbonText].reduce((a, c) => a + ctx.measureText(c).width, 0) + rGap * ([...ribbonText].length - 1)
  const RB = { h: 158, tail: 96 }
  RB.w = Math.round(rtw + 2 * (RB.tail + 64))
  RB.x = Math.round(W / 2 - RB.w / 2)
  RB.y = 268

  ctx.drawImage(layer((g) => {
    // 和页面一样是两道波浪线：外圈粗、内圈细，波长不同，所以两条线会分开、交错。
    const at = (pts) => pts.map(([x, y]) => [x + P.x, y + P.y])
    strokePts(g, at(frame(P.w, P.h, 22, 71)), C.wine, 9, true, 3, 2)
    strokePts(g, at(frame(P.w, P.h, 36, 82)), C.wine, 4.4, true, 5, 2)
    // 角落小涂鸦
    strokePts(g, star(170, 210, 38, 16), C.yellow, 7, true, 6)
    medal(912, 230, 28).forEach((p, i) => strokePts(g, p.pts, C.orange, 6.5 * p.k, true, 7 + i, 1.2))
    // 标题飘带
    paint(g, ribbon(RB.w, RB.h, RB.tail), { x: RB.x, y: RB.y, seed: 12, amt: 1.6 })
  }, 11), 0, 0)

  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'

  // 场馆名
  ctx.fillStyle = C.mute
  ctx.font = font(36)
  spaced(ctx, event.place, W / 2, 238, 5)

  // 飘带上的「探险家证书」：横幅高 120，字放在横幅正中
  ctx.fillStyle = C.paper
  ctx.font = font(64)
  ctx.textBaseline = 'middle'
  spaced(ctx, ribbonText, W / 2, RB.y + 60 + 3, rGap)
  ctx.textBaseline = 'alphabetic'

  // 名字
  ctx.fillStyle = C.ink
  fitText(ctx, name, nameFont, 140, P.w - 160)
  ctx.fillText(name, W / 2, 576)

  // 称号：整句深红色
  const titleLine = `荣获「${certificate.title}」称号`
  ctx.fillStyle = C.wine
  fitText(ctx, titleLine, font, 54, P.w - 140)
  ctx.fillText(titleLine, W / 2, 684)

  // 印章：3 列
  const cols = levels.length <= 4 ? 2 : levels.length <= 6 ? 3 : 4
  const rows = Math.ceil(levels.length / cols)
  const cell = Math.min(200, (P.w - 120) / cols, 400 / rows)
  const gy = 776, rowGap = 10
  levels.forEach((l, i) => {
    const row = Math.floor(i / cols), col = i % cols
    const inRow = Math.min(cols, levels.length - row * cols)
    const x0 = W / 2 - (inRow * cell) / 2
    drawStamp(ctx, l, x0 + cell * (col + 0.5), gy + cell * (row + 0.5) + rowGap * row, cell * 0.86)
  })

  // 落款
  ctx.font = font(36)
  ctx.fillStyle = C.mute
  ctx.textAlign = 'left'
  ctx.fillText(dateText, P.x + 70, H - 146)
  ctx.textAlign = 'right'
  ctx.fillText(certificate.signer, P.x + P.w - 70, H - 146)

  return new Promise((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error('toBlob failed'))), 'image/png'))
}
