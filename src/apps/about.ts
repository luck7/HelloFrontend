let appRoot: HTMLElement | null = null

export async function bootstrap(): Promise<void> {}

export async function mount(): Promise<void> {
  // Idempotent: remove any previous mount first so a repeated mount()
  // (e.g. single-spa retrying after a failed mount) never leaks DOM nodes.
  appRoot?.remove()
  appRoot = null

  const container = document.querySelector<HTMLElement>('#app')
  if (!container) {
    throw new Error('The application container #app was not found.')
  }

  const root = document.createElement('section')
  root.innerHTML = `<small>02　/　ABOUT</small><h1>页面如何切换？</h1><p>Vite 提供开发服务器和构建工具。single-spa 根据地址中的哈希值卸载首页，再挂载关于页。</p><p>返回首页时，计数器会重新从 0 开始。</p><a href="#/">← 返回首页</a>`

  container.append(root)
  appRoot = root
}

export async function unmount(): Promise<void> {
  appRoot?.remove()
  appRoot = null
}
