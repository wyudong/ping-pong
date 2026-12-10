// 通用动画动作：画出来、只在可见时抖线、把节点挂到 body、页面转场。
export const reduceMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

// 「画出来」：线条沿笔画方向出现，按定格节奏（steps）推进
export function drawOn(node, opts) {
  let anim
  function run(o) {
    anim?.cancel()
    if (!o || reduceMotion() || typeof node.getTotalLength !== 'function') return
    const len = Math.ceil(node.getTotalLength()) + 2
    node.style.strokeDasharray = `${len} ${len}`
    anim = node.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], {
      duration: o.dur ?? 700,
      delay: o.delay ?? 0,
      easing: `steps(${o.steps ?? 12}, end)`,
      fill: 'both',
    })
    anim.onfinish = () => { node.style.strokeDasharray = '' ; anim?.cancel() }
  }
  run(opts)
  return { update: run, destroy: () => anim?.cancel() }
}

// 屏幕外的抖线暂停，省电
let io
const watched = new WeakMap()
export function inview(node) {
  if (typeof IntersectionObserver !== 'function') return
  io ??= new IntersectionObserver((entries) => {
    for (const e of entries) e.target.classList.toggle('paused', !e.isIntersecting)
  })
  io.observe(node)
  watched.set(node, true)
  return { destroy: () => io.unobserve(node) }
}

// 把节点移到 body 下（底部固定栏、全屏遮罩），不受页面转场的 transform 影响
export function portal(node) {
  document.body.appendChild(node)
  return { destroy: () => node.remove() }
}

// 页面转场：像一张纸片从侧边滑进来，带一点倾斜再摆正
export function paper(node, { dir = 1 } = {}) {
  if (reduceMotion()) return { duration: 120, css: (t) => `opacity:${t}` }
  return {
    duration: 300,
    easing: (t) => 1 - (1 - t) ** 3,
    css: (t, u) => `transform: translateX(${u * dir * 44}px) rotate(${u * dir * 1.6}deg); opacity:${0.35 + 0.65 * t}`,
  }
}
