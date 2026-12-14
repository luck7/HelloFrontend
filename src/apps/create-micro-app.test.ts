import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createMicroApp } from './create-micro-app'

function setupContainer(): HTMLElement {
  const container = document.createElement('main')
  container.id = 'app'
  document.body.append(container)
  return container
}

function section(text: string): HTMLElement {
  const root = document.createElement('section')
  root.textContent = text
  return root
}

describe('createMicroApp', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  it('mounts the rendered root into #app', async () => {
    const container = setupContainer()
    const app = createMicroApp({ name: 'demo', render: () => section('hello') })

    await app.mount()

    expect(container.querySelector('section')?.textContent).toBe('hello')
  })

  it('is idempotent: repeated mounts keep a single root', async () => {
    const container = setupContainer()
    const app = createMicroApp({ name: 'demo', render: () => section('hello') })

    await app.mount()
    await app.mount()
    await app.mount()

    expect(container.querySelectorAll('section')).toHaveLength(1)
  })

  it('unmount removes the root and is safe to call twice', async () => {
    const container = setupContainer()
    const app = createMicroApp({ name: 'demo', render: () => section('hello') })

    await app.mount()
    await app.unmount()
    await app.unmount()

    expect(container.querySelectorAll('section')).toHaveLength(0)
  })

  it('throws without #app and inserts nothing', async () => {
    const render = vi.fn(() => section('hello'))
    const app = createMicroApp({ name: 'demo', render })

    await expect(app.mount()).rejects.toThrow('#app')
    // 容器缺失时不应浪费一次渲染。
    expect(render).not.toHaveBeenCalled()
    expect(document.body.querySelectorAll('section')).toHaveLength(0)
  })

  it('does not leave orphan nodes when render throws', async () => {
    const container = setupContainer()
    const app = createMicroApp({
      name: 'demo',
      render: () => {
        throw new Error('boom')
      },
    })

    await expect(app.mount()).rejects.toThrow('boom')
    expect(container.childNodes).toHaveLength(0)
  })

  it('reports the app name in the missing-container error', async () => {
    const app = createMicroApp({ name: 'about', render: () => section('x') })

    await expect(app.mount()).rejects.toThrow('about')
  })
})
