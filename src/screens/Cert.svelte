<script>
  import { onMount } from 'svelte'
  import BackButton from '../components/BackButton.svelte'
  import Stamp from '../components/Stamp.svelte'
  import Doodle from '../components/Doodle.svelte'
  import Icon from '../components/Icon.svelte'
  import Particles from '../fx/Particles.svelte'
  import { C } from '../art/palette.js'
  import { frame, decor } from '../art/doodles.js'
  import { ribbon } from '../art/cert.js'
  import { home } from '../lib/router.svelte.js'
  import { portal } from '../lib/motion.js'
  import { env } from '../lib/env.js'
  import { renderCertificate } from '../lib/certImage.js'
  import { levels, event, certificate, displayName, fmtDate } from '../lib/progress.svelte.js'

  const name = displayName()
  const dateText = fmtDate(event.date)
  let pw = $state(340), ph = $state(520)
  let rw = $state(240)
  // 名字按字数定字号：4 个字以内用最大号，更长的名字（或英文名）自动缩小，保证一行放得下
  const nameLen = [...name].reduce((n, c) => n + (c.codePointAt(0) > 0x2e80 ? 1 : 0.6), 0)
  const nameSize = $derived(Math.round(Math.max(28, Math.min(58, (pw - 64) / Math.max(2, nameLen)))))
  let file = null
  let url = $state('')
  let hint = $state('')
  let busy = $state(true)
  let showImg = $state(false)

  onMount(() => {
    let alive = true
    renderCertificate({ name, levels, event, certificate, dateText })
      .then((blob) => {
        if (!alive) return
        file = new File([blob], `${name}-乒乓探险家证书.png`, { type: 'image/png' })
        url = URL.createObjectURL(blob)
        busy = false
      })
      .catch(() => { busy = false; hint = '证书图片没有生成成功，可以直接截屏保存这一页。' })
    return () => { alive = false; if (url) URL.revokeObjectURL(url) }
  })

  function save() {
    if (!file) { hint = busy ? '证书图片还在准备，请稍等几秒再点。' : hint; return }
    // 文件已提前生成好：在点击的同一时刻同步发起分享，iOS 才不会拦截
    let canShare = false
    try { canShare = !!navigator.canShare?.({ files: [file] }) } catch {}
    if (canShare && !env.wechat) {
      navigator
        .share({ files: [file] })
        .catch((e) => {
          // 用户自己关掉分享面板（AbortError）就什么都不做；其他错误改为显示大图让用户长按保存
          if (e?.name !== 'AbortError') showImg = true
        })
      return
    }
    if (env.android) {
      const a = document.createElement('a')
      a.href = url
      a.download = file.name
      document.body.append(a)
      a.click()
      a.remove()
      hint = '正在保存到手机的「下载」文件夹，相册的 Download 里能看到。如果没有反应，请长按证书图片保存。'
      showImg = true
      return
    }
    showImg = true
  }

</script>

<Particles ambient z={0} />

