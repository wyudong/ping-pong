// 识别打开环境：微信、iOS、Android、各家浏览器、是否已经从桌面图标打开。
const ua = typeof navigator !== 'undefined' ? navigator.userAgent : ''
const ios = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
const android = /Android/i.test(ua)
const vendor = /HuaweiBrowser|HONOR/i.test(ua)
  ? '华为浏览器'
  : /MiuiBrowser|XiaoMi/i.test(ua)
    ? '小米浏览器'
    : /HeyTapBrowser|OppoBrowser/i.test(ua)
      ? 'OPPO 浏览器'
      : /VivoBrowser/i.test(ua)
        ? 'vivo 浏览器'
        : /QQBrowser|MQQBrowser/i.test(ua)
          ? 'QQ 浏览器'
          : /UCBrowser/i.test(ua)
            ? 'UC 浏览器'
            : /Quark/i.test(ua)
              ? '夸克'
              : ''

export const env = {
  wechat: /MicroMessenger/i.test(ua),
  ios,
  android,
  vendor,
  iosSafari: ios && /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|MQQBrowser|Quark|UCBrowser|baiduboxapp/i.test(ua),
}

export const isStandalone = () =>
  (typeof matchMedia === 'function' && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true
