<script>
  import BackButton from '../components/BackButton.svelte'
  import Icon from '../components/Icon.svelte'
  import Stamp from '../components/Stamp.svelte'
  import Cloud from '../components/Cloud.svelte'
  import HoldButton from '../components/HoldButton.svelte'
  import Doodle from '../components/Doodle.svelte'
  import StampOverlay from '../fx/StampOverlay.svelte'
  import { C, STAMP_COLORS } from '../art/palette.js'
  import { ellipse } from '../art/rough.js'
  import { go, home } from '../lib/router.svelte.js'
  import { portal } from '../lib/motion.js'
  import { levels, prog, indexOf, stampLevel, doneCount, allDone, nextUndone } from '../lib/progress.svelte.js'

  let { id } = $props()
  const i = $derived(Math.max(0, indexOf(id)))
  const level = $derived(levels[i])
  const done = $derived(!!prog.done[level.id])
  // 参考知识可以是一段文字，也可以是分段的数组
  const know = $derived(level.know ? [].concat(level.know) : [])
  let overlay = $state(null)

  function to(j, dir) {
    if (j < 0 || j >= levels.length || j === i) return
    go('/level/' + levels[j].id, { replace: true, dir })
  }

  function onstamp() {
    stampLevel(level.id)
    overlay = { level, count: doneCount(), finished: allDone() }
  }

  function cont() {
    const n = nextUndone(level.id)
    overlay = null
    if (n) go('/level/' + n.id, { replace: true, dir: 1 })
    else home()
  }

  const bullet = (k) => [{ pts: ellipse(12, 12, 6.5, 6.5, 8), closed: true, fill: [C.orange, C.sky, C.green, C.pink][k % 4] }]
</script>

