<script>
  // belleclub 式的云朵色块：没有描边，慢慢漂
  import { cloud, smooth, rng } from '../art/rough.js'
  let { color = '#fff', seed = 3, class: cls = '', drift = true } = $props()
  const d = $derived(smooth(cloud(100, 60, 78, 42, 7, 0.2, rng(seed)), true))
</script>

<svg viewBox="0 0 200 120" class="cloud {cls}" class:drift aria-hidden="true" preserveAspectRatio="none">
  <path {d} fill={color} />
</svg>

<style>
  .cloud { display: block; position: absolute; overflow: visible; pointer-events: none; }
  .drift { animation: drift 7s ease-in-out infinite alternate; }
</style>
