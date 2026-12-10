<script>
  import BackButton from '../components/BackButton.svelte'
  import InstallSteps from '../components/InstallSteps.svelte'
  import { back } from '../lib/router.svelte.js'
  import { prog } from '../lib/progress.svelte.js'
</script>

<div class="page ins">
  <nav class="bar"><BackButton onclick={() => back(prog.name ? '/' : '/welcome')} /></nav>
  <h1>添加到手机桌面</h1>
  <p class="lead">添加后从桌面图标打开一次，显示「已可离线使用」表示添加成功。</p>

  <InstallSteps />
</div>

<style>
  .ins { display: grid; gap: 14px; }
  h1 { font-size: 30px; color: var(--deep); }
  .lead { font-size: 16px; }
</style>
