const root = document.querySelector('#app')
export async function bootstrap() {}
export async function mount() {
  root.innerHTML = `<small>02　/　ABOUT</small><h1>页面如何切换？</h1><p>Vite 提供开发服务器和构建工具。single-spa 根据地址中的哈希值卸载首页，再挂载关于页。</p><p>返回首页时，计数器会重新从 0 开始。</p><a href="#/">← 返回首页</a>`
}
export async function unmount() { root.replaceChildren() }
