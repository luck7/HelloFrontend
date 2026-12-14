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
  root.innerHTML = `<small>01　/　HOME</small><h1>你好，微前端！</h1><p>试试计数器，再切换页面，看看数字会发生什么变化。</p><output>0</output><button type="button">计数 +1</button>`

  // Validate the markup before attaching anything to the DOM, so a
  // failed mount never leaves orphan nodes behind.
  const output = root.querySelector<HTMLOutputElement>('output')
  const button = root.querySelector<HTMLButtonElement>('button')
  if (!output || !button) {
    throw new Error('The home application markup is incomplete.')
  }

  let count = 0
  button.addEventListener('click', () => {
    count += 1
    output.value = String(count)
  })

  container.append(root)
  appRoot = root
}

export async function unmount(): Promise<void> {
  appRoot?.remove()
  appRoot = null
}
