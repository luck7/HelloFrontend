import { createMicroApp } from './create-micro-app'

function render(): HTMLElement {
  const root = document.createElement('section')
  root.innerHTML = `<small>404　/　NOT FOUND</small><h1>页面不存在</h1><p>地址 <code></code> 没有对应的页面。</p><a href="#/">← 返回首页</a>`

  // hash 来自 URL，用 textContent 赋值而非拼进 innerHTML，避免注入。
  const code = root.querySelector('code')
  if (!code) {
    throw new Error('[not-found] 应用结构不完整。')
  }
  code.textContent = window.location.hash || '#/'

  return root
}

export const { bootstrap, mount, unmount } = createMicroApp({ name: 'not-found', render })
