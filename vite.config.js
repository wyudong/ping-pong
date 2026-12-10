import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { VitePWA } from 'vite-plugin-pwa'

// 首屏字体预加载：构建后找到带哈希的 ui 字体文件，插入 <link rel="preload">
const preloadUiFont = () => ({
  name: 'preload-ui-font',
  transformIndexHtml: {
    order: 'post',
    handler(_html, ctx) {
      const f = ctx.bundle && Object.values(ctx.bundle).find((a) => a.type === 'asset' && /\/ui-[\w-]+\.woff2$/.test(a.fileName))
      if (!f) return
      return [{ tag: 'link', attrs: { rel: 'preload', as: 'font', type: 'font/woff2', crossorigin: '', href: './' + f.fileName }, injectTo: 'head' }]
    },
  },
})

export default defineConfig({
  // 相对路径：部署在域名根目录或子目录都能用
  base: './',
  build: {
    target: ['es2020', 'safari14', 'chrome87'],
    assetsInlineLimit: 0,
  },
  plugins: [
    svelte(),
    preloadUiFont(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      pwaAssets: { config: true, overrideManifestIcons: true },
      manifest: {
        id: './',
        name: '乒乓探险家',
        short_name: '乒乓探险家',
        description: '中班博物馆闯关：读题、做动作、按住盖章，集齐印章领取证书。',
        lang: 'zh-CN',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#f6eee7',
        theme_color: '#f6eee7',
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'], // manifest.webmanifest 由插件自动加入，重复会让 Service Worker 什么都不缓存
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
      },
    }),
  ],
})
