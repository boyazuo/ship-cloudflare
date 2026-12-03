# i18n

公开页在构建时生成 `/en/…` 与 `/zh/…`。应用壳不进 sitemap，语言存在浏览器里。没有绑定，没有表，没有按 IP、Cookie 或 `Accept-Language` 改写公开请求。

## 和 xiyo-agenthub 的关系

参考仓库 `/Users/boya/Projects/xiyo-agenthub` 没有可运行的 i18n 实现，只有产品需求：界面支持简体中文和 English，在个人设置里切换，默认跟随浏览器语言。

这里的栈是 Astro 静态页加 Vite React 应用壳，对不上一个 SPA 里的运行时语言包。对齐的是语言集合和“用户自己选语言”这件事，路由按本仓库阶段 5 的约束做：

|      | xiyo-agenthub 需求 | 本仓库                                                                                                                    |
| ---- | ------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| 语言 | 简体中文、English  | `zh`（`zh-Hans`）、`en`                                                                                                   |
| 切换 | 个人设置           | 设置页用语言全名下拉。壳和登录页保留短标签开关。公开页用可分享链接切换                                                    |
| 默认 | 跟随浏览器         | 应用壳：已保存的选择优先，否则看 `navigator.languages`，都不是中英文时用 `en`。公开页不探测浏览器，未加前缀的路径仍是英文 |
| 库   | 无                 | 不引入 i18next。文案是 `@ship/i18n` 里的类型目录。Astro 不用自带的 i18n 重定向，避免把现有无前缀 URL 改成跳转             |

## 和 xiyo-seo 的关系

公开页的语言控件对齐 xiyo-seo 的地球菜单：显示当前语言本名，展开后列出 English 和中文，当前项打勾。链接仍是本仓库的 `/en/…` 与 `/zh/…`，英文不改成无前缀规范地址。点菜单，或从当前公开页进入 `/app`，会把语言写入 `localStorage` 键 `ship.locale`。公开 HTML 不读这个键，也不按 Cookie、IP 或 `Accept-Language` 改写请求。

应用壳不把语言放进 URL，所以切换不必整页跳转，这和 xiyo-seo 的 `/app` 与 `/zh/app` 不同。宽屏登录页把短标签开关放在侧栏底部，窄屏留在表单上方。设置页用全名下拉。目录里的空白译文回退到英文。

## 插件

`i18nPlugin` 只有 `id` 和 `version`。没有 `tables`、`requiredBindings`、`mount`、`clientRoutes`。启用时把它放进 `apps/saas/worker/plugins.ts`。不生成迁移，不改 `wrangler.jsonc`。界面直接静态导入这个包，不走 `clientRoutes`，因为没有新的 `/app` 路由。

未知语言前缀没有对应的 HTML，资产层按现有 `404-page` 返回 404。`/fr/…` 不会被重写成 `/en/…`。
