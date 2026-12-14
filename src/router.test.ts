import { describe, expect, it } from 'vitest'
import { getActiveHash, getRoute, type Route } from './router'

describe('getRoute', () => {
  it.each<[string, Route]>([
    ['', 'home'],
    ['#', 'home'],
    ['#/', 'home'],
    ['#/about', 'about'],
    ['#/about/', 'about'],
    ['#/about//', 'about'],
    ['#/about?x=1', 'about'],
    ['#/about/?x=1', 'about'],
    ['#/foo', 'not-found'],
    ['#/about/extra', 'not-found'],
    ['#/About', 'not-found'],
    ['#/about#frag', 'not-found'],
  ])('maps %j to %s', (hash, expected) => {
    expect(getRoute(hash)).toBe(expected)
  })
})

describe('getActiveHash', () => {
  it('highlights home and about, nothing for not-found', () => {
    expect(getActiveHash('home')).toBe('#/')
    expect(getActiveHash('about')).toBe('#/about')
    expect(getActiveHash('not-found')).toBeNull()
  })
})