<div class="page lv">
  <nav class="bar">
    <BackButton onclick={home} />
    <div class="dots" role="group" aria-label="切换关卡">
      {#each levels as l, k (l.id)}
        <button
          class="dot tap"
          class:on={prog.done[l.id]}
          class:cur={k === i}
          style="--c:{STAMP_COLORS[l.color]}"
          aria-label="第 {k + 1} 关 {l.title}{prog.done[l.id] ? '，已盖章' : ''}"
          aria-current={k === i ? 'page' : undefined}
          onclick={() => to(k, k > i ? 1 : -1)}
        ><span>{k + 1}</span></button>
      {/each}
    </div>
  </nav>

  <section class="hero">
    <Cloud color="#fff" seed={i + 3} drift={false} class="hc" />
    <Icon name={level.icon} size={118} class="big-icon" />
  </section>

  <p class="no">第 {i + 1} 关 <span class="pill where">{level.where}</span></p>
  <h1>{level.title}</h1>

  <div class="say">
    <p class="lbl">关卡目标</p>
    <p class="words">{level.goal}</p>
  </div>

  <h2>一起做</h2>
  <ol class="steps">
    {#each level.steps as s, k}
      <li><Doodle strokes={bullet(k)} viewBox="0 0 24 24" boil={false} seed={k + 1} class="bul" /><span>{s}</span></li>
    {/each}
  </ol>

  {#if know.length}
    <h2>参考知识</h2>
    <div class="know">
      {#each know as p}<p>{p}</p>{/each}
    </div>
  {/if}
</div>

<footer class="act" use:portal>
  <div class="act-in">
    {#if done}
      <div class="got">
        <Stamp {level} size={70} />
        <div class="got-t">
          <p class="b">这一关已经盖过章啦</p>
          <p class="sub">{allDone() ? `${levels.length} 个章全部集齐啦！` : '还有没盖章的关，继续闯关吧'}</p>
        </div>
      </div>
      <div class="row">
        <button class="btn" onclick={home}>回到首页</button>
        {#if allDone()}
          <button class="btn orange" onclick={() => go('/cert', { replace: true })}>领取证书</button>
        {:else}
          <button class="btn primary" onclick={cont}>继续闯关</button>
        {/if}
      </div>
    {:else}
      <HoldButton {onstamp} />
    {/if}
  </div>
</footer>

{#if overlay}
  <StampOverlay
    level={overlay.level}
    count={overlay.count}
    total={levels.length}
    finished={overlay.finished}
    onhome={() => { overlay = null; home() }}
    oncontinue={cont}
    oncert={() => { overlay = null; go('/cert', { replace: true }) }}
  />
{/if}

<style>
  .lv { padding-bottom: calc(var(--bottom) + 190px); }
  .bar {
    position: sticky; top: 0; z-index: 5; display: flex; align-items: center; gap: 8px;
    margin: calc(-14px - var(--top)) calc(-1 * var(--gutter-r)) 0 calc(-1 * var(--gutter));
    padding: calc(var(--top) + 10px) var(--gutter-r) 10px var(--gutter);
    background: var(--bg);
  }
  .dots { flex: 1; display: flex; justify-content: flex-end; gap: 2px; }
  .dot { flex: 0 1 38px; min-width: 30px; height: 44px; border: 0; background: none; padding: 0; display: grid; place-items: center; }
  .dot span {
    width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center;
    background: var(--paper); border: 2.5px solid #c9bcae; font-size: 14px; color: var(--mute);
  }
  .dot.on span { background: var(--c); border-color: var(--c); color: #fff; }
  .dot.cur span { outline: 3px solid var(--orange); outline-offset: 2px; color: var(--deep); }
  .dot.on.cur span { color: #fff; }

  .hero { position: relative; height: 172px; display: grid; place-items: center; margin-top: 6px; }
  .hero :global(.hc) { inset: 0; width: 100%; height: 100%; }
  .hero :global(.big-icon) { position: relative; animation: hop 1.6s steps(4, end) infinite; }
  /* 页面正在滑进来时：顶栏先不吸顶、大图标先不跳，转场结束后再恢复（在顶部时看不出区别）。
     吸顶栏和带动画的图标在 iPhone Safari 里各自是独立图层，整页一边平移一边变透明时，
     Safari 得把整页连同这些图层每帧重新合成一遍，所以进关卡会一卡一卡的；首页没有这两样，返回就很顺 */
  :global(.screen.entering) .bar { position: relative; }
  :global(.screen.entering) .hero :global(.big-icon) { animation: none; }

  .no { margin-top: 8px; font-size: 15px; color: var(--mute); display: flex; align-items: center; gap: 8px; }
  .where { color: var(--deep); background: var(--sky-pale); }
  h1 { margin-top: 4px; font-size: clamp(30px, 8.6vw, 38px); line-height: 1.15; color: var(--deep); }

  .say { position: relative; margin-top: 18px; padding: 16px 18px 18px; border-radius: 24px; background: #fff1e6; }
  .say::before { content: ''; position: absolute; left: 34px; top: -12px; border: 12px solid transparent; border-top: 0; border-bottom-color: #fff1e6; }
  .lbl { font-size: 13px; color: #b3622a; }
  .words { margin-top: 2px; font-size: 21px; line-height: 1.6; color: var(--ink); }

  h2 { margin-top: 22px; font-size: 19px; color: var(--ink); }
  .steps { list-style: none; margin: 8px 0 0; padding: 0; display: grid; gap: 10px; }
  .steps li { display: flex; align-items: flex-start; gap: 10px; padding: 12px 14px; border-radius: 18px; background: var(--paper); font-size: 18px; line-height: 1.5; }
  .steps :global(.bul) { width: 22px; height: 22px; flex: none; margin-top: 3px; }

  .know { margin-top: 8px; padding: 14px 16px; border-radius: 18px; background: var(--sand); display: grid; gap: 10px; }
  .know p { font-size: 16px; line-height: 1.65; color: var(--ink); }

  .act {
    position: fixed; left: 0; right: 0; bottom: 0; z-index: 10;
    padding: 14px var(--gutter-r) calc(var(--bottom) + 14px) var(--gutter);
    background: var(--bg);
    border-top: 2px dashed #e2d5c8;
  }
  .act-in { max-width: 520px; margin: 0 auto; }
  .got { display: flex; align-items: center; gap: 12px; padding: 6px 8px 10px; }
  .got-t .b { font-size: 17px; }
  .got-t .sub { font-size: 14px; color: var(--mute); }
  .row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
</style>
