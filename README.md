# Vite + single-spa TypeScript 最小示例

两个 TypeScript 微应用共用一个页面容器，由 single-spa 按哈希路由切换。Vite 负责开发和构建；整个示例使用一个项目、一次构建，不需要后端。

## 环境要求

- Node.js `^20.19.0` 或 `>=22.12.0`（即 Node 20.19.0 及以上的 20.x，或 22.12.0 及以上）
- npm（建议使用对应 Node.js 版本自带的 npm）

项目通过 `package.json` 的 `engines` 声明运行时范围；`.nvmrc` 指定本地开发建议使用的 Node.js 主版本。

## 本地运行

```sh
npm ci
npm run dev
```

打开终端打印的地址（默认 http://localhost:5173/）。按 Ctrl+C 停止服务。

## 验证切换效果

1. 在首页 `#/` 连续点击两次「计数 +1」，数字变为 2。
2. 点击「关于」进入 `#/about`，顶部导航保留，计数器消失。
3. 返回首页，数字恢复为 0，因为计数变量在每次 `mount` 时重新创建。
4. 访问未知地址（如 `#/unknown`）会显示 404 页面，导航不高亮任何项。
5. 断开网络后刷新页面，顶部会出现「加载失败」提示与「重试」按钮；恢复网络后点「重试」即可重新加载。

### 计数器为什么会归零

这不是 bug，是本示例刻意采用的语义：每个应用的 `mount()` 在每次挂载时都会重建自己的 DOM 与状态，`unmount()` 则把节点移除。因此离开首页再回来，`count` 变量随闭包一起被丢弃，归零是预期行为。

需要「切换后保留状态」时，有两条常见路径，本示例都**没有**采用：

- **把状态提到应用之外**：例如写入一个模块级 store（或 `sessionStorage`），在 `mount()` 时读取恢复。适合少量简单状态。
- **改用 `single-spa` 的 parcel / 不卸载策略**：让应用在路由离开时保持挂载并隐藏。代价是所有路由的代码与状态常驻，需要自行处理可见性与资源占用。

示例选择「每次重建」是为了让生命周期边界清晰、便于观察，也是最小示例该有的样子。

## 类型检查、测试与构建

```sh
npm run lint        # Biome：lint + 格式检查
npm run lint:fix    # 自动修复 lint 与格式问题
npm run typecheck
npm run test
npm run build
npm run smoke       # 校验 dist 产物内部引用是否自洽
npm run preview
npm run verify      # 一次跑完 lint → typecheck → test → build → smoke
```

- `npm run test` 用 Vitest + happy-dom 运行单元测试。
- `npm run build` 会先运行 TypeScript 类型检查，再执行 Vite 生产构建。
- `npm run smoke` 用真实 HTTP 服务提供 `dist/`，校验 `index.html` 引用的资源、以及入口 chunk 里的每个动态分包都能取到——「构建成功但切换路由白屏」通常就是这里挂了。
- `npm run preview` 用于本地预览 `dist/` 中的构建产物。

