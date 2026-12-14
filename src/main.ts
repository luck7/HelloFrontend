import { registerApplication, start, unregisterApplication } from 'single-spa'
import './styles.css'
import { createAppLoader, type AppDefinition } from './app-loader'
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

window.addEventListener('single-spa:routing-event', highlightNavigation)

for (const app of apps) {
  register(app)
}

highlightNavigation()
start()
