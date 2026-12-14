import type { LifeCycles } from 'single-spa'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { type AppDefinition, createAppLoader } from './app-loader'

const lifecycles: LifeCycles = {
  bootstrap: async () => {},
  mount: async () => {},
  unmount: async () => {},
}

function app(load: () => Promise<LifeCycles>): AppDefinition {
  return { name: 'home', load }
}

describe('createAppLoader', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  it('passes the loaded module through untouched', async () => {
    const loader = createAppLoader({ onRetry: vi.fn(), hasMountedContent: () => true })

    await expect(loader(app(() => Promise.resolve(lifecycles)))).resolves.toBe(lifecycles)
    expect(document.getElementById('app-error-banner')).toBeNull()
  })

  it('shows a banner naming the app and rethrows, so single-spa sees the failure', async () => {
    const loader = createAppLoader({ onRetry: vi.fn() })
    const failure = new Error('Failed to fetch dynamically imported module')

    await expect(loader(app(() => Promise.reject(failure)))).rejects.toBe(failure)

    const banner = document.getElementById('app-error-banner')
    expect(banner?.textContent).toContain('home')
    expect(banner?.textContent).toContain('Failed to fetch')
  })

  it('retry button delegates to onRetry with the same app definition', async () => {
    const onRetry = vi.fn()
    const loader = createAppLoader({ onRetry })
    const definition = app(() => Promise.reject(new Error('network down')))

    await expect(loader(definition)).rejects.toThrow('network down')
    document.querySelector<HTMLButtonElement>('#app-error-banner button')?.click()

    expect(onRetry).toHaveBeenCalledOnce()
    expect(onRetry).toHaveBeenCalledWith(definition)
  })

  it('calls onFailure before showing the banner, so callers can reset aria-busy', async () => {
    const order: string[] = []
    const loader = createAppLoader({
      onRetry: vi.fn(),
      onFailure: (_app, error) => order.push(`failure:${(error as Error).message}`),
      hasMountedContent: () => false,
    })

    await expect(loader(app(() => Promise.reject(new Error('down'))))).rejects.toThrow('down')

    expect(order).toEqual(['failure:down'])
    // 提示条仍在，onFailure 不取代错误展示。
    expect(document.getElementById('app-error-banner')?.textContent).toContain('down')
  })

  it('does not call onFailure on success', async () => {
    const onFailure = vi.fn()
    const loader = createAppLoader({ onRetry: vi.fn(), onFailure, hasMountedContent: () => true })

    await loader(app(() => Promise.resolve(lifecycles)))
    expect(onFailure).not.toHaveBeenCalled()
  })

  it('clears a stale banner once an app loads successfully', async () => {
    const loader = createAppLoader({ onRetry: vi.fn(), hasMountedContent: () => true })

    await expect(loader(app(() => Promise.reject(new Error('first try'))))).rejects.toThrow()
    expect(document.getElementById('app-error-banner')).not.toBeNull()

    await loader(app(() => Promise.resolve(lifecycles)))
    expect(document.getElementById('app-error-banner')).toBeNull()
  })

  it('keeps the banner when nothing mounted yet', async () => {
    // 默认探测：#app 为空时不谎称已恢复。
    const loader = createAppLoader({ onRetry: vi.fn() })

    await loader(app(() => Promise.resolve(lifecycles)))
    expect(document.getElementById('app-error-banner')).toBeNull()

    document.body.innerHTML = '<main id="app"></main>'
    await expect(loader(app(() => Promise.reject(new Error('boom'))))).rejects.toThrow()
    await loader(app(() => Promise.resolve(lifecycles)))
    expect(document.getElementById('app-error-banner')).not.toBeNull()
  })
})
