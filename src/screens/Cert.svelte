<script>
  import { onMount } from 'svelte'
  import BackButton from '../components/BackButton.svelte'
  import Stamp from '../components/Stamp.svelte'
  import Doodle from '../components/Doodle.svelte'
  import Icon from '../components/Icon.svelte'
  import Particles from '../fx/Particles.svelte'
  import { C } from '../art/palette.js'
  import { frame, decor } from '../art/doodles.js'
  import { home } from '../lib/router.svelte.js'
  import { portal } from '../lib/motion.js'
  import { env } from '../lib/env.js'
  import { renderCertificate } from '../lib/certImage.js'
  import { levels, event, certificate, displayName, fmtDate } from '../lib/progress.svelte.js'

  const name = displayName()
  const dateText = fmtDate(event.date)
  let pw = $state(340), ph = $state(520)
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
    if (!file) { hint = busy ? '证书图片还在准备，请稍等一秒再点。' : hint; return }
    // 文件已提前生成好：在点击的同一时刻同步发起分享，iOS 才不会拦截
    let canShare = false
    try { canShare = !!navigator.canShare?.({ files: [file] }) } catch {}
    if (canShare && !env.wechat) {
      navigator
        .share({ files: [file] })
        .then(() => {
          hint = env.ios ? '如果刚才点了「存储图像」，去「照片」里看看吧。' : '如果刚才选了保存，去相册里看看吧。'
        })
        .catch((e) => {
          if (e?.name === 'AbortError') hint = env.ios ? '没保存也没关系，再点一次，选「存储图像」就行。' : ''
          else { showImg = true }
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
    <h1>{certificate.title}</h1>
    <p class="kind">探 险 家 证 书</p>

    <p class="who">
      <span class="nm">{name}</span>
    </p>
    <p class="line">{certificate.line}</p>

    <div class="stamps" style="--cols:{levels.length <= 4 ? 2 : levels.length <= 6 ? 3 : 4}">
      {#each levels as l (l.id)}<Stamp level={l} size={92} />{/each}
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
    position: relative; padding: 34px 22px 26px; border-radius: 8px; background: var(--paper);
    text-align: center; display: grid; justify-items: center;
  }
  .paper :global(.frame) { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
  .paper :global(.cs1) { position: absolute; width: 40px; left: 22px; top: 22px; }
  .paper :global(.cs2) { position: absolute; width: 42px; right: 22px; top: 20px; }
  .place { font-size: 14px; color: var(--mute); }
  h1 { margin-top: 6px; font-size: clamp(28px, 8vw, 36px); color: #a8231c; letter-spacing: .04em; }
  .kind { font-size: 16px; color: var(--orange); }
  .who { margin-top: 22px; display: flex; align-items: baseline; justify-content: center; gap: 8px; flex-wrap: wrap; }
  .nm { font-family: 'ChillName', var(--font); font-size: clamp(40px, 13vw, 58px); line-height: 1.1; color: var(--ink); }
  .line { margin-top: 10px; font-size: 17px; }
  .stamps { margin-top: 18px; display: grid; grid-template-columns: repeat(var(--cols), minmax(0, 1fr)); gap: 18px 8px; justify-items: center; width: 100%; }
  .stamps :global(.stamp) { width: 100%; max-width: 96px; height: auto; }
  .sign { margin-top: 28px; width: 100%; display: flex; justify-content: space-between; font-size: 14px; color: var(--mute); padding: 0 6px; }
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
