<script>
  // 盖章序列：米色纸遮罩 → 大印章落下、压扁回弹 → 蜡笔强调线画出来并抖动 → 蹦出涂鸦小图案
  // → 「第 N 个章到手！」+ 波浪线 → 按钮。全程静音、不振动。
  import { onMount, tick } from 'svelte'
  import Stamp from '../components/Stamp.svelte'
  import Doodle from '../components/Doodle.svelte'
  import Particles from './Particles.svelte'
  import { burst, underlineWave } from '../art/doodles.js'
  import { portal, reduceMotion } from '../lib/motion.js'
  import { levels, prog } from '../lib/progress.svelte.js'

  let { level, count, total, finished = false, onhome, oncontinue, oncert } = $props()

  let phase = $state(0) // 0 落下 1 落地 2 文字 3 按钮
  let stampEl
  let fx = $state()
  let firstBtn = $state()
  const lines = burst(160, 160, 104, 146, 14)
  const wave = underlineWave(220)

  onMount(() => {
    const reduce = reduceMotion()
    document.documentElement.style.overflow = 'hidden'
    const timers = []
    const at = (ms, f) => timers.push(setTimeout(f, reduce ? 0 : ms))
    if (!reduce) {
      stampEl.animate(
        [
          { transform: 'translateY(-75vh) rotate(-24deg) scale(1.5)', opacity: 1, offset: 0 },
          { transform: 'translateY(0) rotate(0deg) scale(1.08)', offset: 0.55, easing: 'ease-in' },
          { transform: 'translateY(6px) rotate(0deg) scale(1.22, .78)', offset: 0.68 },
          { transform: 'translateY(-4px) rotate(0deg) scale(.94, 1.08)', offset: 0.82 },
          { transform: 'translateY(0) rotate(0deg) scale(1)', offset: 1 },
        ],
        { duration: 620, easing: 'linear', fill: 'both' },
      )
    }
    at(340, () => {
      phase = 1
      const b = stampEl.getBoundingClientRect()
      fx?.burst(b.left + b.width / 2, b.top + b.height / 2, 60)
    })
    at(820, () => (phase = 2))
    at(1300, async () => {
      phase = 3
      await tick()
      firstBtn?.focus({ preventScroll: true })
    })
    const esc = (e) => e.key === 'Escape' && phase === 3 && onhome()
    addEventListener('keydown', esc)
    return () => {
      timers.forEach(clearTimeout)
      removeEventListener('keydown', esc)
      document.documentElement.style.overflow = ''
    }
  })
</script>

<div class="ov" use:portal role="dialog" aria-modal="true" aria-label="盖章成功">
  <Particles bind:api={fx} z={2} />
  <div class="center">
    <div class="stage">
      {#if phase >= 1}
        <Doodle strokes={lines} viewBox="0 0 320 320" draw dur={420} seed={3} wobble={1.4} class="burst" />
      {/if}
      <div class="stamp-drop" bind:this={stampEl}>
        <Stamp {level} size={200} />
      </div>
    </div>

    <div class="msg" class:show={phase >= 2}>
      <p class="big">第 {count} 个章到手！</p>
      {#if phase >= 2}
        <Doodle strokes={wave} viewBox="0 0 220 20" draw dur={450} seed={8} class="wave" />
      {/if}
      <div class="dots" aria-label="已集 {count} / {total} 个章">
        {#each levels as l}
          <span class="dot" class:on={prog.done[l.id]} class:new={l.id === level.id}></span>
        {/each}
      </div>
    </div>

    <div class="btns" class:show={phase >= 3}>
      {#if finished}
        <button class="btn orange wide" bind:this={firstBtn} onclick={oncert}>领取证书</button>
        <button class="btn wide" onclick={onhome}>回到首页</button>
      {:else}
        <button class="btn primary wide" bind:this={firstBtn} onclick={onhome}>回到首页</button>
        <button class="btn wide" onclick={oncontinue}>继续闯关</button>
      {/if}
    </div>
  </div>
</div>

<style>
  .ov {
    position: fixed; inset: 0; z-index: 50;
    background: var(--bg);
    display: grid; place-items: center;
    padding: calc(var(--top) + 16px) var(--gutter-r) calc(var(--bottom) + 20px) var(--gutter);
    animation: fadein .18s both;
  }
  @keyframes fadein { from { opacity: 0; } }
  .center { position: relative; z-index: 3; width: min(100%, 380px); display: grid; justify-items: center; gap: 6px; }
  .stage { position: relative; width: 300px; height: 300px; display: grid; place-items: center; }
  .stage :global(.burst) { position: absolute; inset: -10px; width: calc(100% + 20px); height: calc(100% + 20px); }
  .stamp-drop { position: relative; z-index: 1; }
  .msg { display: grid; justify-items: center; gap: 2px; min-height: 108px; opacity: 0; }
  .msg.show { opacity: 1; animation: pop2 .5s steps(5, end) both; }
  .big { font-size: 30px; color: var(--deep); letter-spacing: .04em; }
  .msg :global(.wave) { width: 220px; height: 20px; }
  .dots { display: flex; gap: 10px; margin-top: 10px; }
  .dot { width: 18px; height: 18px; border-radius: 50%; background: var(--paper); border: 2.5px solid #c9bcae; }
  .dot.on { background: var(--orange); border-color: #c4560a; }
  .dot.new { animation: pop2 .6s steps(6, end) .25s both; }
  .btns { width: 100%; display: grid; gap: 12px; margin-top: 12px; visibility: hidden; }
  .btns.show { visibility: visible; animation: up .3s steps(4, end) both; }
  @keyframes up { from { transform: translateY(14px); opacity: 0; } }
  @media (max-height: 640px) {
    .stage { width: 240px; height: 240px; }
    .stage :global(.stamp) { width: 160px; height: 160px; }
  }
</style>