<div class="page cert">
  <nav class="bar"><BackButton onclick={home} label="回到首页" /></nav>

  <article class="paper" bind:clientWidth={pw} bind:clientHeight={ph}>
    <Doodle
      strokes={[
        { pts: frame(pw, ph, 8, 26), closed: true, color: C.wine, w: 3.4 },
        { pts: frame(pw, ph, 13, 30), closed: true, color: C.wine, w: 1.6 },
      ]}
      viewBox="0 0 {pw} {ph}"
      draw
      dur={1100}
      seed={21}
      wobble={0.9}
      class="frame"
    />
    <Doodle strokes={decor.star(C.yellow)} viewBox="0 0 60 60" draw delay={900} dur={400} seed={22} class="cs1" />
    <Doodle strokes={decor.medal(C.orange)} viewBox="0 0 60 60" draw delay={1100} dur={400} seed={23} class="cs2" />

    <p class="place">{event.place}</p>
    <div class="ribbon" bind:clientWidth={rw}>
      <Doodle strokes={ribbon(rw, 58)} viewBox="0 0 {rw} 58" seed={24} wobble={0.6} class="rb" />
      <h1>探险家证书</h1>
    </div>

    <p class="nm" style="font-size:{nameSize}px">{name}</p>
    <p class="title">荣获「{certificate.title}」称号</p>

    <div class="stamps" style="--cols:{levels.length <= 4 ? 2 : levels.length <= 6 ? 3 : 4}">
      {#each levels as l (l.id)}<Stamp level={l} size={84} />{/each}
    </div>

    <div class="sign">
      <span>{dateText}</span>
      <span>{certificate.signer}</span>
    </div>
  </article>

  <div class="actions">
    <button class="btn primary wide big" onclick={save} disabled={busy}>
      <Icon name="star" size={28} />{busy ? '正在准备证书图片…' : '保存到相册'}
    </button>
    {#if hint}<p class="hint" role="status">{hint}</p>{/if}
  </div>
</div>

{#if showImg && url}
  <div class="img-ov" use:portal role="dialog" aria-modal="true" aria-label="证书图片">
    <p class="tip">长按图片以保存图片</p>
    <img src={url} alt="{name}的乒乓探险家证书" />
    <button class="btn wide" onclick={() => (showImg = false)}>关闭</button>
  </div>
{/if}

<style>
  .cert { position: relative; z-index: 1; }
  .bar { margin-bottom: 12px; }
  .paper {
    position: relative; padding: 32px 22px 26px; border-radius: 8px; background: var(--paper);
    text-align: center; display: grid; justify-items: center;
  }
  .paper :global(.frame) { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
  .paper :global(.cs1) { position: absolute; width: 40px; left: 22px; top: 22px; }
  .paper :global(.cs2) { position: absolute; width: 42px; right: 22px; top: 20px; }
  .place { font-size: 14px; color: var(--mute); letter-spacing: .12em; }
  /* 标题飘带：横幅高 44，尾巴向下错开 14；左右内边距 = 尾巴 35 + 留白 */
  .ribbon { position: relative; margin-top: 8px; height: 58px; padding: 0 min(54px, 13vw); animation: unfurl .5s steps(5, end) .15s both; }
  .ribbon :global(.rb) { position: absolute; inset: 0; width: 100%; height: 100%; }
  h1 { position: relative; line-height: 44px; font-size: min(24px, 6.2vw); color: var(--paper); letter-spacing: .24em; text-indent: .24em; white-space: nowrap; }
  .nm { margin-top: 18px; font-family: 'ChillName', var(--font); line-height: 1.15; color: var(--ink); white-space: nowrap; }
  .title { margin-top: 12px; font-size: min(20px, 5.4vw); color: #a8231c; text-wrap: balance; }
  .stamps { margin-top: 30px; display: grid; grid-template-columns: repeat(var(--cols), minmax(0, 1fr)); gap: 12px 8px; justify-items: center; width: 100%; }
  .stamps :global(.stamp) { width: 100%; max-width: 88px; height: auto; }
  .sign { margin-top: 58px; width: 100%; display: flex; justify-content: space-between; font-size: 14px; color: var(--mute); padding: 0 6px; }
  @keyframes unfurl { from { transform: scaleX(.15); opacity: 0; } }
  .actions { margin-top: 18px; display: grid; gap: 10px; }
  .big { min-height: 64px; font-size: 21px; }
  .hint { font-size: 15px; color: var(--ink); text-align: center; }
  .img-ov {
    position: fixed; inset: 0; z-index: 60; background: rgba(60, 50, 40, .88);
    display: grid; align-content: center; justify-items: center; gap: 14px;
    padding: calc(var(--top) + 16px) var(--gutter-r) calc(var(--bottom) + 16px) var(--gutter);
  }
  .img-ov img { max-height: 70vh; width: auto; border-radius: 6px; -webkit-touch-callout: default; }
  .img-ov .tip { color: #fff; font-size: 16px; text-align: center; }
  .img-ov .btn { max-width: 320px; }
</style>
