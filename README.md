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

- `index.html`：常驻导航与 `#app` 容器，并加载 `src/main.ts`。
- `src/main.ts`：注册三个动态导入的 single-spa 应用（首页、关于、404），按哈希路由调度，并在路由完成后更新导航状态。加载失败后「重试」会先 `unregisterApplication` 再重新注册——处于 `SKIP_BECAUSE_BROKEN` 的应用仅靠重新导航不会再次加载。
- `src/router.ts`：纯函数路由表（`getRoute` / `getActiveHash`），未知 hash 归为 `not-found`，不依赖 DOM 便于单测。
- `src/app-loader.ts`：包装动态导入，失败时展示提示并提供重试；成功后清除提示。
- `src/error-banner.ts`：错误提示条（`role="alert"`），单例复用，重试按钮可清除。
- `src/apps/create-micro-app.ts`：微应用生命周期公共骨架——查找 `#app`、幂等清理、先渲染校验再插入，供三个应用复用。
- `src/apps/`：各微应用只提供 `render()`，生命周期由 `create-micro-app` 生成；`mount` 可重复调用且不泄漏 DOM。
- `src/styles.css`：共享样式。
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

## 部署

把 `dist/` 中的文件部署到静态网站根目录。示例使用根路径资源地址；若要部署到类似 GitHub Pages 的子路径，需要在 Vite 配置中设置对应的 `base`。哈希路由不需要服务器配置路径回退。
