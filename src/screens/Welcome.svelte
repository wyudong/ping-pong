<script>
  import Icon from '../components/Icon.svelte'
  import Cloud from '../components/Cloud.svelte'
  import Doodle from '../components/Doodle.svelte'
  import InstallSteps from '../components/InstallSteps.svelte'
  import { decor } from '../art/doodles.js'
  import { C } from '../art/palette.js'
  import { go } from '../lib/router.svelte.js'
  import { isStandalone } from '../lib/env.js'
  import { event, prog, setName } from '../lib/progress.svelte.js'

  let name = $state(prog.name)
  const ok = $derived(name.trim().length > 0)

  function submit(e) {
    e.preventDefault()
    if (!ok) return
    setName(name)
    go('/', { replace: true })
  }
</script>

<div class="page wel">
  <Cloud color="#fff" seed={8} class="w1" />
  <Cloud color="#cde9a8" seed={4} class="w2" /> <!-- 左边一块浅绿草地 -->
  <Doodle strokes={decor.sun()} viewBox="0 0 60 60" draw dur={900} seed={2} class="sun" />
  <Doodle strokes={decor.flower(C.pink)} viewBox="0 0 60 60" seed={3} class="f" />
  <Doodle strokes={decor.ladybug()} viewBox="0 0 60 60" seed={4} boil={false} class="lb" />

  <section class="head">
    <div class="balls"><Icon name="rackets" size={96} /></div>
    <h1>{event.title}</h1>
    <p class="sub">{event.subtitle} · {event.place}</p>
  </section>

  <form class="form" onsubmit={submit}>
    <label for="kid-name">孩子的名字</label>
    <input id="kid-name" bind:value={name} maxlength="10" autocomplete="off" enterkeyhint="go" />
    <button class="btn primary wide big" type="submit" disabled={!ok}>开始闯关</button>
    <p class="note">名字会显示在最后的证书上</p>
  </form>

  {#if !isStandalone()}
    <section class="inst">
      <h2><span class="pill tip">小贴士</span>添加到手机桌面</h2>
      <p class="sub">将本网页安装到桌面，方便活动时打开，现场没有网络也能使用。</p>
      <InstallSteps compact />
      <button class="link" onclick={() => go('/install')}>查看详细方法</button>
    </section>
  {/if}
</div>

<style>
  .wel { overflow: hidden; display: grid; gap: 22px; padding-top: calc(var(--top) + 30px); }
  .wel :global(.w1) { width: 220px; height: 120px; right: -70px; top: calc(var(--top) + 10px); }
  .wel :global(.w2) { width: 180px; height: 100px; left: -80px; top: calc(var(--top) + 190px); animation-duration: 9s; }
  .wel :global(.sun) { position: absolute; width: 62px; left: 12px; top: calc(var(--top) + 12px); }
  .wel :global(.f) { position: absolute; width: 40px; right: 28px; top: calc(var(--top) + 200px); }
  .wel :global(.lb) { position: absolute; width: 34px; left: 30px; top: calc(var(--top) + 250px); transform: rotate(-20deg); }
  .head { position: relative; display: grid; justify-items: center; text-align: center; gap: 6px; }
  .balls { animation: hop 1.4s steps(4, end) infinite; }
  h1 { font-size: clamp(34px, 10vw, 44px); color: var(--deep); letter-spacing: .03em; }
  .sub { font-size: 15px; color: var(--mute); }
  .form { position: relative; display: grid; gap: 12px; padding: 20px; border-radius: 26px; background: var(--paper); }
  label { font-size: 20px; }
  input {
    min-height: 56px; padding: 0 18px; border-radius: 16px; border: 2.5px solid #d9cbbd; background: #fff;
    font-size: 22px; outline: none;
  }
  input:focus { border-color: var(--sky); }
  .big { min-height: 60px; font-size: 21px; }
  .note { font-size: 13px; color: var(--mute); }
  .inst { position: relative; display: grid; gap: 10px; }
  h2 { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; font-size: 19px; color: var(--ink); }
  .tip { background: var(--orange); color: #fff; font-size: 13px; font-weight: bold; }
  .link { justify-self: start; min-height: 44px; border: 0; background: none; color: var(--deep); font-size: 15px; text-decoration: underline; padding: 0; }
</style>
