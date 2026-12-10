<script>
  import { iconParts } from '../art/icons.js'
  let { name, size = 64, class: cls = '', style = '' } = $props()
  const parts = $derived(iconParts(name))
</script>

<svg viewBox="0 0 64 64" width={size} height={size} class="icon {cls}" {style} aria-hidden="true">
  <g mask="url(#grain)">
    {#each parts as p}
      {#if p.kind === 'fill'}
        <path d={p.d} fill={p.color} />
      {:else}
        <path d={p.d} fill="none" stroke={p.color} stroke-width={p.w} stroke-linecap="round" stroke-linejoin="round" />
      {/if}
    {/each}
  </g>
</svg>

<style>
  .icon { display: block; overflow: visible; flex: none; }
</style>
