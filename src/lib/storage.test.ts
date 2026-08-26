import { beforeEach, describe, expect, it } from 'vitest'
import {
  DEFAULT_SETTINGS,
  LANGUAGE_KEY,
  SETTINGS_KEY,
  loadLanguage,
  loadSettings,
  parseSettings,
  saveLanguage,
  saveSettings
} from './storage'

describe('settings storage', () => {
  beforeEach(() => localStorage.clear())

  it('uses defaults when data is missing or malformed', () => {
    expect(parseSettings(null)).toBe(DEFAULT_SETTINGS)
    expect(parseSettings('{bad')).toBe(DEFAULT_SETTINGS)
    expect(parseSettings(JSON.stringify({ version: 2 }))).toBe(DEFAULT_SETTINGS)
  })

  it('rejects invalid enums and non-finite timing values', () => {
    expect(parseSettings(JSON.stringify({
      ...DEFAULT_SETTINGS,
      intersectionKind: 'roundabout'
    }))).toBe(DEFAULT_SETTINGS)
    expect(parseSettings(JSON.stringify({
      ...DEFAULT_SETTINGS,
      timing: { ...DEFAULT_SETTINGS.timing, yellowSeconds: 'three' }
    }))).toBe(DEFAULT_SETTINGS)
  })

  it('loads saved settings and clamps timing values', () => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({
      ...DEFAULT_SETTINGS,
      intersectionKind: 'five-way',
      countdownMode: 'always',
      speed: 2,
      timing: { ...DEFAULT_SETTINGS.timing, allRedSeconds: 99 }
    }))
    expect(loadSettings()).toMatchObject({
      intersectionKind: 'five-way',
      countdownMode: 'always',
      speed: 2,
      timing: { allRedSeconds: 5 }
    })
  })

  it('round-trips valid settings', () => {
    saveSettings(DEFAULT_SETTINGS)
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS)
  })

  it('defaults language to English and persists explicit Chinese', () => {
    expect(loadLanguage()).toBe('en')
    saveLanguage('zh-CN')
    expect(localStorage.getItem(LANGUAGE_KEY)).toBe('zh-CN')
    expect(loadLanguage()).toBe('zh-CN')
    localStorage.setItem(LANGUAGE_KEY, 'fr')
    expect(loadLanguage()).toBe('en')
  })
})
