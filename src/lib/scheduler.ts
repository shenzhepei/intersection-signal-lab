import { getArmMovements } from '../data/topologies'
import type {
  CountdownMode,
  IntersectionTopology,
  LampState,
  Movement,
  MovementSignal,
  PhaseDefinition,
  SimulationSnapshot,
  TimelineSegment,
  TimingConfig
} from '../types/simulation'

export const DEFAULT_TIMING: TimingConfig = {
  throughGreenSeconds: 12,
  leftGreenSeconds: 8,
  yellowSeconds: 3,
  allRedSeconds: 1
}

export const TIMING_LIMITS: Record<keyof TimingConfig, { min: number; max: number }> = {
  throughGreenSeconds: { min: 5, max: 60 },
  leftGreenSeconds: { min: 5, max: 60 },
  yellowSeconds: { min: 2, max: 10 },
  allRedSeconds: { min: 1, max: 5 }
}

export const clampTiming = (timing: TimingConfig): TimingConfig =>
  (Object.keys(TIMING_LIMITS) as (keyof TimingConfig)[]).reduce(
    (next, key) => ({
      ...next,
      [key]: Math.min(TIMING_LIMITS[key].max, Math.max(TIMING_LIMITS[key].min, timing[key]))
    }),
    { ...timing }
  )

export const buildPhases = (
  topology: IntersectionTopology,
  timing: TimingConfig
): PhaseDefinition[] =>
  topology.arms.flatMap((arm) => {
    const available = getArmMovements(topology, arm.id)
    const throughRight = (['through', 'right'] as Movement[]).filter((movement) =>
      available.includes(movement)
    )
    const phases: PhaseDefinition[] = []
    if (throughRight.length > 0) {
      phases.push({
        id: `${arm.id}-through-right`,
        entrance: arm.id,
        movements: throughRight,
        greenSeconds: timing.throughGreenSeconds
      })
    }
    if (available.includes('left')) {
      phases.push({
        id: `${arm.id}-left`,
        entrance: arm.id,
        movements: ['left'],
        greenSeconds: timing.leftGreenSeconds
      })
    }
    return phases
  })

export const buildTimeline = (
  phases: PhaseDefinition[],
  timing: TimingConfig
): TimelineSegment[] =>
  phases.flatMap((phase, phaseIndex) => [
    { phaseIndex, stage: 'green' as const, duration: phase.greenSeconds },
    { phaseIndex, stage: 'yellow' as const, duration: timing.yellowSeconds },
    { phaseIndex, stage: 'all-red' as const, duration: timing.allRedSeconds }
  ])

export const getCycleDuration = (timeline: TimelineSegment[]): number =>
  timeline.reduce((total, segment) => total + segment.duration, 0)

const normalizeCycleElapsed = (elapsed: number, duration: number): number => {
  if (duration <= 0) return 0
  return ((elapsed % duration) + duration) % duration
}

const locateSegment = (
  timeline: TimelineSegment[],
  cycleElapsed: number
): { segmentIndex: number; segmentElapsed: number } => {
  let cursor = 0
  for (let index = 0; index < timeline.length; index += 1) {
    const segment = timeline[index]
    if (cycleElapsed < cursor + segment.duration) {
      return { segmentIndex: index, segmentElapsed: cycleElapsed - cursor }
    }
    cursor += segment.duration
  }
  return { segmentIndex: 0, segmentElapsed: 0 }
}

const isMovementActive = (
  phase: PhaseDefinition,
  entrance: string,
  movement: Movement
): boolean => phase.entrance === entrance && phase.movements.includes(movement)

const getLampState = (
  active: boolean,
  stage: TimelineSegment['stage']
): LampState => {
  if (!active || stage === 'all-red') return 'red'
  return stage
}

const findSecondsUntilGreen = (
  timeline: TimelineSegment[],
  phases: PhaseDefinition[],
  currentIndex: number,
  currentElapsed: number,
  entrance: string,
  movement: Movement
): number => {
  let seconds = timeline[currentIndex].duration - currentElapsed
  for (let offset = 1; offset <= timeline.length; offset += 1) {
    const index = (currentIndex + offset) % timeline.length
    const segment = timeline[index]
    const phase = phases[segment.phaseIndex]
    if (segment.stage === 'green' && isMovementActive(phase, entrance, movement)) {
      return seconds
    }
    seconds += segment.duration
  }
  return seconds
}

export const getSimulationSnapshot = (
  topology: IntersectionTopology,
  timingInput: TimingConfig,
  elapsed: number
): SimulationSnapshot => {
  const timing = clampTiming(timingInput)
  const phases = buildPhases(topology, timing)
  const timeline = buildTimeline(phases, timing)
  const cycleDuration = getCycleDuration(timeline)
  const cycleElapsed = normalizeCycleElapsed(elapsed, cycleDuration)
  const { segmentIndex, segmentElapsed } = locateSegment(timeline, cycleElapsed)
  const segment = timeline[segmentIndex]
  const phase = phases[segment.phaseIndex]
  const signals: SimulationSnapshot['signals'] = {}

  for (const arm of topology.arms) {
    signals[arm.id] = {}
    for (const movement of getArmMovements(topology, arm.id)) {
      const active = isMovementActive(phase, arm.id, movement)
      const state = getLampState(active, segment.stage)
      const rawSeconds = state === 'red'
        ? findSecondsUntilGreen(timeline, phases, segmentIndex, segmentElapsed, arm.id, movement)
        : segment.duration - segmentElapsed
      signals[arm.id][movement] = {
        state,
        seconds: Math.max(1, Math.ceil(rawSeconds))
      } satisfies MovementSignal
    }
  }

  return {
    phase,
    phaseIndex: segment.phaseIndex,
    stage: segment.stage,
    stageElapsed: segmentElapsed,
    stageRemaining: Math.max(0, segment.duration - segmentElapsed),
    cycleElapsed,
    cycleDuration,
    signals
  }
}

export const getNextPhaseElapsed = (
  topology: IntersectionTopology,
  timing: TimingConfig,
  elapsed: number
): number => {
  const phases = buildPhases(topology, clampTiming(timing))
  const timeline = buildTimeline(phases, clampTiming(timing))
  const duration = getCycleDuration(timeline)
  const current = normalizeCycleElapsed(elapsed, duration)
  const { segmentIndex, segmentElapsed } = locateSegment(timeline, current)
  let delta = timeline[segmentIndex].duration - segmentElapsed
  for (let offset = 1; offset <= timeline.length; offset += 1) {
    const segment = timeline[(segmentIndex + offset) % timeline.length]
    if (segment.stage === 'green') return elapsed + delta
    delta += segment.duration
  }
  return elapsed
}

export const shouldShowCountdown = (mode: CountdownMode, seconds: number): boolean => {
  if (mode === 'hidden') return false
  if (mode === 'last-ten') return seconds <= 10
  return true
}
