<script>
  import BackButton from '../components/BackButton.svelte'
  import { go, home } from '../lib/router.svelte.js'
  import { pwa } from '../lib/pwa.svelte.js'
  import { prog, setName, resetProgress, doneCount, levels } from '../lib/progress.svelte.js'

  let name = $state(prog.name)
  let saved = $state(false)
  let confirming = $state(false)
  let cleared = $state(false)

  function saveName(e) {
    e.preventDefault()
    if (!name.trim()) return
    setName(name)
    saved = true
    setTimeout(() => (saved = false), 1800)
  }

  function doReset() {
    resetProgress()
    confirming = false
    cleared = true
  }
</script>

<div class="page set">
  <nav class="bar"><BackButton onclick={home} /></nav>
  <h1>设置</h1>

  <form class="card" onsubmit={saveName}>
    <label for="nm">孩子的名字</label>
    <div class="row">
      <input id="nm" bind:value={name} maxlength="10" autocomplete="off" />
      <button class="btn primary" type="submit" disabled={!name.trim()}>保存</button>
    </div>
    {#if saved}<p class="ok" role="status">已保存，证书上会用新名字。</p>{/if}
  </form>

  <section class="card">
    <p class="b">离线状态</p>
    <p>{pwa.offline ? '已可离线使用' : '还没下载好离线内容，请联网后从桌面图标打开一次。'}</p>
    <button class="btn wide" onclick={() => go('/install')}>详细方法</button>
  </section>

  <section class="card">
    <p class="b">重新开始</p>
    <p>已集 {doneCount()} / {levels.length} 个章。重新开始会清空所有印章。</p>
    {#if cleared}
      <p class="ok" role="status">已清空，可以重新闯关了。</p>
    {:else if confirming}
      <div class="confirm" role="alertdialog" aria-label="确认重新开始">
        <p class="b">确定要清空全部印章吗？清空后不能恢复。</p>
        <div class="row2">
          <button class="btn" onclick={() => (confirming = false)}>不清空</button>
          <button class="btn danger" onclick={doReset}>确定清空</button>
        </div>
      </div>
    {:else}
      <button class="btn wide" onclick={() => (confirming = true)}>重新开始</button>
    {/if}
  </section>
</div>

<style>
  .set { display: grid; gap: 14px; }
  h1 { font-size: 32px; color: var(--deep); }
  .card { display: grid; gap: 8px; padding: 16px 18px; border-radius: 22px; background: var(--paper); }
  label, .b { font-size: 17px; }
  .row { display: flex; gap: 10px; }
  input { flex: 1; min-height: 52px; padding: 0 14px; border-radius: 14px; border: 2.5px solid #d9cbbd; background: #fff; font-size: 19px; outline: none; }
  input:focus { border-color: var(--sky); }
  .ok { color: #0b8420; font-size: 15px; }
  .confirm { display: grid; gap: 10px; padding: 12px; border-radius: 16px; background: #fff1e6; }
  .row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .danger { background: var(--pink); color: #fff; box-shadow: 0 3px 0 #d9554a; }
</style>
