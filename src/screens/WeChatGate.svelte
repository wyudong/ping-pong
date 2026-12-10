<script>
  // 微信内置浏览器不能添加到桌面，iOS 微信里也不能离线，所以引导到系统浏览器打开。
  import Doodle from '../components/Doodle.svelte'
  import Icon from '../components/Icon.svelte'
  import { C } from '../art/palette.js'
  import { event } from '../lib/progress.svelte.js'

  const link = location.href.split('#')[0]
  // '' 还没点；ok 复制成功；fail 复制失败
  let copied = $state('')
  let timer
  const arrow = [
    { pts: [[20, 150], [40, 100], [80, 60], [140, 24]], color: C.orange, w: 6 },
    { pts: [[112, 14], [142, 23], [128, 50]], color: C.orange, w: 6 },
  ]

  // 老版本微信没有 navigator.clipboard，退回到选中隐藏输入框再 execCommand 复制
  function legacyCopy(text) {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0'
    document.body.append(ta)
    ta.select()
    ta.setSelectionRange(0, text.length)
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  }

  async function copy() {
    let ok = false
    try {
      await navigator.clipboard.writeText(link)
      ok = true
    } catch {
      try { ok = legacyCopy(link) } catch {}
    }
    copied = ok ? 'ok' : 'fail'
    clearTimeout(timer)
    timer = setTimeout(() => (copied = ''), 4000)
  }
</script>

<div class="gate">
  <Doodle strokes={arrow} viewBox="0 0 160 160" seed={5} class="arrow" />
  <div class="body">
    <ol class="steps">
      <li><span class="n">1</span>点击右上角 <span class="dots" aria-label="三个点">···</span></li>
      <li><span class="n">2</span>选择 <b>「在浏览器打开」</b></li>
    </ol>

    <div class="brand">
      <Icon name="ball" size={64} />
      <h1>{event.title}</h1>
      <p class="why">闯关小游戏、集齐印章、赢取证书</p>
    </div>

    <div class="or"><span>或者</span></div>

    <p class="why">复制链接，粘贴到手机浏览器的地址栏</p>
    <button class="btn wide" class:done={copied === 'ok'} onclick={copy}>
      {copied === 'ok' ? '✓ 已复制' : '手动复制链接'}
    </button>
    <p class="tip" class:show={copied} class:bad={copied === 'fail'} role="status">
      {#if copied === 'ok'}复制成功{:else if copied === 'fail'}复制失败，请用右上角菜单打开{/if}
    </p>
  </div>
</div>

<style>
  .gate { min-height: 100svh; padding: calc(var(--top) + 10px) var(--gutter-r) calc(var(--bottom) + 24px) var(--gutter); position: relative; }
  .gate :global(.arrow) { position: absolute; right: 18px; top: calc(var(--top) + 4px); width: 130px; height: 130px; }
  .body { max-width: 360px; margin: 120px auto 0; display: grid; justify-items: center; text-align: center; }

  .steps { list-style: none; padding: 0; margin: 0; display: grid; gap: 14px; justify-items: start; }
  .steps li { display: flex; align-items: center; gap: 10px; font-size: 22px; line-height: 1.3; }
  .steps b { color: var(--orange); }
  .n { flex: none; width: 30px; height: 30px; border-radius: 50%; background: var(--orange); color: #fff; font-size: 17px; display: grid; place-items: center; }
  .dots { display: inline-grid; place-items: center; min-width: 46px; height: 30px; padding: 0 8px; border-radius: 999px; background: var(--paper); box-shadow: 0 2px 0 rgba(90, 64, 26, .15); color: var(--ink); font-weight: bold; letter-spacing: 1px; }

  .brand { width: 100%; margin-top: 40px; padding: 24px 20px 22px; border-radius: 26px; background: var(--paper); display: grid; justify-items: center; gap: 8px; }
  h1 { margin-top: 4px; font-size: 26px; color: var(--deep); }
  .why { font-size: 15px; line-height: 1.5; color: var(--mute); }

  .or { width: 100%; margin: 32px 0 18px; display: flex; align-items: center; gap: 12px; color: var(--mute); font-size: 14px; }
  .or::before, .or::after { content: ''; flex: 1; border-top: 2px dashed #e2d5c8; }

  .btn.wide { margin-top: 12px; }
  .btn.done { background: var(--green); color: #fff; box-shadow: 0 3px 0 #0a7d1e; }
  .tip { min-height: 1.5em; margin-top: 10px; font-size: 15px; color: var(--green); opacity: 0; transition: opacity .2s; }
  .tip.show { opacity: 1; }
  .tip.bad { color: var(--orange); }
</style>
