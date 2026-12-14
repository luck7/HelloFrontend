import { registerApplication, start } from 'single-spa'
import './style.css'

const about = location => location.hash === '#/about'
registerApplication('home', () => import('./home.js'), location => !about(location))
registerApplication('about', () => import('./about.js'), about)
function highlight() {
  for (const link of document.querySelectorAll('nav a')) {
    link.classList.toggle('active', link.hash === (about(location) ? '#/about' : '#/'))
  }
}
window.addEventListener('hashchange', highlight)
highlight()
start()
