import { registerApplication, start } from 'single-spa'
import './styles.css'

const isAbout = (location: Location): boolean =>
  location.hash.split('?')[0].replace(/\/+$/, '') === '#/about'

registerApplication('home', () => import('./apps/home'), (location) => !isAbout(location))
registerApplication('about', () => import('./apps/about'), isAbout)

function highlightNavigation(): void {
  const activeHash = isAbout(window.location) ? '#/about' : '#/'

  for (const link of document.querySelectorAll<HTMLAnchorElement>('nav a')) {
    const isActive = link.hash === activeHash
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
