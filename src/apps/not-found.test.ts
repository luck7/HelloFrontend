import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { mount, unmount } from './not-found'

function setupContainer(): HTMLElement {
  const container = document.createElement('main')
  container.id = 'app'
  document.body.append(container)
  return container
}

describe('not-found lifecycle', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
    window.location.hash = ''
  })

  afterEach(async () => {
    await unmount()
    document.body.innerHTML = ''
    window.location.hash = ''
  })

  it('mounts a 404 page that echoes the requested hash safely', async () => {
    const container = setupContainer()
    window.location.hash = '#/nope'
    await mount()

    expect(container.querySelector('h1')?.textContent).toBe('页面不存在')
    expect(container.querySelector('code')?.textContent).toBe('#/nope')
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
