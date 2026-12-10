<script>
  // 全局蜡笔颗粒遮罩：静态的小孔图案，让线条和色块边缘粗糙、浓淡不均。纹理本身不动。
  import { grainHoles as holes } from '../art/rough.js'

  const fine = holes(11, 120, 56, 0.3, 0.8, 0.75)
  const stamp = holes(23, 110, 64, 0.45, 1.35, 0.95)
  const blots = holes(5, 14, 64, 2.2, 4.2, 0.9)
</script>

<svg class="defs" width="0" height="0" aria-hidden="true">
  <defs>
    <pattern id="grain-p" width="56" height="56" patternUnits="userSpaceOnUse">
      <rect width="56" height="56" fill="#fff" />
      {#each fine as h}<circle cx={h.x} cy={h.y} r={h.r} fill="#000" fill-opacity={h.o} />{/each}
    </pattern>
    <mask id="grain" maskUnits="userSpaceOnUse" x="-2000" y="-2000" width="5000" height="5000">
      <rect x="-2000" y="-2000" width="5000" height="5000" fill="url(#grain-p)" />
    </mask>
    <pattern id="grain-sp" width="64" height="64" patternUnits="userSpaceOnUse">
      <rect width="64" height="64" fill="#fff" fill-opacity=".92" />
      {#each stamp as h}<circle cx={h.x} cy={h.y} r={h.r} fill="#000" fill-opacity={h.o} />{/each}
      {#each blots as h}<circle cx={h.x} cy={h.y} r={h.r} fill="#000" fill-opacity={h.o * 0.5} />{/each}
    </pattern>
    <mask id="grain-stamp" maskUnits="userSpaceOnUse" x="-2000" y="-2000" width="5000" height="5000">
      <rect x="-2000" y="-2000" width="5000" height="5000" fill="url(#grain-sp)" />
    </mask>
  </defs>
</svg>

<style>
  .defs { position: absolute; width: 0; height: 0; overflow: hidden; pointer-events: none; }
</style>
