# Vite + single-spa 最小示例

两个原生 JavaScript 子应用共用一个页面容器，由 single-spa 6 按哈希路由切换。Vite 6 负责开发和构建。整个示例使用一个项目、一次构建，不需要后端。

## 本地运行

安装 Node.js 22 和 npm，在解压后的项目目录中执行：

```sh
npm ci
npm run dev
```

打开终端打印的地址（默认 http://localhost:5173/）。按 Ctrl+C 停止服务。

## 验证切换效果

1. 在首页 `#/` 连续点击两次「计数 +1」，数字变为 2。
2. 点击「关于」进入 `#/about`，顶部导航保留，计数器消失。
3. 返回首页，数字恢复为 0。因为计数变量在每次 `mount` 时重新创建。

## 文件与生命周期

- `index.html`：常驻导航与 `#app` 容器。
- `main.js`：调用 `registerApplication` 注册两个动态导入函数，调用 `start()` 启动路由调度。除 `#/about` 外的地址均显示首页。
- `home.js`、`about.js`：分别导出三个异步生命周期函数。`bootstrap` 在首次挂载前初始化（本例无需操作），`mount` 渲染页面，`unmount` 移除页面节点。
- `style.css`：共享样式。

## 构建与预览

```sh
npm run build
npm run preview
```

打开终端显示的预览地址。部署时将 `dist/` 内的文件放到静态网站根目录。哈希路由不需要服务器配置路径回退。
