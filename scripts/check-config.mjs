// 校验 quest.config.js，出错时用中文指出是哪一关、哪个字段。
import config from '../quest.config.js'
import { ICON_NAMES } from '../src/art/icons.js'
import { STAMP_COLORS } from '../src/art/palette.js'

const errors = []
const warn = []
const COLORS = Object.keys(STAMP_COLORS)
const str = (v) => typeof v === 'string' && v.trim().length > 0

if (!config || typeof config !== 'object') errors.push('配置文件没有 export default 一个对象')
const ev = config.event || {}
for (const k of ['title', 'date', 'place']) if (!str(ev[k])) errors.push(`event.${k} 不能为空`)
if (str(ev.date) && !/^\d{4}-\d{2}-\d{2}$/.test(ev.date)) errors.push(`event.date 要写成 2026-12-12 这样的格式，现在是「${ev.date}」`)

const levels = Array.isArray(config.levels) ? config.levels : []
if (!Array.isArray(config.levels)) errors.push('levels 必须是一个数组')
if (levels.length < 4 || levels.length > 8) errors.push(`关卡数量要在 4–8 个之间，现在是 ${levels.length} 个`)

const seen = new Set()
levels.forEach((lv, i) => {
  const at = `第 ${i + 1} 关${str(lv?.title) ? `「${lv.title}」` : ''}`
  if (!lv || typeof lv !== 'object') return errors.push(`${at} 不是一个对象`)
  if (!str(lv.id)) errors.push(`${at} 缺少 id`)
  else if (!/^[a-z0-9-]+$/i.test(lv.id)) errors.push(`${at} 的 id「${lv.id}」只能用英文字母、数字和短横线`)
  else if (seen.has(lv.id)) errors.push(`${at} 的 id「${lv.id}」和前面的关卡重复了`)
  else seen.add(lv.id)
  for (const k of ['title', 'where', 'goal', 'stampText']) if (!str(lv[k])) errors.push(`${at} 缺少 ${k}`)
  if (!ICON_NAMES.includes(lv.icon)) errors.push(`${at} 的 icon「${lv.icon}」不存在，可选：${ICON_NAMES.join(' / ')}`)
  if (!COLORS.includes(lv.color)) errors.push(`${at} 的 color「${lv.color}」不存在，可选：${COLORS.join(' / ')}`)
  if (!Array.isArray(lv.steps) || lv.steps.length < 1 || lv.steps.length > 4 || !lv.steps.every(str))
    errors.push(`${at} 的 steps 要写 1–4 条文字`)
  if (str(lv.stampText) && [...lv.stampText].length > 4) errors.push(`${at} 的 stampText「${lv.stampText}」超过 4 个字，印章里放不下`)
  if (str(lv.title) && [...lv.title].length > 9) warn.push(`${at} 的标题超过 9 个字，在手机上可能会换行`)
  if (lv.know !== undefined && !(str(lv.know) || (Array.isArray(lv.know) && lv.know.length && lv.know.every(str))))
    errors.push(`${at} 的 know 要写一段文字，或者几段文字组成的数组；不需要的话请整行删掉`)
  for (const k of ['say', 'tip']) if (lv[k] !== undefined) errors.push(`${at} 还在用旧字段 ${k}，请改成 ${k === 'say' ? 'goal' : 'know'}`)
})

const cert = config.certificate || {}
for (const k of ['title', 'line', 'signer']) if (!str(cert[k])) errors.push(`certificate.${k} 不能为空`)

for (const w of warn) console.warn('⚠️  ' + w)
if (errors.length) {
  console.error('\n❌ quest.config.js 有 ' + errors.length + ' 处需要修改：\n')
  for (const e of errors) console.error('   · ' + e)
  console.error('')
  process.exit(1)
}
console.log(`✅ 配置检查通过：${levels.length} 个关卡`)
