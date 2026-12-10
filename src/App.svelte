<script>
  import Grain from './components/Grain.svelte'
  import Home from './screens/Home.svelte'
  import Level from './screens/Level.svelte'
  import Cert from './screens/Cert.svelte'
  import Settings from './screens/Settings.svelte'
  import Install from './screens/Install.svelte'
  import Welcome from './screens/Welcome.svelte'
  import WeChatGate from './screens/WeChatGate.svelte'
  import { nav } from './lib/router.svelte.js'
  import { paper } from './lib/motion.js'
  import { env } from './lib/env.js'
  import { prog, levels, allDone } from './lib/progress.svelte.js'

  // 新页面滑进来的那 0.3 秒标上 entering：页面可以据此先停掉吸顶、小动画，等转场结束再开始，
  // iPhone 上转场只需要平移一整张纸，不会被这些额外的工作拖慢
  let entering = $state(false)
  // 换页时（nav.key 变化）在新页面创建之前就标上，第一帧就生效；首次打开没有转场，不标
  $effect.pre(() => {
    entering = nav.key > 0
  })

  const view = $derived.by(() => {
    const p = nav.path
    if (p === '/install') return { C: Install }
    if (!prog.name.trim()) return { C: Welcome }
    if (p.startsWith('/level/')) {
      const id = p.slice(7)
      if (levels.some((l) => l.id === id)) return { C: Level, props: { id } }
    }
    if (p === '/cert' && allDone()) return { C: Cert }
    if (p === '/settings') return { C: Settings }
    return { C: Home }
  })
</script>

<Grain />

{#if env.wechat}
  <WeChatGate />
{:else}
  {#key nav.key}
    <div
      class="screen"
      class:entering
      in:paper={{ dir: nav.dir }}
      onintroend={() => (entering = false)}
    >
      <view.C {...view.props} />
    </div>
  {/key}
  <!-- 状态栏底下垫一条实色米色：iOS 桌面版在顶部没有实色固定元素时会自己画毛玻璃 -->
  <div class="sbar" aria-hidden="true"></div>
{/if}

<style>
  .screen { min-height: 100svh; transform-origin: 50% 30%; }
  .sbar { position: fixed; top: 0; left: 0; right: 0; height: var(--top); background: var(--bg); z-index: 20; pointer-events: none; }
</style>
