<script>
  import { back } from '../lib/router.svelte.js'
  import Doodle from './Doodle.svelte'
  let { label = '返回', onclick = () => back('/') } = $props()
  const arrow = [
    { pts: [[22, 12], [10, 20], [22, 28]], color: '#0979b8', w: 4.8 },
    { pts: [[11, 20], [32, 20]], color: '#0979b8', w: 4.8 },
  ]
</script>

<button class="back tap" {onclick} aria-label={label}>
  <Doodle strokes={arrow} viewBox="0 0 40 40" boil={false} class="arr" wobble={0.6} seed={9} />
  <span>{label}</span>
</button>

<style>
  .back {
    display: inline-flex; align-items: center; gap: 2px;
    min-height: 46px; min-width: 46px; padding: 4px 16px 4px 10px;
    border: 0; border-radius: 999px; background: var(--paper); color: var(--deep);
    font-size: 17px; box-shadow: 0 2px 0 rgba(90, 64, 26, .16);
    flex: none;
  }
  .back :global(.arr) { width: 22px; height: 22px; margin-right: 2px; } /* 箭头小一点，线条加粗一点保持清楚 */
  .back:active { transform: translateY(1px); }
</style>
