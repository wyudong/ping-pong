// 极简 hash 路由：#/ 首页、#/level/<id>、#/cert、#/settings、#/install、#/welcome
// history.state.d 记录在 App 内前进了几步，返回键据此决定是后退还是回首页。
import { tick } from 'svelte'

const parse = () => {
  const h = decodeURIComponent(location.hash.replace(/^#/, ''))
  return h.startsWith('/') ? h : '/'
}

export const nav = $state({ path: parse(), dir: 1, key: 0 })

if (history.state?.d === undefined) history.replaceState({ d: 0 }, '', location.href)

const scrollMem = new Map()

function show(path, dir) {
  scrollMem.set(nav.path, scrollY)
  const y = dir < 0 ? scrollMem.get(path) ?? 0 : 0
  // 往前进入新页面：换页之前就先回到顶部。旧页面在换掉之前不会再画出来，
  // 新页面第一帧就在正确位置，转场途中不会再跳一下滚动（iPhone 上滚动跳动会让转场发卡）
  if (dir > 0) scrollTo(0, 0)
  nav.dir = dir
  nav.path = path
  nav.key++
  // 返回：等新页面挂到 DOM 上（下一次绘制之前）再恢复原来的滚动位置
  if (dir < 0) tick().then(() => scrollTo(0, y))
}

addEventListener('popstate', () => show(parse(), -1))

export function go(path, { replace = false, dir = 1 } = {}) {
  if (path === nav.path) return
  const d = history.state?.d ?? 0
  if (replace) history.replaceState({ d }, '', '#' + path)
  else history.pushState({ d: d + 1 }, '', '#' + path)
  show(path, dir)
}

export function back(fallback = '/') {
  if ((history.state?.d ?? 0) > 0) history.back()
  else go(fallback, { replace: true, dir: -1 })
}

// 回首页：清掉 App 内的历史深度，避免返回键再回到关卡
export function home() {
  if ((history.state?.d ?? 0) === 1) history.back()
  else go('/', { replace: true, dir: -1 })
}
