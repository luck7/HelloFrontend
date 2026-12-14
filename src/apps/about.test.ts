import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { mount, unmount } from './about'

function setupContainer(): HTMLElement {
  const container = document.createElement('main')
  container.id = 'app'
  document.body.append(container)
  return container
}

describe('about lifecycle', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  afterEach(async () => {
    await unmount()
    document.body.innerHTML = ''
  })

  it('mounts the about content', async () => {
    const container = setupContainer()
    await mount()

    expect(container.querySelector('h1')?.textContent).toBe('页面如何切换？')
    expect(container.querySelector('a')?.getAttribute('href')).toBe('#/')
  })

  it('unmount removes the mounted DOM', async () => {
    const container = setupContainer()
    await mount()
    expect(container.querySelectorAll('section')).toHaveLength(1)

    await unmount()
    expect(container.querySelectorAll('section')).toHaveLength(0)
  })

  it('is idempotent: a second mount does not duplicate DOM', async () => {
    const container = setupContainer()
    await mount()
    await mount()

    expect(container.querySelectorAll('section')).toHaveLength(1)
  })

  it('throws when #app is missing and leaves no orphan nodes', async () => {
    await expect(mount()).rejects.toThrow('#app')
    expect(document.body.querySelectorAll('section')).toHaveLength(0)
  })
})
