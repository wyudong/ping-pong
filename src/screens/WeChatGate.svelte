<script>
  // 微信内置浏览器不能添加到桌面，iOS 微信里也不能离线，所以引导到系统浏览器打开。
  import Doodle from '../components/Doodle.svelte'
  import Icon from '../components/Icon.svelte'
  import { C } from '../art/palette.js'
  import { event } from '../lib/progress.svelte.js'

  const link = location.href.split('#')[0]
  let copied = $state('')
  const arrow = [
    { pts: [[20, 150], [40, 100], [80, 60], [140, 24]], color: C.orange, w: 6 },
    { pts: [[112, 14], [142, 23], [128, 50]], color: C.orange, w: 6 },
  ]

  async function copy() {
    try {
      await navigator.clipboard.writeText(link)
      copied = '已复制，打开手机浏览器，粘贴到地址栏就行。'
    } catch {
      copied = '没能自动复制，请长按上面的链接手动复制。'
    }
  }
</script>

<div class="gate">
  <Doodle strokes={arrow} viewBox="0 0 160 160" seed={5} class="arrow" />
  <div class="body">
    <p class="step">点右上角 <b>「···」</b></p>
    <p class="step">选择 <b>「在浏览器中打开」</b></p>
    <Icon name="ball" size={64} />
    <h1>{event.title}</h1>
    <p class="why">在浏览器里打开后，才能添加到手机桌面，周六没有网络也能玩。</p>
    <p class="url">{link}</p>
    <button class="btn wide" onclick={copy}>复制链接</button>
    {#if copied}<p class="why" role="status">{copied}</p>{/if}
  </div>
</div>

<style>
  .gate { min-height: 100svh; padding: calc(var(--top) + 10px) var(--gutter-r) calc(var(--bottom) + 24px) var(--gutter); position: relative; }
  .gate :global(.arrow) { position: absolute; right: 18px; top: calc(var(--top) + 4px); width: 130px; height: 130px; }
  .body { max-width: 420px; margin: 130px auto 0; display: grid; justify-items: center; gap: 10px; text-align: center; }
  .step { font-size: 24px; }
  .step b { color: var(--orange); }
  h1 { margin-top: 18px; font-size: 26px; color: var(--deep); }
  .why { font-size: 15px; color: var(--mute); }
  .url { width: 100%; padding: 10px 12px; border-radius: 12px; background: var(--paper); font-size: 14px; overflow-wrap: anywhere; -webkit-user-select: all; user-select: all; }
</style>
