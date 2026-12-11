import { describe, expect, it } from 'vitest'
import { usageDay, usageSystem, usageUrls } from '../usage'

describe('usage count', () => {
  it('sends version, system and language as three events, nothing else', () => {
    const urls = usageUrls('1.16.1-beta.2', 'mac', 'it')
    expect(urls).toHaveLength(3)
    const paths = urls.map((u) => new URL(u).searchParams.get('p'))
    expect(paths).toEqual(['app-version-1.16.1-beta.2', 'app-os-mac', 'app-lang-it'])
    for (const u of urls) {
      const url = new URL(u)
      expect(url.origin).toBe('https://lucadj77.goatcounter.com')
      expect([...url.searchParams.keys()].sort()).toEqual(['e', 'p', 't'])
    }
  })
  it('does not pass along odd values', () => {
    const paths = usageUrls('1.0/../x', 'linux', 'it&x=1').map((u) =>
      new URL(u).searchParams.get('p')
    )
    expect(paths).toEqual(['app-version-other', 'app-os-linux', 'app-lang-other'])
  })
  it('names systems and days', () => {
    expect(usageSystem('darwin')).toBe('mac')
    expect(usageSystem('win32')).toBe('windows')
    expect(usageSystem('freebsd')).toBe('other')
    expect(usageDay(new Date(2026, 0, 5))).toBe('2026-01-05')
  })
})
