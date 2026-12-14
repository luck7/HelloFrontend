import { createMicroApp } from './create-micro-app'

function render(): HTMLElement {
  const root = document.createElement('section')
  root.innerHTML = `<small>01　/　HOME</small><h1>你好，微前端！</h1><p>试试计数器，再切换页面，看看数字会发生什么变化。</p><output>0</output><button type="button">计数 +1</button>`

  // 先校验结构，缺元素时直接抛错；容器尚未插入页面。
  const output = root.querySelector<HTMLOutputElement>('output')
  const button = root.querySelector<HTMLButtonElement>('button')
  if (!output || !button) {
    throw new Error('[home] 应用结构不完整。')
  }

  let count = 0
  button.addEventListener('click', () => {
    count += 1
    output.value = String(count)
  })

  return root
}

export const { bootstrap, mount, unmount } = createMicroApp({ name: 'home', render })
