export type Route = 'home' | 'about' | 'not-found'

/**
 * Map a `location.hash` value to a route.
 *
 * - `''`, `'#'` and `'#/'` → home (initial load has no hash)
 * - `'#/about'` (optional trailing slashes / query string) → about
 * - anything else → not-found
 *
 * Pure function of the hash string so it can be unit-tested without a DOM.
 */
export function getRoute(hash: string): Route {
  const path = hash.split('?')[0].replace(/\/+$/, '')
  if (path === '#/about') return 'about'
  if (path === '' || path === '#' || path === '#/') return 'home'
  return 'not-found'
}

/** Hash of the nav link that should be highlighted for a route, if any. */
export function getActiveHash(route: Route): string | null {
  if (route === 'about') return '#/about'
  if (route === 'home') return '#/'
  return null
}
