import { registerApplication, start } from 'single-spa'
import './styles.css'
import { getActiveHash, getRoute } from './router'

registerApplication(
  'home',
  () => import('./apps/home'),
  (location) => getRoute(location.hash) === 'home',
)
registerApplication(
  'about',
  () => import('./apps/about'),
  (location) => getRoute(location.hash) === 'about',
)
registerApplication(
  'not-found',
  () => import('./apps/not-found'),
  (location) => getRoute(location.hash) === 'not-found',
)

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
highlightNavigation()
start()
