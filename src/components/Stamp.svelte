<script>
  // 橡皮章：波浪花边外圈 + 细内圈 + 单色图标 + 2–4 个字，印泥带斑驳颗粒
  import { stampGeo } from '../art/stamp.js'
  let { level, size = 120 } = $props()
  const g = $derived(stampGeo(level))
</script>

<svg
  viewBox="0 0 120 120"
  width={size}
  height={size}
  class="stamp"
  style="--rot:{g.rot}deg"
  role="img"
  aria-label="「{g.text}」印章"
>
  <g mask="url(#grain-stamp)" color={g.color}>
    <path d={g.ring} fill="none" stroke="currentColor" stroke-width="4.4" stroke-linejoin="round" />
    <path d={g.inner} fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
    <g transform="translate({g.iconTx.x} {g.iconTx.y}) scale({g.iconTx.s})">
      {#each g.icon as p}
        {#if p.kind === 'fill'}
          <path d={p.d} fill="currentColor" fill-opacity=".2" />
        {:else if p.color !== '#fff'}
          <path d={p.d} fill="none" stroke="currentColor" stroke-width={p.w * 1.15} stroke-linecap="round" stroke-linejoin="round" />
        {/if}
      {/each}
    </g>
    <text x="60" y={g.textY} text-anchor="middle" font-size={g.fontSize} fill="currentColor" class="st">{g.text}</text>
  </g>
</svg>

<style>
  .stamp { display: block; overflow: visible; transform: rotate(var(--rot)); flex: none; }
  .st { font-family: var(--font); letter-spacing: .06em; }
</style>
