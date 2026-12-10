// 蜡笔涂鸦粒子：盖章时「蹦出来」、集齐后「慢慢飘落」。
// 图案事先画成带颗粒的小位图；按每秒约 20 帧的定格节奏更新，旋转按 15° 一档跳。
import { C } from '../art/palette.js'
import { star, spiral, zigzag, heart, loop, ellipse, smooth, jitter, rng } from '../art/rough.js'
import { reduceMotion } from '../lib/motion.js'

const COLORS = [C.orange, C.yellow, C.pink, C.sky, C.green, C.teal]
const SHAPES = [
  (r) => ({ pts: star(0, 0, 13, 5.5), closed: true, fill: true }),
  (r) => ({ pts: spiral(0, 0, 13, 2.2, 24) }),
  (r) => ({ pts: zigzag(-14, -4, 28, 9, 4) }),
  (r) => ({ pts: heart(0, 0, 12), closed: true, fill: true }),
  (r) => ({ pts: loop(0, 0, 10, 10, 0.15, 12), ball: true }),
  (r) => ({ pts: [[-12, 0], [12, 0]], plus: true }),
]

let sprites = null
function buildSprites(dpr) {
  const out = []
  const r = rng(77)
  for (let s = 0; s < SHAPES.length; s++) {
    for (let c = 0; c < COLORS.length; c++) {
      const color = s === 4 ? C.orange : COLORS[c]
      const size = 40
      const cv = document.createElement('canvas')
      cv.width = cv.height = size * dpr
      const g = cv.getContext('2d')
      g.scale(dpr, dpr)
      g.translate(size / 2, size / 2)
      g.lineCap = g.lineJoin = 'round'
      g.strokeStyle = color
      g.fillStyle = color
      const sh = SHAPES[s](r)
      const path = new Path2D(smooth(jitter(sh.pts, 0.8, r), sh.closed))
      if (sh.ball) {
        g.fill(new Path2D(smooth(ellipse(0, 0, 10, 10, 10), true)))
        g.strokeStyle = '#c4560a'
        g.lineWidth = 2.4
        g.stroke(path)
      } else if (sh.plus) {
        g.lineWidth = 4.5
        g.stroke(path)
        g.stroke(new Path2D(smooth(jitter([[0, -12], [0, 12]], 0.8, r))))
      } else {
        if (sh.fill) { g.globalAlpha = 0.9; g.fill(path); g.globalAlpha = 1 }
        g.lineWidth = sh.fill ? 2.6 : 4.2
        g.stroke(path)
      }
      // 颗粒：在图案上打一些小孔
      g.globalCompositeOperation = 'destination-out'
      for (let i = 0; i < 70; i++) {
        g.globalAlpha = 0.35 + r() * 0.6
        g.beginPath()
        g.arc((r() - 0.5) * size, (r() - 0.5) * size, 0.4 + r() * 0.9, 0, Math.PI * 2)
        g.fill()
      }
      g.globalAlpha = 1
      g.globalCompositeOperation = 'source-over'
      out.push(cv)
    }
  }
  return out
}

export function createParticles(canvas) {
  const reduce = reduceMotion()
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  const ctx = canvas.getContext('2d')
  sprites ??= buildSprites(dpr)
  const r = rng((Date.now() & 0xffff) + 1)
  let W = 0, H = 0
  const list = []
  let raf = 0, last = 0, acc = 0, ambient = false, spawnT = 0
  const STEP = 1 / 20

  function resize() {
    W = canvas.clientWidth
    H = canvas.clientHeight
    canvas.width = Math.round(W * dpr)
    canvas.height = Math.round(H * dpr)
  }
  resize()
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)

  function spawnFall() {
    list.push({
      kind: 'fall',
      img: sprites[Math.floor(r() * sprites.length)],
      x: 20 + r() * (W - 40), y: -30,
      vx: 0, vy: 34 + r() * 30,
      sway: 10 + r() * 18, ph: r() * 6.28,
      rot: Math.round(r() * 24) * 15, vr: (r() < 0.5 ? -1 : 1) * 15,
      s: 0.6 + r() * 0.45, t: 0, life: 99,
    })
  }

  function tick(now) {
    raf = 0
    const dt = Math.min(0.1, (now - last) / 1000 || 0)
    last = now
    acc += dt
    if (acc >= STEP) {
      const h = acc
      acc = 0
      if (ambient && !document.hidden) {
        spawnT -= h
        const falling = list.filter((p) => p.kind === 'fall').length
        if (spawnT <= 0 && falling < 12) { spawnFall(); spawnT = 0.7 + r() * 0.9 }
      }
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i]
        p.t += h
        if (p.kind === 'burst') {
          p.vy += 820 * h
          p.vx *= 1 - 1.6 * h
          p.vy *= 1 - 0.6 * h
          p.x += p.vx * h
          p.y += p.vy * h
          if (r() < 0.5) p.rot += p.vr
        } else {
          p.y += p.vy * h
          p.x += Math.sin(p.t * 1.3 + p.ph) * p.sway * h
          if (r() < 0.25) p.rot += p.vr
        }
        if (p.t > p.life || p.y > H + 40) list.splice(i, 1)
      }
      draw()
    }
    if (list.length || ambient) raf = requestAnimationFrame(tick)
  }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, W, H)
    for (const p of list) {
      const fade = p.kind === 'burst' ? Math.min(1, (p.life - p.t) / 0.35) : 1
      ctx.globalAlpha = Math.max(0, fade)
      ctx.save()
      ctx.translate(p.x, p.y)
      ctx.rotate((p.rot * Math.PI) / 180)
      ctx.scale(p.s, p.s)
      ctx.drawImage(p.img, -20, -20, 40, 40)
      ctx.restore()
    }
    ctx.globalAlpha = 1
  }

  function kick() {
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick) }
  }

  const onVis = () => { if (!document.hidden) kick() }
  document.addEventListener('visibilitychange', onVis)

  return {
    burst(x, y, count = 60) {
      if (reduce) return
      for (let i = 0; i < count; i++) {
        const a = r() * Math.PI * 2
        const sp = 260 + r() * 420
        list.push({
          kind: 'burst',
          img: sprites[Math.floor(r() * sprites.length)],
          x, y,
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 260,
          rot: Math.round(r() * 24) * 15, vr: (r() < 0.5 ? -1 : 1) * 15,
          s: 0.7 + r() * 0.6, t: 0, life: 1.1 + r() * 0.6,
        })
      }
      kick()
    },
    ambient(on) {
      ambient = on && !reduce
      if (ambient) { spawnT = 0; kick() }
    },
    destroy() {
      cancelAnimationFrame(raf)
      ro.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      list.length = 0
    },
  }
}
