# 旅行作品（Travel exhibits）设计

日期：2026-12-15
状态：已实现

## 问题

有两件已经完成的交互网页作品需要挂进站点：甘肃榆中兴隆山云龙桥的四季复原长卷《一桥四时 · 云龙桥》，和四川会理古城的《会理朝暮》。两者都是单页自包含的 HTML——内嵌字体、内嵌全部图像、自带交互脚本（换季、对看、放大、播放），各自有自己的配色与排版。用户要求：顶部菜单加一个入口，图片也要能看到，且**尽量不改这两个 HTML**。

## 决策

1. **原样发布，不改一个字节。** 两件作品放在 `content/travel/<slug>/artwork.html`，文件名之外没有任何改动，由 `src/app/travel/[slug]/artwork.htm/route.ts` 在构建时读出来原样返回。它们本来就是完整的文档：拥有自己的 `<html>`、字体和脚本，任何"融入站点设计"的改写都会破坏画作的排版与交互。测试里断言首字节是 `<!doctype html>` 且文件超过 1 MB，保证发布出去的是成品而不是半成品。
   两个细节来自第一次上线的失败：
   - **作品不能放在 `public/` 里。** Vercel 的 Next 预设不会把请求的 `.html` 路径解析到静态文件：`/index.html`、`/404.html` 这类必然存在的文件也返回 404，请求会落到应用路由上。所以 `public/travel/<slug>/artwork.html` 上线后是死链。
   - **URL 因此是 `/travel/<slug>/artwork.htm`，不是 `.html`。** 预渲染的路由产物是一个带扩展名的普通静态文件（和 `/llms.txt`、`/rss.xml` 同类），既进 Next 的路由清单，又不受 `.html` 屏蔽与尾斜杠重定向影响。响应头里的 `Content-Type: text/html` 由路由显式给出，不依赖宿主的 MIME 表。
   已经发出去的 `.html` 链接在 `vercel.json` 里 301 到 `.htm`，老链接不会断。
2. **新标签页打开，不做 iframe。** 两页都是长滚动、全屏、带键盘快捷键的独立应用。塞进页面的 iframe 会同时牺牲它的滚动与站点的滚动，还要在详情页里再叠一层自己的页头页脚。因此详情页把"进入长卷"做成主按钮，`target="_blank"`；索引卡片上再给一个次要入口，跳过详情页直接看画。
3. **图片单独成组。** 作品的合幅和单幅图从 PNG 转成 WebP 放进同一目录：单幅 1536 px 宽、质量 80（约 280–530 KB），合幅缩到 2400 px 宽、质量 75（约 800 KB）。原始 14 MB 的合幅 PNG 与 3–4 MB 的单幅 PNG 不入库：合幅的原图已内嵌在作品的"保存原画"里，仓库里再存一份纯属重复。
4. **内容模型跟随既有集合。** `content/travel/<slug>.md` 存标题、地点、日期、封面、合幅、单幅数组、参照来源与画记正文；`src/lib/content/travel.ts` 用 zod 校验并按日期排序。这与 `content/projects`、`content/sites` 完全同构，新增一件作品只需加一个 md 文件和一个素材目录。
5. **OG 图用真实作品，而不是生成的 SVG。** 项目页的 OG 图由脚本生成，只含文字；旅行作品的分享图直接用封面 WebP。少一条生成链路，也让分享卡片上出现真正的画。
6. **机器可读输出一起更新。** `/sitemap.xml`、`/search-index.json`、`/llms.txt` 都收录旅行作品，与项目、站点集合的处理一致。

## 结构

```text
content/travel/<slug>.md                 frontmatter + 画记正文
content/travel/<slug>/artwork.html       原样发布的作品（构建时由路由读出）
src/app/travel/[slug]/artwork.htm/route.ts  预渲染的作品响应
public/travel/<slug>/cover.webp          索引卡片与 OG 图
public/travel/<slug>/panorama.webp       合幅，详情页首图
public/travel/<slug>/NN-<name>.webp      单幅
src/lib/content/travel.ts                schema、查询、路径
src/app/travel/page.tsx                  索引
src/app/travel/[slug]/page.tsx           详情：入口、合幅、画记、单幅、参照
```

## 取舍边界

- 作品文件合计约 45 MB，路由会在 `out/` 里各产出一份同样的字节。这是"不改 HTML"的直接代价：图像以 base64 内嵌在页面里，无法外链复用。放在 `content/` 而不是 `public/`，是为了不让同一份 45 MB 在产物里出现两次（`public/` 会被原样复制，而那个副本在 Vercel 上根本取不到）。Vercel 对静态资源没有这个量级的限制，仓库里的单文件也都在 25 MB 以内。
- 首屏不加载作品本身，索引页只加载封面 WebP，因此 45 MB 只在用户主动进入长卷时才下载。详情页会显式提示体积。
- 新增作品如果开始出现第三种"整页作品"形态（例如视频长卷），需要重新评估是否引入统一的 viewer，而不是继续复制这套约定。
