# 虚有年

一个纯静态的个人博客，基于 [Astro](https://astro.build)，部署在 GitHub Pages。

> 📖 **第一次用？请看保姆级教程：[使用指南.md](使用指南.md)** —— 从装环境到发文章、换电脑、故障排查，每一步都有截图级的文字说明。

- 首页文章列表（每页 10 篇，自动分页）
- 文章页：目录、上一篇/下一篇、相关文章、代码高亮
- 归档（时间线）、标签、友链、搜索、番剧
- 深色 / 浅色 / 跟随系统
- 标题和导航使用**霞鹜文楷**，正文使用系统字体；字体已本地化，不依赖任何 CDN
- 全部静态文件，构建不需要联网

---

## 一、目录结构

```
.
├── .github/workflows/deploy.yml   # GitHub Actions 自动部署
├── public/                        # 静态资源，原样复制到 dist/
│   ├── covers/                    # 文章封面 + 番剧封面
│   ├── images/avatar.png          # 头像
│   ├── fonts/wenkai/              # 本地字体（wenkai-site.woff2 + wenkai.css）
│   ├── favicon.ico                # 网站图标（另有多尺寸 png、manifest）
│   └── site.webmanifest
├── scripts/
│   └── build-font.py              # 字体子集生成脚本
├── src/
│   ├── components/                # PostCard、Sidebar
│   ├── content/posts/             # 文章（Markdown）
│   ├── data/bangumi.ts            # 番剧数据
│   ├── layouts/Base.astro         # 页面骨架（顶栏/侧栏/页脚）
│   ├── pages/                     # 路由
│   ├── styles/                    # 样式（含从参考站还原的 UnoCSS）
│   ├── site.config.ts             # 站点信息（标题/作者/导航/友链）
│   └── content.config.ts          # 文章 front-matter 校验
├── astro.config.mjs
├── package.json
└── pnpm-lock.yaml
```

---

## 二、本地开发

### 1. 安装环境

- **Node.js** 18 以上（推荐 20 LTS）：<https://nodejs.org/>
- **pnpm**：装完 Node 后执行

```bash
npm i -g pnpm
```

### 2. 装依赖并启动

```bash
pnpm install     # 第一次需要，之后一般不用重跑
pnpm dev         # 开发模式，改文件浏览器自动刷新
```

打开 <http://localhost:4321>。

> 构建脚本（esbuild / sharp）需要在 `pnpm-workspace.yaml` 里放行，仓库里已经配好了。如果换到 pnpm 10 以下版本，可能出现 `ERR_PNPM_IGNORED_BUILDS`，升级 pnpm 即可。

### 3. 构建与预览

```bash
pnpm build       # 产物输出到 dist/
pnpm preview     # 本地预览构建结果
```

`dist/` 里的文件就是整个网站，扔到任何静态托管（GitHub Pages、Cloudflare Pages、Vercel、对象存储）都能跑。

---

## 三、写作：新增一篇文章

在 `src/content/posts/` 新建一个 `.md` 文件，**文件名就是网址**：`hello.md` → `/post/hello/`。

```markdown
---
title: 文章标题
date: 2026-12-13 21:10:00
summary: 显示在首页卡片上的摘要，一两句话。
tags: [Markdown, 写作]
cover: /covers/xxx.jpg
draft: false
---

正文用 Markdown 写。

## 小标题

……
```

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `title` | ✅ | 文章标题 |
| `date` | ✅ | 日期时间，决定排序 |
| `summary` | 建议填 | 首页卡片摘要 |
| `tags` | 可选 | 数组，会生成标签页 |
| `cover` | 可选 | 封面图路径，放 `public/covers/` 下；**不填就不显示封面** |
| `draft` | 可选 | `true` 时文章不会出现在任何列表 |

封面图建议宽度 1200px 左右、5:2 比例（示例 718×288）。

---

## 四、修改站点信息

编辑 `src/site.config.ts`：

```ts
export const SITE = {
  title: '虚有年',                       // 站点名（顶栏、侧栏、页脚）
  author: '夜之眷属',                     // 作者名
  bio: '胡思乱想',                        // 侧栏简介
  avatar: '/images/avatar.png',          // 头像
  description: '……',                     // SEO 描述
  nav: [                                 // 顶部导航
    { name: '首页', url: '/' },
    { name: '归档', url: '/archives/' },
    { name: '标签', url: '/tags/' },
    { name: '番剧', url: '/bangumi/' },
    { name: '友链', url: '/friends/' },
  ],
  social: [],                            // 社交链接，留空不显示
  friends: [                             // 友链
    { name: '示例', url: 'https://example.com', desc: '一句话', avatar: '' },
  ],
};
```

> 导航项的 `url` 和实际页面路径要对应；当前板块会自动高亮。

---

## 五、番剧板块

数据在 `src/data/bangumi.ts`：

```ts
{
  title: '学园孤岛',
  cover: '/covers/bangumi-106693.jpg',
  status: 'done',                 // done = 看过，wish = 想看
  type: '动画',
  episodes: 12,
  followers: '4万',
  score: 7.5,
  myScore: 7,
  desc: '简介……',
  url: 'https://bgm.tv/subject/106693',   // 点击整张卡片跳转这里
}
```

- 页面右上角的「看过 / 想看」分段按钮会自动统计数量并过滤
- 封面建议 400px 宽、2:3 竖版；可以从 `https://api.bgm.tv/v0/subjects/<ID>` 的 `images.large` 拿

---

## 六、字体（重点）

### 现在的做法

为了让中文标题有辨识度，标题/导航用 **霞鹜文楷**，正文用系统字体。

字体**完全本地化**，分两个子集：

```
public/fonts/wenkai/
├── wenkai.css            # 两个 @font-face，各自带 unicode-range
├── wenkai-ui.woff2       # 131 KB，本站用到的 638 个字符，页面 preload
└── wenkai-full.woff2     # 863 KB，GB2312 一级 3755 个常用字，按需加载
```

- 页面正常显示时只用 **wenkai-ui**（131 KB，preload，首帧前就绪，不闪）
- 新文章出现 UI 子集里没有的常用字时，浏览器才去取 **wenkai-full**（只取一次，之后走缓存）
- CSS 里 `font-display: block`，所以不会出现"先系统字体再换字"的闪烁

`Base.astro` 里：

```html
<link rel="preload" as="font" type="font/woff2" href="/fonts/wenkai/wenkai-ui.woff2" crossorigin />
<link rel="stylesheet" href="/fonts/wenkai/wenkai.css" />
```

### 字体是自动生成的（不用手管）

完整字体 **`scripts/LXGWWenKai-Regular.ttf`（18.4 MB）已提交在仓库里**，GitHub Actions 每次构建时会自动执行 `scripts/build-font.py`：

1. 扫描 `src/` 下所有文字 → 生成 `wenkai-ui.woff2`（页面实际用到的字）
2. 用 GB2312 一级 3755 字 → 生成 `wenkai-full.woff2`（兜底常用字）

所以你在网页上直接加文章，**字体自动匹配，不需要任何手动操作**。

本地开发时如果想立刻看到新字，也可以手动跑一次（需要 Python）：

```bash
pip install fonttools brotli
python scripts/build-font.py
```

### 还有哪些字会回退

GB2312 之外的生僻字（比如「龘」「靐」）仍会退回系统字体。如果想让它们也用文楷，把 `scripts/build-font.py` 里的 `gb2312_level1()` 换成更大的字符集（例如 GBK 全集）再提交即可，代价是 `wenkai-full.woff2` 会变大。

补一次就行：

```bash
# 1. 装工具（只需一次）
pip install fonttools brotli

# 2. 下载完整字体（18 MB，已加入 .gitignore，不会进仓库）
curl -L -o scripts/LXGWWenKai-Regular.ttf \
  https://github.com/lxgw/LxgwWenKai/releases/download/v1.510/LXGWWenKai-Regular.ttf

# 3. 重新生成子集
python scripts/build-font.py
```

脚本会扫描 `src/` 下所有文件，重新生成 `public/fonts/wenkai/wenkai-site.woff2`（通常 130 KB 左右），然后 `pnpm build` 即可。

字体授权：**SIL Open Font License 1.1**，可自由使用与再分发。

---

## 七、部署状态（已配置好）

| 项目 | 值 |
| --- | --- |
| GitHub 仓库 | <https://github.com/kononeko520/kononeko520.github.io> |
| 访问地址 | <https://blog.heimao.ing> |
| 部署方式 | push 到 `main` → GitHub Actions 自动构建 → 部署 Pages |
| 自定义域名 | `blog.heimao.ing`（Cloudflare 代理，CNAME 指向 `kononeko520.github.io`） |
| 字体 | 本地托管，随构建产物一起发布 |

日常更新只需要：

```bash
git add .
git commit -m "更新文章"
git push
```

推送后打开仓库的 **Actions** 标签能看到构建进度，约 1 分钟上线。

下面保留当初的配置步骤，换仓库 / 换域名时可以参照。

## 七点五、部署到 GitHub Pages（配置步骤）

### 1. 建仓库

推荐**用户主页仓库**，名字必须是 `<你的用户名>.github.io`，例如 `zhangsan.github.io`。

> 为什么推荐它：这种仓库部署在域名根路径，站内的 `/post/xxx/`、`/tags/xxx/` 这些绝对路径都正常。
> 如果用普通仓库（`username/repo`），站点在 `/<repo>/` 子路径下，需要改 `base` 和所有内部链接，比较麻烦。

### 2. 把本地代码推上去

在本目录执行（把地址换成你自己的）：

```bash
git remote add origin https://github.com/<用户名>/<用户名>.github.io.git
git branch -M main
git push -u origin main
```

### 3. 打开 Pages

GitHub 仓库 → **Settings** → **Pages** → **Build and deployment** → Source 选 **GitHub Actions**。

### 4. 等自动构建

仓库的 **Actions** 标签页会跑 `Deploy to GitHub Pages`：

```
pnpm install → pnpm build → 上传 dist → 部署
```

约 1–2 分钟后站点上线：`https://<用户名>.github.io`

### 5. 改 astro.config.mjs 里的 site

```js
site: 'https://<用户名>.github.io',
```

（影响 RSS、canonical 等元信息，不改也能显示，但建议改）

### 之后每次更新

```bash
git add .
git commit -m "更新文章"
git push
```

push 后自动重新部署，不用手动操作。

---

## 八、换电脑后怎么继续用

### 1. 装环境（两台电脑都要）

- Node.js 18+：<https://nodejs.org/>
- pnpm：`npm i -g pnpm`

### 2. 拉代码

```bash
git clone https://github.com/<用户名>/<用户名>.github.io.git
cd <用户名>.github.io
```

### 3. 装依赖 + 启动

```bash
pnpm install
pnpm dev
```

浏览器打开 <http://localhost:4321>，就可以继续写了。

### 4. 关键点

| 东西 | 在哪 | 换电脑会丢吗 |
| --- | --- | --- |
| 文章 | `src/content/posts/*.md` | 不会，在仓库里 |
| 图片/封面/头像 | `public/` | 不会，在仓库里 |
| 字体（131 KB） | `public/fonts/wenkai/` | 不会，在仓库里 |
| 依赖（node_modules） | 本地，被 gitignore | 会，但 `pnpm install` 一条命令恢复 |
| 构建产物（dist） | 本地，被 gitignore | 会，`pnpm build` 重新生成 |
| 完整 TTF（18 MB） | 本地，被 gitignore | 会，需要时按上面命令重新下载 |

**字体能不能正常加载？** 能。字体文件在仓库里，属于站点静态资源，`pnpm build` 会原样复制到 `dist/fonts/wenkai/`，所以：

- 换电脑 `git clone` 后直接就能用，不需要额外装字体
- 访客打开网页时，浏览器从你的站点下载这 131 KB 字体，不访问任何第三方
- 别人电脑上没装霞鹜文楷也没关系，网页自带

---

## 九、常见问题

**Q：页面 404 / 样式错乱？**
检查是否用普通仓库部署但没配 `base`。用 `<用户名>.github.io` 仓库最省事。

**Q：改了文章但网站没变？**
推送后等 Actions 跑完（1–2 分钟）；本地看效果用 `pnpm dev`。

**Q：标签页里字体闪一下？**
已通过"单文件子集 + preload + font-display: block"解决。如果改过字体配置，注意保留 `preload` 那一行。

**Q：文章里出现方框/字体不一致的字？**
该字不在字体子集里，按第六节重新生成字体即可。

**Q：想换域名？**
GitHub 仓库 Settings → Pages → Custom domain 填域名，并在 DNS 加 CNAME 指向 `<用户名>.github.io`。

**Q：想换成 Cloudflare Pages？**
构建命令 `pnpm build`，输出目录 `dist`，其余不用改。
