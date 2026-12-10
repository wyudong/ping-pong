// PWA 状态：是否已可离线、是否有新版本、Android Chrome 的一键安装。
import { useRegisterSW } from 'virtual:pwa-register/svelte'

const FLAG = 'ppq:offline'
let offline = false
try { offline = localStorage.getItem(FLAG) === '1' } catch {}

export const pwa = $state({ offline, needRefresh: false, canInstall: false })

// 只有在缓存里真的找到了页面和脚本，才算「已可离线使用」
async function precached() {
  try {
    const name = (await caches.keys()).find((k) => k.startsWith('workbox-precache'))
    if (!name) return false
    const urls = (await (await caches.open(name)).keys()).map((r) => r.url)
    return urls.some((u) => /\/index\.html(\?|$)/.test(u)) && urls.some((u) => /\/assets\/index-[\w-]+\.js/.test(u))
  } catch { return false }
}

async function markOffline() {
  const ok = await precached()
  pwa.offline = ok
  try { ok ? localStorage.setItem(FLAG, '1') : localStorage.removeItem(FLAG) } catch {}
}

let deferred = null
addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  deferred = e
  pwa.canInstall = true
})
addEventListener('appinstalled', () => {
  deferred = null
  pwa.canInstall = false
})

export async function promptInstall() {
  if (!deferred) return false
  deferred.prompt()
  const choice = await deferred.userChoice.catch(() => null)
  deferred = null
  pwa.canInstall = false
  return choice?.outcome === 'accepted'
}

let update = async () => {}
if ('serviceWorker' in navigator) {
  const sw = useRegisterSW({
    immediate: true,
    // 已有激活的 Service Worker，说明上次已经把全部资源缓存好了
    onRegisteredSW(_url, reg) { if (reg?.active) markOffline() },
  })
  sw.offlineReady.subscribe((v) => v && markOffline())
  sw.needRefresh.subscribe((v) => { pwa.needRefresh = v })
  update = sw.updateServiceWorker
}

export const applyUpdate = () => update(true)

// 申请持久化存储，减少被系统清理缓存的可能
navigator.storage?.persist?.().catch(() => {})
