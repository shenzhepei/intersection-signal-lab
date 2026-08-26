export type IntersectionKind = 'three-way' | 'four-way' | 'five-way'
export type Movement = 'left' | 'through' | 'right'
export type LampState = 'red' | 'yellow' | 'green'
export type CountdownMode = 'always' | 'last-ten' | 'hidden'
export type PhaseStage = 'green' | 'yellow' | 'all-red'
export type PlaybackSpeed = 0.5 | 1 | 2

export interface TimingConfig {
  throughGreenSeconds: number
  leftGreenSeconds: number
  yellowSeconds: number
  allRedSeconds: number
}

export interface RouteDefinition {
  id: string
  entrance: string
  exit: string
  movement: Movement
}

export interface ArmDefinition {
  id: string
  angle: number
}

export interface IntersectionTopology {
  kind: IntersectionKind
  arms: ArmDefinition[]
  routes: RouteDefinition[]
}

export interface PhaseDefinition {
  id: string
  entrance: string
  movements: Movement[]
  greenSeconds: number
}

export interface TimelineSegment {
  phaseIndex: number
  stage: PhaseStage
  duration: number
}

export interface MovementSignal {
  state: LampState
  seconds: number
}

export interface SimulationSnapshot {
  phase: PhaseDefinition
  phaseIndex: number
  stage: PhaseStage
  stageElapsed: number
  stageRemaining: number
  cycleElapsed: number
  cycleDuration: number
  signals: Record<string, Partial<Record<Movement, MovementSignal>>>
}

export interface PersistedSettings {
  version: 1
  intersectionKind: IntersectionKind
  countdownMode: CountdownMode
  speed: PlaybackSpeed
  timing: TimingConfig
}
