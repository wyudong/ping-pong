<script>
  import { onMount } from 'svelte'
  import { createParticles } from './particles.js'
  import { portal } from '../lib/motion.js'

  let { ambient = false, z = 0, api = $bindable() } = $props()
  let cv

  onMount(() => {
    const p = createParticles(cv)
    api = p
    p.ambient(ambient)
    return () => p.destroy()
  })

  $effect(() => { api?.ambient(ambient) })
</script>

<canvas bind:this={cv} class="fx" style="z-index:{z}" aria-hidden="true" use:portal></canvas>

<style>
  .fx { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; }
</style>
