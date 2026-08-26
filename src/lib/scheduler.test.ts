import { describe, expect, it } from 'vitest'
import { getTopology } from '../data/topologies'
import {
  DEFAULT_TIMING,
  buildPhases,
  buildTimeline,
  clampTiming,
  getCycleDuration,
  getNextPhaseElapsed,
  getSimulationSnapshot,
  shouldShowCountdown
} from './scheduler'

describe('signal scheduler', () => {
  it('pairs opposite four-way entrances for through/right and protected-left phases', () => {
    const phases = buildPhases(getTopology('four-way'), DEFAULT_TIMING)
    expect(phases).toHaveLength(4)
    expect(phases.map((phase) => phase.id)).toEqual([
      'A-C-through-right',
      'A-C-left',
      'B-D-through-right',
      'B-D-left'
    ])
    expect(phases[0].activations).toEqual([
      { entrance: 'A', movements: ['through', 'right'] },
      { entrance: 'C', movements: ['through', 'right'] }
    ])
    expect(phases[1].activations.every((activation) => activation.movements[0] === 'left')).toBe(true)
  })

  it('uses a paired main-road plan and omits unavailable three-way movements', () => {
    const phases = buildPhases(getTopology('three-way'), DEFAULT_TIMING)
    expect(phases.map((phase) => phase.id)).toEqual([
      'B-C-main',
      'C-left',
      'A-turns'
    ])
    expect(phases[0].activations).toEqual([
      { entrance: 'B', movements: ['through', 'right'] },
      { entrance: 'C', movements: ['through'] }
    ])
  })

  it('adds yellow and all-red intervals after every green phase', () => {
    const phases = buildPhases(getTopology('three-way'), DEFAULT_TIMING)
    const timeline = buildTimeline(phases, DEFAULT_TIMING)
    expect(timeline.slice(0, 3)).toEqual([
      { phaseIndex: 0, stage: 'green', duration: 12 },
      { phaseIndex: 0, stage: 'yellow', duration: 3 },
      { phaseIndex: 0, stage: 'all-red', duration: 1 }
    ])
    expect(getCycleDuration(timeline)).toBe(40)
  })

  it('clamps every timing field to its safe range', () => {
    expect(clampTiming({
      throughGreenSeconds: 2,
      leftGreenSeconds: 100,
      yellowSeconds: 1,
      allRedSeconds: 9
    })).toEqual({
      throughGreenSeconds: 5,
      leftGreenSeconds: 60,
      yellowSeconds: 2,
      allRedSeconds: 5
    })
  })

  it('reports green, yellow, and all-red state transitions', () => {
    const topology = getTopology('four-way')
    const green = getSimulationSnapshot(topology, DEFAULT_TIMING, 0)
    const yellow = getSimulationSnapshot(topology, DEFAULT_TIMING, 12.2)
    const allRed = getSimulationSnapshot(topology, DEFAULT_TIMING, 15.2)

    expect(green.signals.A.through).toEqual({ state: 'green', seconds: 12 })
    expect(green.signals.C.through).toEqual({ state: 'green', seconds: 12 })
    expect(green.signals.A.left?.state).toBe('red')
    expect(yellow.signals.A.through).toEqual({ state: 'yellow', seconds: 3 })
    expect(allRed.signals.A.through?.state).toBe('red')
    expect(allRed.stage).toBe('all-red')
  })

  it('counts red movements down to their next green phase', () => {
    const snapshot = getSimulationSnapshot(getTopology('four-way'), DEFAULT_TIMING, 0)
    expect(snapshot.signals.A.left).toEqual({ state: 'red', seconds: 16 })
    expect(snapshot.signals.B.through).toEqual({ state: 'red', seconds: 28 })
    expect(snapshot.signals.C.left).toEqual({ state: 'red', seconds: 16 })
  })

  it('rounds displayed seconds up and never emits zero', () => {
    const snapshot = getSimulationSnapshot(getTopology('four-way'), DEFAULT_TIMING, 11.2)
    expect(snapshot.signals.A.through?.seconds).toBe(1)
    expect(snapshot.stageRemaining).toBeCloseTo(0.8)
  })

  it('wraps negative and over-cycle elapsed values', () => {
    const topology = getTopology('three-way')
    const duration = getSimulationSnapshot(topology, DEFAULT_TIMING, 0).cycleDuration
    expect(getSimulationSnapshot(topology, DEFAULT_TIMING, duration).phase.id).toBe('B-C-main')
    expect(getSimulationSnapshot(topology, DEFAULT_TIMING, -1).stage).toBe('all-red')
  })

  it('skips to the next green phase from any stage', () => {
    const topology = getTopology('four-way')
    expect(getNextPhaseElapsed(topology, DEFAULT_TIMING, 2)).toBe(16)
    expect(getNextPhaseElapsed(topology, DEFAULT_TIMING, 13)).toBe(16)
    const next = getSimulationSnapshot(topology, DEFAULT_TIMING, 16)
    expect(next.phase.id).toBe('A-C-left')
    expect(next.stage).toBe('green')
  })

  it('applies all countdown visibility modes at the 10-second boundary', () => {
    expect(shouldShowCountdown('always', 42)).toBe(true)
    expect(shouldShowCountdown('last-ten', 11)).toBe(false)
    expect(shouldShowCountdown('last-ten', 10)).toBe(true)
    expect(shouldShowCountdown('hidden', 1)).toBe(false)
  })
})
