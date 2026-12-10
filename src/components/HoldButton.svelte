<script>
  // 「按住盖章」：按住约 0.6 秒，一圈蜡笔线沿按钮外沿画满就盖章；中途松手则退回。
  import { C } from '../art/palette.js'
  import { reduceMotion } from '../lib/motion.js'

  let { onstamp } = $props()
  const label = '按住盖章'
  const hold = 650 // 按住多久算盖章（毫秒）

  // 先按屏幕宽度估一个按钮宽度（底栏左右各留 18px、最宽 520），挂上去后量到的通常一样，不用转场中途再重画一次
  let w = $state(Math.min(520, innerWidth - 36))
  const H = 68
  let path = $state()
  let pressing = $state(false)
  let anim = null
  let len = 0

  // 沿按钮外沿的一圈平滑胶囊形：从左侧中点出发顺时针一整圈，没有抖动和断口
  const ringD = $derived.by(() => {
    const x0 = -6, y0 = -6, x1 = w + 6, y1 = H + 6, r = (y1 - y0) / 2, cy = H / 2
    return `M ${x0} ${cy} A ${r} ${r} 0 0 1 ${x0 + r} ${y0} L ${x1 - r} ${y0} A ${r} ${r} 0 0 1 ${x1 - r} ${y1} L ${x0 + r} ${y1} A ${r} ${r} 0 0 1 ${x0} ${cy}`
  })

  function start(e) {
    if (pressing) return
    if (e?.pointerId !== undefined) try { e.currentTarget.setPointerCapture(e.pointerId) } catch {}
    pressing = true
    if (reduceMotion()) { setTimeout(() => pressing && finish(), 250); return }
    len = Math.ceil(path.getTotalLength()) + 4
    path.style.strokeDasharray = `${len} ${len}`
    const from = anim ? Number(getComputedStyle(path).strokeDashoffset.replace('px', '')) || len : len
    anim?.cancel()
    anim = path.animate([{ strokeDashoffset: from }, { strokeDashoffset: 0 }], {
      duration: hold * (from / len),
      easing: 'linear',
      fill: 'forwards',
    })
    anim.onfinish = () => pressing && finish()
  }

  function stop() {
    if (!pressing) return
    pressing = false
    if (!anim) return
    const cur = Number(getComputedStyle(path).strokeDashoffset.replace('px', '')) || 0
    anim.cancel()
    anim = path.animate([{ strokeDashoffset: cur }, { strokeDashoffset: len }], { duration: 180, easing: 'ease-out', fill: 'forwards' })
  }

  function finish() {
    pressing = false
    anim?.cancel()
    anim = null
    onstamp?.()
  }

  const key = (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    if (e.type === 'keydown' && !e.repeat) start()
    if (e.type === 'keyup') stop()
  }
</script>

<div class="hold-wrap">
  <button
    class="hold"
    class:pressing
    bind:clientWidth={w}
    onpointerdown={start}
    onpointerup={stop}
    onpointercancel={stop}
    onlostpointercapture={stop}
    onkeydown={key}
    onkeyup={key}
    oncontextmenu={(e) => e.preventDefault()}
    aria-label="{label}（按住不放）"
  >
    <svg class="ring" viewBox="-14 -14 {w + 28} {H + 28}" style="width:{w + 28}px; height:{H + 28}px" aria-hidden="true">
      <path bind:this={path} d={ringD} fill="none" stroke={C.orange} stroke-width="5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="4000 4000" stroke-dashoffset="4000" />
    </svg>
    <svg class="mini" viewBox="0 0 40 40" aria-hidden="true">
      <path d="M13 6h14l-2 12h-10z" fill="#fff" opacity=".95" />
      <path d="M7 20h26v7H7z" fill="#fff" />
      <path d="M8 33h24" stroke="#fff" stroke-width="3.5" stroke-linecap="round" />
    </svg>
    <span>{label}</span>
  </button>
</div>

<style>
  .hold-wrap { display: grid; gap: 6px; justify-items: center; }
  .hold {
    position: relative; width: 100%; height: 68px; border: 0; border-radius: 999px;
    background: var(--green); color: #fff; font-size: 22px; letter-spacing: .12em;
    display: flex; align-items: center; justify-content: center; gap: 10px;
    box-shadow: 0 4px 0 #0b8420; -webkit-touch-callout: none; touch-action: none;
  }
  .hold.pressing { transform: translateY(3px) scale(.98); box-shadow: 0 1px 0 #0b8420; }
  .ring { position: absolute; left: -14px; top: -14px; pointer-events: none; overflow: visible; }
  .mini { width: 30px; height: 30px; }
</style>
