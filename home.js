const root = document.querySelector('#app')
export async function bootstrap() {}
export async function mount() {
  let count = 0
  root.innerHTML = `<small>01　/　HOME</small><h1>你好，微前端！</h1><p>试试计数器，再切换页面，看看数字会发生什么变化。</p><output>0</output><button>计数 +1</button>`
  root.querySelector('button').onclick = () => {
    root.querySelector('output').value = ++count
  }
}
export async function unmount() { root.replaceChildren() }
