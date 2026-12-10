# 小小乒乓探险家

参观中国乒乓球博物馆用的闯关网页。一个家庭（家长 + 孩子）用一部手机，6 个关卡顺序随意，每关做完按住盖章，集齐 6 个章领取证书，证书可以存进手机相册。

做成了 PWA：家长提前添加到手机桌面、联网打开一次，之后不用网络也能用。

- Svelte 5 + Vite，依赖用 pnpm 管理
- 字体：寒蝉半圆体（ChillRoundM，SIL Open Font License 1.1，见 `fonts-src/OFL-LICENSE.txt`）
- 不上传任何数据，进度只存在手机的浏览器里

## 需要准备

- Node.js 22 或更新版本
- pnpm（`corepack enable` 后会自动用 `package.json` 里指定的版本）

```bash
pnpm install
```

## 改关卡内容

只需要改根目录的 `quest.config.js`，里面每个字段都有中文注释。

- `event`：活动名称、日期、地点
- `levels`：关卡列表，支持 4–8 关（球台按 6 关排得最好看）
- `certificate`：证书上的称号（写成「荣获「…」称号」）和落款

注意：

- 每关的 `id` 是保存进度用的，**活动开始后不要再改 id**，改标题、文字都没关系。
- `icon` 只能用注释里列出的 9 个图标名，`color` 只能用 6 个颜色名。
- `stampText` 是印章上的字，最多 4 个字。

改完运行 `pnpm build`，脚本会先检查配置，有问题会用中文说明是第几关、哪个字段。

## 本地预览

```bash
pnpm dev
```

```bash
pnpm build
```

```bash
pnpm preview
```

`pnpm dev` 是开发模式（Service Worker 不生效）；要测试离线，用 `pnpm build` 再 `pnpm preview`，在手机或浏览器里打开一次后，停掉预览服务再刷新，页面应该照常打开。

`pnpm build` 会依次：检查配置 → 生成字体子集 → 打包 → 打印各文件体积，并检查离线缓存清单。最后两行是首次打开要下载的大小和全部离线缓存的大小。

## 部署到服务器（Caddy）

1. 把 `deploy/Caddyfile.example` 里的域名和目录换成你的，合并进服务器的 Caddyfile，然后：

   ```bash
   caddy validate --config /etc/caddy/Caddyfile
   ```

   ```bash
   caddy reload --config /etc/caddy/Caddyfile
   ```

2. 上传 `dist/` 里的全部内容。先传带哈希的资源，再整体同步，这样上传过程中打开页面也不会缺文件：

   ```bash
   rsync -avz dist/assets/ user@your-server:/srv/pingpong/assets/
   ```

   ```bash
   rsync -avz --delete dist/ user@your-server:/srv/pingpong/
   ```

3. 检查响应头（把域名换成你的）：

   ```bash
   curl -sI https://pingpong.example.com/sw.js | grep -i cache-control
   ```

   ```bash
   curl -sI https://pingpong.example.com/manifest.webmanifest | grep -i content-type
   ```

   应该分别看到 `no-cache` 和 `application/manifest+json`。

要点：

- 必须是 HTTPS，否则不能离线。Caddy 会自动申请证书，前提是域名已解析到服务器、80/443 端口开放；服务器在中国大陆需要域名已备案。
- 也可以放在已有网站的子路径下（如 `/pingpong/`），项目用的是相对路径，不用改构建配置，写法见 Caddyfile 示例末尾。
- 服务器在境外的话，活动前用上海的 4G 网络实际打开一次，确认首次加载速度可以接受。

## 发新版本

改内容 → `pnpm build` → 上传。家长那边：

- 有网时打开，首页顶部会出现「有新内容 · 点这里更新」，点一下就换成新版；不点也行，下次完全关掉 App 再打开会自动换新。
- 进度按关卡 id 保存，发新版不会清掉已经盖的章。
- **周五 20:00 之后尽量不再发版**。如果必须改，要提醒家长有网时再打开一次。

## 真机测试清单

- **iPhone Safari**：添加到主屏幕 → 从图标打开 → 输入名字 → 等首页出现「可离线使用」→ 开飞行模式 → 彻底关掉 App 再打开 → 乱序完成 6 关 → 领取证书 → 保存到相册 → 选「存储图像」→ 去「照片」里确认。
- **安卓 Chrome**，再加一台国产手机自带浏览器：同样流程，确认相册（Download 相册）里能看到证书。
- **微信里打开链接**：应该出现「点右上角 ··· → 在浏览器中打开」的引导。
- **低端安卓机**：看盖章动画、涂鸦抖动和飘落是否流畅。

## 常见问题

- **iPhone 上进度不见了**：iOS 的桌面 App 和 Safari 是分开存储的。一定要一直从桌面图标打开。
- **一直不出现「可离线使用」**：保持联网，等十几秒再回首页看看；还不行就检查是不是 HTTPS、`sw.js` 能不能访问。
- **想从头再测一遍**：设置 → 重新开始（只清印章，保留名字）。
- **名字里的字显示成了别的字体**：名字字体包含字体里全部约 2 万个常用汉字（约 2MB，提前缓存好）。字体本身没有的极少数生僻字，会用系统字体显示，不影响使用。

## 目录

```
quest.config.js          关卡内容（唯一需要改的文件）
index.html               页面入口、iOS 相关 meta、启动画面
vite.config.js           构建和 PWA 配置
pwa-assets.config.js     从 public/favicon.svg 生成各种尺寸的图标
src/
  App.svelte             路由、页面切换、微信引导
  screens/               首次进入、首页、关卡、证书、设置、安装说明、微信引导
  components/            球台、印章、按住盖章按钮、涂鸦、图标、返回键……
  fx/                    盖章遮罩、蜡笔涂鸦粒子
  art/                   手绘图形、图标、印章、涂鸦的路径生成
  lib/                   路由、进度存储、浏览器识别、PWA、证书图片生成
scripts/                 配置检查、字体子集、体积报告
fonts-src/               原始字体文件和许可证（不发布）
deploy/Caddyfile.example 服务器配置示例
LICENSE                  MIT 许可证
docs/家长通知.md          发到班级群的通知
```

## 许可证

代码使用 [MIT 许可证](LICENSE)。字体文件（`fonts-src/` 里的原始字体和 `src/assets/fonts/` 里生成的子集）不在其内，按 SIL Open Font License 1.1 授权，见 `fonts-src/OFL-LICENSE.txt`。