代码风格由 [Biome](https://biomejs.dev/) 统一管理（2 空格缩进、单引号、不加分号、行宽 110），配置见 `biome.json`。

## 项目结构

```text
.
├── .github/
│   └── workflows/
│       └── ci.yml
├── .nvmrc
├── biome.json
├── index.html
├── LICENSE
├── public/
│   └── favicon.svg
├── src/
│   ├── apps/
│   │   ├── about.ts
│   │   ├── create-micro-app.ts
│   │   ├── home.ts
│   │   └── not-found.ts
│   ├── app-loader.ts
│   ├── error-banner.ts
│   ├── main.ts
│   ├── router.ts
│   └── styles.css
├── scripts/
│   └── smoke.mjs
├── tsconfig.json
├── vite.config.ts
└── vitest.config.ts
```

- `index.html`：常驻导航与 `#app` 容器，并加载 `src/main.ts`。含 `<noscript>` 兜底；`#app` 带 `aria-live="polite"` 与初始 `aria-busy="true"`，路由切换期间置为忙碌、完成后（或加载失败时）解除，避免屏幕阅读器朗读空白区域。
- `src/main.ts`：注册三个动态导入的 single-spa 应用（首页、关于、404），按哈希路由调度，并在路由完成后更新导航状态。加载失败后「重试」会先 `unregisterApplication` 再重新注册——处于 `SKIP_BECAUSE_BROKEN` 的应用仅靠重新导航不会再次加载。
- `src/router.ts`：纯函数路由表（`getRoute` / `getActiveHash`），未知 hash 归为 `not-found`，不依赖 DOM 便于单测。
- `src/app-loader.ts`：包装动态导入，失败时展示提示并提供重试；成功后清除提示。`onFailure` 钩子用于在失败时重置界面状态。
- `src/error-banner.ts`：错误提示条（`role="alert"`），单例复用，重试按钮可清除。
- `src/apps/create-micro-app.ts`：微应用生命周期公共骨架——查找 `#app`、幂等清理、先渲染校验再插入，供三个应用复用。
- `src/apps/`：各微应用只提供 `render()`，生命周期由 `create-micro-app` 生成；`mount` 可重复调用且不泄漏 DOM。
- `src/styles.css`：共享样式。
- `public/`：不需要经过构建、按原样拷贝到 `dist/` 的静态文件（当前是站点图标）。
- `scripts/smoke.mjs`：构建产物冒烟测试，校验 `dist/` 内部引用完整性。
- `biome.json`：Biome 的 lint 与格式规则。
- `LICENSE`：ISC 许可证，与 `package.json` 的 `license` 字段一致。
- `vite.config.ts`：使用 Vite 的 `defineConfig` 配置开发服务器。
- `vitest.config.ts`：Vitest 配置（happy-dom 环境，Node 版本下限低于 jsdom，可覆盖 CI 矩阵中的 Node 20.19）。
- `tsconfig.json`：启用严格类型检查，并检查应用源码和 Vite、Vitest 配置。
- `.nvmrc`：本地开发默认使用 Node.js 22。
- `.github/workflows/ci.yml`：在 Node.js 20.19、22.12 和 24 上执行 lint、类型检查、测试和生产构建（冒烟测试在 Node 24 上跑一次），另有独立的 `npm audit --omit=dev` 生产依赖审计。

CI 矩阵覆盖 Vite 声明支持的最低 Node.js 版本，以及较新的 Node.js 主版本。

> 选择工具链时需注意 Node 版本下限：ESLint 10 要求 Node `^22.13.0`，`vitest` 5 要求 `^22.12.0`，`jsdom` 31 要求 `^22.22.2`——都会把矩阵里的 Node 20.19 / 22.12 挤掉。因此本项目使用 Biome（`>=14.21.3`）与 Vitest 4 + happy-dom（`>=20`）。

## 新增一个微应用

加一个路由页面需要改动 **三个文件、五个位置**。遗漏任意一处都会出现「页面能访问但不显示」或「显示但导航不高亮」这类问题，因此这里逐条列出。

以新增 `#/contact` 为例：

1. **`src/apps/contact.ts`** —— 新建应用。只需提供 `render()`，生命周期由 `create-micro-app` 生成：

   ```ts
   import { createMicroApp } from './create-micro-app'

   function render(): HTMLElement {
     const root = document.createElement('section')
     root.innerHTML = `<small>03 / CONTACT</small><h1>联系我们</h1>`
     return root
   }

   export const { bootstrap, mount, unmount } = createMicroApp({ name: 'contact', render })
   ```

   `render()` 里抛错不会留下残留节点——容器校验与插入都在 `create-micro-app` 里排在渲染之后。

2. **`src/router.ts`** —— 三处：
   - `Route` 联合类型加上 `'contact'`；
   - `getRoute()` 里加一条 `if (path === '#/contact') return 'contact'`；
   - `getActiveHash()` 里加 `if (route === 'contact') return '#/contact'`。

   注意 `getRoute` 的兜底分支是 `not-found`，**忘了第 2 条不会白屏**，而是走 404 页面——这是刻意设计，避免静默失败。

3. **`src/main.ts`** —— 在 `apps` 数组里追加：

   ```ts
   { name: 'contact', load: () => import('./apps/contact') },
   ```

   `name` 必须与 `getRoute()` 的返回值和 `createMicroApp` 的 `name` 三者一致。

4. **`index.html`** —— 在 `<nav>` 里加链接 `<a href="#/contact">联系</a>`。导航高亮按 `href` 的 hash 与 `getActiveHash()` 的返回值匹配。

5. **`src/router.test.ts`** —— 在 `it.each` 表里补 `['#/contact', 'contact']`，否则新路由没有测试覆盖。

改完跑 `npm run verify`（lint → typecheck → test → build → smoke）。

## 部署

把 `dist/` 中的文件部署到任意静态托管。示例默认部署在**站点根目录**，资源地址是 `/assets/...`。

### 部署到子路径

部署到 `https://example.com/hello/` 这类子路径（GitHub Pages 项目站点就是这种情况）时，必须设置 `base`，否则资源会因 404 而白屏：

```ts
// vite.config.ts
export default defineConfig({
  base: '/hello/', // 换成你的子路径，注意首尾都要有斜杠
  server: {
    /* ... */
  },
})
```

设置后，`index.html` 中的资源地址和 `public/` 下的文件都会自动带上该前缀。应用内部的动态 `import()` 由 Vite 重写，无需手改。

### 为什么不需要服务器回退

路由全部走 URL 哈希（`#/about`）。哈希部分**不会发送给服务器**，因此任何静态托管都能直接把 `/` 映射到 `index.html`，不需要配置「所有路径回退到 index.html」这类规则。这是选择哈希路由而非 history 路由的主要理由；若改用 history 路由，就必须在服务器侧配置回退。

### 部署自查

`npm run smoke` 会在本地起一个静态服务校验产物内部引用是否自洽。但它按根路径提供文件，**不验证 `base` 配置**——部署到子路径后请实际打开一次页面，确认网络面板里没有 404。
