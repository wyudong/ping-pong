// 闯关进度：名字 + 每关盖章时间，存在本机 localStorage，不上传。
import config from '../../quest.config.js'

const KEY = 'ppq:v1'
export const levels = config.levels
export const event = config.event
export const certificate = config.certificate

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY))
    if (s && typeof s === 'object')
      return {
        name: typeof s.name === 'string' ? s.name : '',
        done: s.done && typeof s.done === 'object' ? s.done : {},
        celebrated: !!s.celebrated,
      }
  } catch {}
  return { name: '', done: {}, celebrated: false }
}

export const prog = $state(load())
// 刚刚盖章的关卡，回首页时让它弹两下（不保存）
export const flash = $state({ id: null })

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(prog)) } catch {}
}

export const doneCount = () => levels.reduce((n, l) => n + (prog.done[l.id] ? 1 : 0), 0)
export const allDone = () => doneCount() === levels.length
export const indexOf = (id) => levels.findIndex((l) => l.id === id)
export const displayName = () => prog.name.trim() || '小探险家'

export function stampLevel(id) {
  if (prog.done[id]) return
  prog.done[id] = Date.now()
  flash.id = id
  save()
}

// 从当前关往后找第一个没盖章的关，到末尾再从头找
export function nextUndone(fromId) {
  const i = indexOf(fromId)
  for (let k = 1; k <= levels.length; k++) {
    const l = levels[(i + k) % levels.length]
    if (!prog.done[l.id]) return l
  }
  return null
}

export function setName(name) {
  prog.name = String(name).trim().slice(0, 10)
  save()
}

export function markCelebrated() {
  if (prog.celebrated) return
  prog.celebrated = true
  save()
}

export function resetProgress() {
  prog.done = {}
  prog.celebrated = false
  flash.id = null
  save()
}

export function fmtDate(iso, short = false) {
  const [y, m, d] = String(iso).split('-').map(Number)
  return short ? `${m}月${d}日` : `${y} 年 ${m} 月 ${d} 日`
}
