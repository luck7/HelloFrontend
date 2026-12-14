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
  root.innerHTML = `<small>404　/　NOT FOUND</small><h1>页面不存在</h1><p>地址 <code></code> 没有对应的页面。</p><a href="#/">← 返回首页</a>`

  // The hash comes from the URL, so assign it via textContent instead of
  // interpolating it into innerHTML.
  const code = root.querySelector('code')
  if (code) {
    code.textContent = window.location.hash || '#/'
  }

  container.append(root)
  appRoot = root
}

export async function unmount(): Promise<void> {
  appRoot?.remove()
  appRoot = null
}
