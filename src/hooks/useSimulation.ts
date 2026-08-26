import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { getTopology } from '../data/topologies'
import { clampTiming, getNextPhaseElapsed, getSimulationSnapshot } from '../lib/scheduler'
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from '../lib/storage'
import type {
  CountdownMode,
  IntersectionKind,
  PersistedSettings,
  PlaybackSpeed,
  TimingConfig
} from '../types/simulation'

export const useSimulation = () => {
  const [settings, setSettings] = useState<PersistedSettings>(() => loadSettings())
  const [elapsed, setElapsed] = useState(0)
  const [running, setRunning] = useState(true)
  const [resetKey, setResetKey] = useState(0)
  const lastFrameRef = useRef<number | null>(null)

  const topology = useMemo(
    () => getTopology(settings.intersectionKind),
    [settings.intersectionKind]
  )
  const snapshot = useMemo(
    () => getSimulationSnapshot(topology, settings.timing, elapsed),
    [elapsed, settings.timing, topology]
  )

  useEffect(() => saveSettings(settings), [settings])

  useEffect(() => {
    if (!running) {
      lastFrameRef.current = null
      return undefined
    }
    let frame = 0
    const tick = (now: number) => {
      if (lastFrameRef.current !== null) {
        const delta = Math.min(0.1, (now - lastFrameRef.current) / 1000)
        setElapsed((value) => value + delta * settings.speed)
      }
      lastFrameRef.current = now
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [running, settings.speed])

  const reset = useCallback(() => {
    setElapsed(0)
    setResetKey((key) => key + 1)
  }, [])

  const setIntersectionKind = useCallback((intersectionKind: IntersectionKind) => {
    setSettings((value) => ({ ...value, intersectionKind }))
    setElapsed(0)
    setResetKey((key) => key + 1)
  }, [])

  const setCountdownMode = useCallback((countdownMode: CountdownMode) => {
    setSettings((value) => ({ ...value, countdownMode }))
  }, [])

  const setSpeed = useCallback((speed: PlaybackSpeed) => {
    setSettings((value) => ({ ...value, speed }))
  }, [])

  const setTiming = useCallback((key: keyof TimingConfig, value: number) => {
    setSettings((current) => ({
      ...current,
      timing: clampTiming({ ...current.timing, [key]: value })
    }))
    setElapsed(0)
    setResetKey((current) => current + 1)
  }, [])

  const restoreDefaults = useCallback(() => {
    setSettings((value) => ({ ...value, timing: DEFAULT_SETTINGS.timing }))
    setElapsed(0)
    setResetKey((key) => key + 1)
  }, [])

  const nextPhase = useCallback(() => {
    setElapsed((value) => getNextPhaseElapsed(topology, settings.timing, value))
  }, [settings.timing, topology])

  return {
    elapsed,
    nextPhase,
    reset,
    resetKey,
    restoreDefaults,
    running,
    setCountdownMode,
    setIntersectionKind,
    setRunning,
    setSpeed,
    setTiming,
    settings,
    snapshot,
    topology
  }
}
