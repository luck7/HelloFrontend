import { beforeEach, describe, expect, it, vi } from 'vitest'
import { clearAppError, showAppError } from './error-banner'

describe('error banner', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  it('shows the app name and the error message', () => {
    showAppError('home', new Error('Failed to fetch dynamically imported module'))

    const banner = document.getElementById('app-error-banner')
    expect(banner).not.toBeNull()
    expect(banner?.textContent).toContain('home')
    expect(banner?.textContent).toContain('Failed to fetch')
  })

  it('is announced immediately to assistive tech', () => {
    showAppError('home', new Error('boom'))
    expect(document.getElementById('app-error-banner')?.getAttribute('role')).toBe('alert')
  })

  it('stringifies non-Error rejections', () => {
    showAppError('about', 'plain reason')
    expect(document.getElementById('app-error-banner')?.textContent).toContain('plain reason')
  })

  it('renders only one banner for repeated failures and replaces the text', () => {
    showAppError('home', new Error('first'))
    showAppError('about', new Error('second'))

    expect(document.querySelectorAll('#app-error-banner')).toHaveLength(1)
    const banner = document.getElementById('app-error-banner')
    expect(banner?.textContent).toContain('about')
    expect(banner?.textContent).not.toContain('first')
  })

  it('retry button clears the banner and runs the callback', () => {
    const onRetry = vi.fn()
    showAppError('home', new Error('boom'), onRetry)

    document.querySelector<HTMLButtonElement>('#app-error-banner button')?.click()

    expect(onRetry).toHaveBeenCalledOnce()
    expect(document.getElementById('app-error-banner')).toBeNull()
  })

  it('omits the retry button when no callback is given', () => {
    showAppError('home', new Error('boom'))
    expect(document.querySelector('#app-error-banner button')).toBeNull()
  })

  it('clearAppError is safe when nothing is shown', () => {
    expect(() => clearAppError()).not.toThrow()
  })
})
