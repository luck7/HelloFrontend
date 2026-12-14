import { registerApplication, start, unregisterApplication } from 'single-spa'
import './styles.css'
import { type AppDefinition, createAppLoader } from './app-loader'
import { getActiveHash, getRoute } from './router'

const apps: AppDefinition[] = [
  { name: 'home', load: () => import('./apps/home') },
  { name: 'about', load: () => import('./apps/about') },
  { name: 'not-found', load: () => import('./apps/not-found') },
]

function register(app: AppDefinition): void {
  registerApplication(
    app.name,
    () => loadApp(app),
    (location) => getRoute(location.hash) === app.name,
  )
}

const loadApp = createAppLoader({
  onFailure() {
    // 加载失败时 single-spa 可能不触发 routing-event，
    // 必须显式解除忙碌状态，否则屏幕阅读器会永远认为区域在加载。
    setBusy(false)
  },
  onRetry(app) {
    // 处于 SKIP_BECAUSE_BROKEN 状态的应用即使重新导航也不会再次加载，
    // 必须先注销再注册，才能触发真正的重试。
    void unregisterApplication(app.name)
      .catch(() => {
        /* 应用从未注册成功时忽略 */
      })
      .then(() => {
        register(app)
        // 重新触发一次路由计算，让新注册的应用立即加载。
        window.dispatchEvent(new Event('hashchange'))
      })
  },
})

function highlightNavigation(): void {
  const activeHash = getActiveHash(getRoute(window.location.hash))

  for (const link of document.querySelectorAll<HTMLAnchorElement>('nav a')) {
    const isActive = activeHash !== null && link.hash === activeHash
    link.classList.toggle('active', isActive)

    if (isActive) {
      link.setAttribute('aria-current', 'page')
    } else {
      link.removeAttribute('aria-current')
    }
  }
}

/**
 * 在路由切换全程标记 #app 为「忙碌」状态。
 *
 * index.html 里 #app 初始带 aria-busy="true"：首次加载时应用还没挂载，
 * 屏幕阅读器应等待而不是朗读一个空区域。路由完成后置回 false，
 * 并在下一次切换开始时重新标为忙碌。
 */
function setBusy(busy: boolean): void {
  document.getElementById('app')?.setAttribute('aria-busy', String(busy))
}

window.addEventListener('single-spa:before-routing-event', () => setBusy(true))
window.addEventListener('single-spa:routing-event', () => {
  setBusy(false)
  highlightNavigation()
})

for (const app of apps) {
  register(app)
}

highlightNavigation()
start()
