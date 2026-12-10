<script>
  // 蜡笔涂鸦：同一组线条生成 3 个略有差别的版本，轮流显示形成「抖线」；可选「画出来」。
  import { variants } from '../art/rough.js'
  import { drawOn, inview } from '../lib/motion.js'

  let {
    strokes,
    viewBox = '0 0 100 100',
    boil = true,
    draw = false,
    delay = 0,
    dur = 700,
    seed = 1,
    wobble = 1.1,
    class: cls = '',
    style = '',
  } = $props()

  const vs = $derived(variants(strokes, boil ? 3 : 1, wobble, seed))
</script>

<svg {viewBox} class="doodle {cls}" {style} aria-hidden="true" use:inview>
  <g mask="url(#grain)">
    {#each vs as v, i}
      <g class="v" class:boil class:v0={i === 0} style="--i:{i}">
        {#each v as s, j}
          {#if s.fill}
            <path d={s.d} fill={s.fill} />
          {:else}
            <path
              d={s.d}
              fill="none"
              stroke={s.color}
              stroke-width={s.w ?? 3}
              stroke-linecap="round"
              stroke-linejoin="round"
              use:drawOn={draw ? { delay: delay + (s.at ?? 0) * dur, dur: (s.len ?? 1) * dur } : null}
            />
          {/if}
        {/each}
      </g>
    {/each}
  </g>
</svg>
