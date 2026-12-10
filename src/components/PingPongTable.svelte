<script>
  // 首页主画面：手绘蓝色球台，每关一颗球沿弹跳路线排开；盖过章的变成绿色的勾。
  // 集齐后（party）台子上方挂起彩旗，四周多出涂鸦。
  import { C } from '../art/palette.js'
  import { smooth, jitter, rng, loop } from '../art/rough.js'
  import { bunting, decor } from '../art/doodles.js'
  import Doodle from './Doodle.svelte'
  import { go } from '../lib/router.svelte.js'
  import { prog, flash } from '../lib/progress.svelte.js'

  let { levels, party = false, drawParty = false } = $props()

  const W = 360, H = 236
  const T = { x: 16, y: 62, w: 328, h: 136 }
  const r = rng(31)
  const roundRect = (x, y, w, h, k = 10) => [
    [x + k, y], [x + w / 2, y + 1], [x + w - k, y], [x + w, y + k], [x + w + 1, y + h / 2], [x + w, y + h - k],
    [x + w - k, y + h], [x + w / 2, y + h + 1], [x + k, y + h], [x, y + h - k], [x - 1, y + h / 2], [x, y + k],
  ]
  const top = smooth(jitter(roundRect(T.x, T.y, T.w, T.h), 1.2, r), true)
  const side = smooth(jitter(roundRect(T.x + 2, T.y + 10, T.w - 2, T.h), 1.2, r), true)

  const lines = [
    { pts: roundRect(T.x + 8, T.y + 8, T.w - 16, T.h - 16, 6).concat([[T.x + 8 + 6, T.y + 8]]), color: '#fff', w: 3.2 },
    { pts: [[T.x + 10, T.y + T.h / 2], [T.x + T.w - 10, T.y + T.h / 2]], color: '#ffffffcc', w: 2 },
  ]
  const net = [
    { pts: [[180, T.y - 14], [180, T.y + T.h + 12]], color: '#fff', w: 6 },
    { pts: [[180, T.y - 16], [180, T.y - 8]], color: C.ink, w: 6 },
    { pts: [[180, T.y + T.h + 8], [180, T.y + T.h + 16]], color: C.ink, w: 6 },
  ]
  const legs = [
    { pts: [[44, T.y + T.h + 8], [40, H - 4]], color: C.brown, w: 5 },
    { pts: [[316, T.y + T.h + 8], [320, H - 4]], color: C.brown, w: 5 },
  ]

  const slots = $derived(
    levels.map((l, i) => {
      const n = levels.length
      const x = n === 1 ? 180 : 48 + (i * (W - 96)) / (n - 1)
      const y = i % 2 ? T.y + T.h - 36 : T.y + 38
      return { l, i, x: Math.abs(x - 180) < 22 ? x + (x < 180 ? -14 : 14) : x, y }
    }),
  )
  const path = $derived(slots.map((s) => [s.x, s.y]))
  const trail = $derived([{ pts: path, color: '#ffffffaa', w: 2.6 }])
  const flags = bunting(14, 346, 14, 22, 9)
  const extra = [
    { k: 'star', x: -6, y: 18, s: 44, c: C.yellow },
    { k: 'bang', x: 330, y: 0, s: 40, c: C.pink },
    { k: 'sparkle', x: 322, y: 190, s: 38, c: C.sky },
    { k: 'flower', x: -10, y: 188, s: 44, c: C.pink },
  ]

  const tick = (s) => [
    { pts: loop(s.x, s.y, 18, 18, 0.16, 14), color: C.green, w: 2.6 },
    { pts: [[s.x - 9, s.y + 1], [s.x - 3, s.y + 8], [s.x + 10, s.y - 8]], color: C.green, w: 5 },
  ]
  const ring = (s) => [{ pts: loop(s.x, s.y, 17, 17, 0.16, 14), color: C.deep, w: 2.6 }]
</script>

<div class="wrap" class:party>
  <svg viewBox="0 0 {W} {H}" class="table" role="group" aria-label="球台：每颗球是一关，点一下进入">
    <g mask="url(#grain)">
      <path d={side} fill="#1c86c9" />
      <path d={top} fill={C.sky} />
    </g>
    <Doodle strokes={legs} viewBox="0 0 {W} {H}" boil={false} seed={4} class="layer" />
    <Doodle strokes={lines} viewBox="0 0 {W} {H}" boil={party} seed={5} wobble={0.9} class="layer" />
    <Doodle strokes={trail} viewBox="0 0 {W} {H}" boil={false} seed={6} wobble={1.4} class="layer dash" />
    <Doodle strokes={net} viewBox="0 0 {W} {H}" boil={party} seed={7} wobble={0.7} class="layer" />

    {#each slots as s (s.l.id)}
      {@const done = !!prog.done[s.l.id]}
      <g
        class="slot tap"
        class:done
        class:fresh={flash.id === s.l.id}
        role="link"
        tabindex="0"
        aria-label="第 {s.i + 1} 关 {s.l.title}{done ? '，已盖章' : ''}"
        onclick={() => go('/level/' + s.l.id)}
        onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), go('/level/' + s.l.id))}
        style="--d:{s.i * 0.17}s; transform-origin:{s.x}px {s.y}px"
      >
        <circle cx={s.x} cy={s.y} r="26" fill="transparent" />
        {#if done}
          <!-- 完成的关：白底圆圈里一个绿色蜡笔勾 -->
          <circle cx={s.x} cy={s.y} r="18" fill="#fffdf9" mask="url(#grain)" />
          <Doodle strokes={tick(s)} viewBox="0 0 {W} {H}" boil={false} seed={s.i + 60} wobble={0.6} class="layer" />
        {:else}
          <g class="hop">
            <circle cx={s.x} cy={s.y} r="16" fill="#fffdf9" mask="url(#grain)" />
            <Doodle strokes={ring(s)} viewBox="0 0 {W} {H}" boil={false} seed={s.i + 20} wobble={0.6} class="layer" />
            <text x={s.x} y={s.y + 6} text-anchor="middle" class="num">{s.i + 1}</text>
          </g>
        {/if}
      </g>
    {/each}

    {#if party}
      <Doodle strokes={flags} viewBox="0 0 {W} {H}" draw={drawParty} dur={1400} seed={12} wobble={0.9} boil={false} class="layer" />
    {/if}
  </svg>

  {#if party}
    {#each extra as e, i}
      <Doodle
        strokes={decor[e.k](e.c)}
        viewBox="0 0 60 60"
        draw={drawParty}
        delay={900 + i * 200}
        dur={500}
        seed={40 + i}
        class="extra"
        style="left:{(e.x / W) * 100}%; top:{(e.y / H) * 100}%; width:{(e.s / W) * 100}%"
      />
    {/each}
  {/if}
</div>

<style>
  .wrap { position: relative; }
  .table { display: block; width: 100%; height: auto; overflow: visible; }
  .table :global(.layer) { overflow: visible; }
  .table :global(.dash path) { stroke-dasharray: 2 9; }
  .slot { cursor: pointer; outline: none; }
  .slot:focus-visible circle:first-child { stroke: var(--orange); stroke-width: 3; }
  .hop { animation: hop 1.2s steps(4, end) infinite; animation-delay: var(--d); }
  .num { font: 17px var(--font); fill: var(--deep); }
  .fresh { animation: pop2 .7s steps(6, end) both; }
  .wrap :global(.extra) { position: absolute; height: auto; }
</style>
