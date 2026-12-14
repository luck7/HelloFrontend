const BANNER_ID = 'app-error-banner'

function getOrCreateBanner(): HTMLElement {
  const existing = document.getElementById(BANNER_ID)
  if (existing) {
    return existing
  }

  const banner = document.createElement('div')
  banner.id = BANNER_ID
  banner.className = 'app-error'
  // role="alert" makes screen readers announce the failure immediately,
  // and the live region is in place before the text is filled in.
  banner.setAttribute('role', 'alert')
  document.body.prepend(banner)
  return banner
}

/**
 * 显示应用加载或挂载失败的信息。
 *
 * single-spa 在 loader reject 时只会把应用标记为 SKIP_BECAUSE_BROKEN，
 * 页面本身会静默留空，用户无从判断出了什么问题。
 * 这里把失败原因显式呈现出来，并提供重试入口。
 */
export function showAppError(appName: string, error: unknown, onRetry?: () => void): void {
  const banner = getOrCreateBanner()
  banner.replaceChildren()

  const title = document.createElement('strong')
  title.textContent = `应用「${appName}」加载失败`

  const detail = document.createElement('p')
  detail.textContent = error instanceof Error ? error.message : String(error)

  const hint = document.createElement('p')
  hint.textContent = '请检查网络连接后重试。'

  banner.append(title, detail, hint)

  if (onRetry) {
    const retry = document.createElement('button')
    retry.type = 'button'
    retry.textContent = '重试'
    retry.addEventListener('click', () => {
      clearAppError()
      onRetry()
    })
    banner.append(retry)
  }
}

export function clearAppError(): void {
  document.getElementById(BANNER_ID)?.remove()
}
