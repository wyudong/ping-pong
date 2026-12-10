<script>
  // 添加到桌面的说明。
  // compact（首次进入页）：只显示当前手机的步骤，不是手机时不显示。
  // 完整版（详细说明页）：iPhone 和安卓的方法都写全，当前手机的排在前面。
  import { env, isStandalone } from '../lib/env.js'
  import { pwa, promptInstall } from '../lib/pwa.svelte.js'
  let { compact = false } = $props()
  const standalone = isStandalone()
</script>

{#snippet ios()}
  <div class="box">
    <p class="b">iPhone 添加到桌面</p>
    {#if compact && !env.iosSafari}<p class="warn">请先复制链接，用 iPhone 自带的 Safari 浏览器打开，再按下面的步骤。</p>{/if}
    <ol>
      {#if !compact}<li>用 iPhone 自带的 Safari 浏览器打开链接（微信里不能添加）</li>{/if}
      <li>点击浏览器设置中的「共享」按钮，再点击「添加到主屏幕」</li>
      <li>点击右上角「添加」（如果有「作为网页 App 打开」的开关，保持打开）</li>
      <li>回到手机桌面，点击「乒乓探险家」图标打开</li>
      {#if !compact}<li>输入名字，等待首页出现「已可离线使用」就完成了</li>{/if}
    </ol>
  </div>
{/snippet}

{#snippet android()}
  <div class="box">
    <p class="b">安卓手机添加到桌面</p>
    {#if pwa.canInstall}
      <button class="btn primary wide" onclick={promptInstall}>一键添加到桌面</button>
      <p class="small">弹出提示后点击「安装」或「添加」。{compact ? '' : '没有弹出的话，按下面的步骤手动添加。'}</p>
    {/if}
    {#if !compact || !pwa.canInstall}
      <ol>
        {#if !compact}<li>用手机自带的浏览器打开链接（微信里不能添加）</li>{/if}
        <li>在浏览器的设置中选「添加到主屏幕」「添加到桌面」或「安装应用」{compact ? (env.vendor ? `（${env.vendor}里也可能叫「添加快捷方式」）` : '') : '（华为、小米、OPPO、vivo 自带的浏览器里也可能叫「添加快捷方式」）'}</li>
        {#if !compact}<li>弹出确认后，点击「添加」或「安装」</li>{/if}
        <li>回到手机桌面，点击「乒乓探险家」图标打开</li>
        {#if !compact}<li>输入名字，等待首页出现「已可离线使用」就完成了</li>{/if}
      </ol>
    {/if}
  </div>
{/snippet}

{#if standalone}
  <div class="box ok">
    <p class="b">已经是从桌面图标打开的</p>
    <p>{pwa.offline ? '已可离线使用，没有网络也能使用。' : '正在准备离线内容，请保持联网，稍等片刻。'}</p>
  </div>
{/if}

{#if compact}
  {#if !standalone}
    {#if env.ios}{@render ios()}{:else if env.android}{@render android()}{/if}
  {/if}
{:else if env.android}
  {@render android()}
  {@render ios()}
{:else}
  {@render ios()}
  {@render android()}
{/if}

<style>
  .box { padding: 16px 18px; border-radius: 20px; background: var(--paper); display: grid; gap: 8px; text-align: left; }
  .box.ok { background: #eaf7e6; }
  .b { font-size: 17px; color: var(--deep); }
  ol { margin: 0; padding-left: 1.3em; display: grid; gap: 6px; font-size: 16px; }
  .warn { color: #b3622a; font-size: 15px; }
  .small { font-size: 14px; color: var(--mute); }
</style>
