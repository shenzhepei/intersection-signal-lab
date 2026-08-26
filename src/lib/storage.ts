import { DEFAULT_TIMING, clampTiming } from './scheduler'
import type {
  CountdownMode,
  IntersectionKind,
  PersistedSettings,
  PlaybackSpeed
} from '../types/simulation'

export const SETTINGS_KEY = 'intersection-signal-lab:settings'
export const LANGUAGE_KEY = 'intersection-signal-lab:language'

export const DEFAULT_SETTINGS: PersistedSettings = {
  version: 1,
  intersectionKind: 'four-way',
  countdownMode: 'last-ten',
  speed: 1,
  timing: DEFAULT_TIMING
}

const intersectionKinds: IntersectionKind[] = ['three-way', 'four-way', 'five-way']
const countdownModes: CountdownMode[] = ['always', 'last-ten', 'hidden']
const speeds: PlaybackSpeed[] = [0.5, 1, 2]

export const parseSettings = (raw: string | null): PersistedSettings => {
  if (!raw) return DEFAULT_SETTINGS
  try {
    const value = JSON.parse(raw) as Partial<PersistedSettings>
    if (
      value.version !== 1 ||
      !intersectionKinds.includes(value.intersectionKind as IntersectionKind) ||
      !countdownModes.includes(value.countdownMode as CountdownMode) ||
      !speeds.includes(value.speed as PlaybackSpeed) ||
      !value.timing ||
      Object.values(value.timing).some((item) => typeof item !== 'number' || !Number.isFinite(item))
    ) {
      return DEFAULT_SETTINGS
    }
    return {
      version: 1,
      intersectionKind: value.intersectionKind as IntersectionKind,
      countdownMode: value.countdownMode as CountdownMode,
      speed: value.speed as PlaybackSpeed,
      timing: clampTiming(value.timing)
    }
  } catch {
    return DEFAULT_SETTINGS
  }
}

export const loadSettings = (storage: Pick<Storage, 'getItem'> = localStorage): PersistedSettings =>
  parseSettings(storage.getItem(SETTINGS_KEY))

export const saveSettings = (
  settings: PersistedSettings,
  storage: Pick<Storage, 'setItem'> = localStorage
): void => storage.setItem(SETTINGS_KEY, JSON.stringify(settings))

export const loadLanguage = (storage: Pick<Storage, 'getItem'> = localStorage): 'en' | 'zh-CN' =>
  storage.getItem(LANGUAGE_KEY) === 'zh-CN' ? 'zh-CN' : 'en'

export const saveLanguage = (
  language: 'en' | 'zh-CN',
  storage: Pick<Storage, 'setItem'> = localStorage
): void => storage.setItem(LANGUAGE_KEY, language)
