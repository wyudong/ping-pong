import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config'

// 图标底色和 App 背景一致（米色），iPhone 桌面图标不加白边
const bg = { background: '#f6eee7' }

export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...minimal2023Preset,
    maskable: { ...minimal2023Preset.maskable, padding: 0, resizeOptions: bg },
    apple: { ...minimal2023Preset.apple, padding: 0, resizeOptions: bg },
  },
  images: ['public/favicon.svg'],
})
