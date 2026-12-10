// 印章几何（120×120）。SVG 组件和证书 canvas 共用这一份数据。
import { STAMP_COLORS } from './palette.js'
import { iconParts } from './icons.js'
import { rng, hash, jitter, smooth, scallop, loop } from './rough.js'

const cache = new Map()

export function stampGeo(level) {
  const key = `${level.id}|${level.icon}|${level.color}|${level.stampText}`
  if (cache.has(key)) return cache.get(key)
  const r = rng(hash(level.id + '#stamp'))
  const text = String(level.stampText || '真棒')
  const geo = {
    color: STAMP_COLORS[level.color] || STAMP_COLORS.blue,
    rot: Math.round(-13 + r() * 20),
    ring: smooth(jitter(scallop(60, 60, 53, 18, 3), 0.45, r), true),
    inner: smooth(jitter(loop(60, 60, 44.5, 44.5, 0.07, 18, -1.9), 0.6, r)),
    icon: iconParts(level.icon),
    // 图标放在上半部，48×48；图标和文字挨得近一些，整体在圈里居中
    iconTx: { x: 36, y: 19, s: 0.75 },
    text,
    fontSize: text.length <= 2 ? 19 : text.length === 3 ? 16.5 : 13.5,
    textY: 84,
  }
  cache.set(key, geo)
  return geo
}
