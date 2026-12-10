<script>
  import { onMount } from 'svelte'
  import PingPongTable from '../components/PingPongTable.svelte'
  import Icon from '../components/Icon.svelte'
  import Stamp from '../components/Stamp.svelte'
  import Doodle from '../components/Doodle.svelte'
  import { decor, underlineZig, frame } from '../art/doodles.js'
  import { C } from '../art/palette.js'
  import { iconStrokes } from '../art/icons.js'
  import { go } from '../lib/router.svelte.js'
  import { pwa, applyUpdate } from '../lib/pwa.svelte.js'
  import { levels, event, prog, flash, doneCount, allDone, displayName, markCelebrated } from '../lib/progress.svelte.js'

  const total = levels.length
  const party = $derived(allDone())
  const drawParty = !prog.celebrated
  const bottle = iconStrokes('bottle')
  let tallyW = $state(220)
  let gw = $state(260)
  let gh = $state(76)

  onMount(() => {
    const t1 = flash.id ? setTimeout(() => (flash.id = null), 1200) : 0
    const t2 = party ? setTimeout(markCelebrated, 2600) : 0
    return () => { clearTimeout(t1); clearTimeout(t2) }
  })
</script>


<div class="page home" class:party>

  <header class="top">
    <Icon name="ball" size={40} />
    <div class="ttl">
      <h1>{event.title}</h1>
      <p>{displayName()}的任务卡{#if pwa.offline}<span class="pill ok">可离线使用</span>{/if}</p>
    </div>
    <button class="gear tap" onclick={() => go('/settings')} aria-label="设置">设置</button>
  </header>

  {#if pwa.needRefresh}
    <button class="update" onclick={applyUpdate}>有新内容 · 点这里更新</button>
  {/if}

  <section class="hero">
    <PingPongTable {levels} {party} {drawParty} />
  </section>

  <div class="tally" bind:clientWidth={tallyW}>
    <!-- 计数这一行左右两边：一瓶水和一个太阳，都在一直抖；集齐后不再显示 -->
    {#if !party}
      <Doodle strokes={bottle} viewBox="0 0 64 64" seed={2} class="side bottle" />
      <Doodle strokes={decor.sun()} viewBox="0 0 60 60" seed={5} class="side sun" />
    {/if}
    {#if party}
      <p class="count"><b>{total}/{total}</b> 全部集齐！</p>
      <Doodle strokes={underlineZig(Math.min(tallyW, 260), C.green)} viewBox="0 0 {Math.min(tallyW, 260)} 18" draw={drawParty} delay={400} dur={600} seed={3} class="zig" />
    {:else}
      <p class="count">已集 <b>{doneCount()}</b> / {total} 个章</p>
      <p class="sub">选择球台上的乒乓球或下方的关卡，开始集章</p>
    {/if}
  </div>

  <section class="cards" aria-label="全部关卡">
    {#each levels as l, i (l.id)}
      {@const done = !!prog.done[l.id]}
      <button class="card tap" class:done onclick={() => go('/level/' + l.id)}>
        <!-- 卡片内容居中；盖过章的关，印章替换掉图标放在中间 -->
        <span class="pic">
          {#if done}<Stamp level={l} size={70} />{:else}<Icon name={l.icon} size={54} />{/if}
        </span>
        <span class="no">{i + 1}. {l.where}</span>
        <span class="t">{l.title}</span>
      </button>
    {/each}
  </section>

  {#if party}
    <section class="cert-go">
      <button class="get tap" onclick={() => go('/cert')} bind:clientWidth={gw} bind:clientHeight={gh}>
        <Doodle strokes={[{ pts: frame(gw + 8, gh + 8, 3, 24), closed: true, color: C.deep, w: 3.6 }]} viewBox="0 0 {gw + 8} {gh + 8}" seed={14} wobble={1.2} class="gframe" />
        <Icon name="medal" size={46} />
        <span>领取证书</span>
      </button>
    </section>
  {:else}
    <section class="locked" aria-label="证书">
      <Icon name="medal" size={46} style="opacity:.45" />
      <div>
        <p class="b">探险家证书</p>
        <p class="sub">再集 {total - doneCount()} 个章，就能领取证书</p>
      </div>
    </section>
  {/if}

  <p class="foot">{event.subtitle} × {event.place}</p>
</div>

<style>
  /* clip 而不是 hidden：hidden 会让顶部的 sticky 失效 */
  .home { overflow: hidden; overflow: clip; padding-bottom: calc(var(--bottom) + 36px); }
  .update { position: relative; z-index: 2; width: 100%; min-height: 44px; margin: 8px 0 0; border: 0; border-radius: 14px; background: var(--yellow); color: var(--brown, #5a401a); }

  .top {
    position: sticky; top: 0; z-index: 5; display: flex; align-items: center; gap: 10px;
    margin: calc(-14px - var(--top)) calc(-1 * var(--gutter-r)) 0 calc(-1 * var(--gutter));
    padding: calc(var(--top) + 14px) var(--gutter-r) 8px var(--gutter);
    background: var(--bg);
  }
  .ttl { flex: 1; }
  .top h1 { font-size: clamp(25px, 7.4vw, 32px); line-height: 1.15; color: var(--deep); letter-spacing: .02em; }
  .top p { font-size: 14px; color: var(--mute); }
  .gear { min-height: 44px; padding: 0 16px; border: 0; border-radius: 999px; background: var(--paper); color: var(--deep); font-size: 15px; box-shadow: 0 2px 0 rgba(90, 64, 26, .14); }
  .top .pill { margin-left: 8px; padding: 0 8px; font-size: 12px; color: #0b8420; vertical-align: 1px; white-space: nowrap; }

  .hero { position: relative; z-index: 1; margin: 2px -6px 0; }
  .tally { position: relative; z-index: 1; display: grid; justify-items: center; text-align: center; gap: 4px; margin: 6px 0 18px; }
  /* 水瓶和太阳放在计数那一行两边的空白里 */
  .tally :global(.side) { position: absolute; top: 4px; width: clamp(40px, 13vw, 56px); pointer-events: none; }
  .tally :global(.bottle) { left: 0; top: 8px; width: clamp(34px, 11vw, 46px); }
  .tally :global(.sun) { right: 0; top: 10px; width: clamp(30px, 10vw, 40px); }
  .count { font-size: 20px; color: var(--ink); }
  .count b { font-size: 34px; color: var(--orange); margin: 0 2px; font-variant-numeric: tabular-nums; }
  .party .count { font-size: 24px; color: var(--deep); }
  .tally :global(.zig) { width: min(260px, 100%); height: 18px; margin-top: -4px; }
  .sub { font-size: 14px; color: var(--mute); }

  .cards { position: relative; z-index: 1; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
  .card {
    position: relative; display: grid; justify-items: center; align-content: start; gap: 2px; text-align: center;
    min-height: 148px; padding: 14px; border: 0; border-radius: 22px; background: var(--paper);
    box-shadow: 0 3px 0 rgba(90, 64, 26, .12);
  }
  .card:active { transform: translateY(2px); }
  .card.done { background: #fff8ef; }
  .no { margin-top: 8px; font-size: 13px; color: var(--mute); }
  .t { font-size: 18px; line-height: 1.3; color: var(--ink); }
  .pic { height: 70px; display: grid; place-items: center; }

  .locked { display: flex; align-items: center; gap: 14px; margin-top: 16px; padding: 30px 16px; border-radius: 22px; background: var(--sand); color: var(--mute); }
  .locked .b { color: var(--ink); font-size: 17px; }

  .cert-go { position: relative; display: flex; justify-content: center; margin-top: 18px; }
  .get {
    position: relative; flex: 1; display: flex; align-items: center; justify-content: center; gap: 10px;
    min-height: 76px; border: 0; border-radius: 10px;
    background: var(--yellow); color: var(--deep); font-size: 24px; letter-spacing: .1em;
  }
  .get :global(.gframe) { position: absolute; left: -4px; top: -4px; width: calc(100% + 8px); height: calc(100% + 8px); pointer-events: none; }
  .get:active { transform: translateY(3px) rotate(-1deg); }
  .foot { margin-top: 22px; text-align: center; font-size: 11px; color: var(--mute); }
</style>
