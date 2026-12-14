import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { mount, unmount } from './home'

function setupContainer(): HTMLElement {
  const container = document.createElement('main')
  container.id = 'app'
  document.body.append(container)
  return container
}

describe('home lifecycle', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  afterEach(async () => {
    await unmount()
    document.body.innerHTML = ''
  })

  it('mounts a counter that increments on click', async () => {
    const container = setupContainer()
    await mount()

    const output = container.querySelector<HTMLOutputElement>('output')
    const button = container.querySelector<HTMLButtonElement>('button')
    expect(output?.textContent).toBe('0')

    button?.click()
    button?.click()
    expect(output?.value).toBe('2')
  })

  it('unmount removes the mounted DOM', async () => {
    const container = setupContainer()
    await mount()
    expect(container.querySelectorAll('section')).toHaveLength(1)

    await unmount()
    expect(container.querySelectorAll('section')).toHaveLength(0)
  })

  it('is idempotent: a second mount does not duplicate DOM or listeners', async () => {
    const container = setupContainer()
    await mount()
    await mount()

    expect(container.querySelectorAll('section')).toHaveLength(1)

    // Only the live button's listener may fire; a leaked first mount
    // would double-count here.
    container.querySelector<HTMLButtonElement>('button')?.click()
    expect(container.querySelector<HTMLOutputElement>('output')?.value).toBe('1')
  })

  it('throws when #app is missing and leaves no orphan nodes', async () => {
    await expect(mount()).rejects.toThrow('#app')
    expect(document.body.querySelectorAll('section')).toHaveLength(0)
  })
})
