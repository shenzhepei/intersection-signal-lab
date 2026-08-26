import type { ArmDefinition } from '../types/simulation'

export interface Point {
  x: number
  y: number
}

export const pointOnArm = (arm: ArmDefinition, radius: number): Point => {
  const radians = (arm.angle * Math.PI) / 180
  return {
    x: 400 + Math.sin(radians) * radius,
    y: 400 - Math.cos(radians) * radius
  }
}

export const pointOnLane = (
  arm: ArmDefinition,
  radius: number,
  direction: 'incoming' | 'outgoing',
  laneOffset = 24
): Point => {
  const radians = (arm.angle * Math.PI) / 180
  const radial = pointOnArm(arm, radius)
  const side = direction === 'incoming' ? -1 : 1
  return {
    x: radial.x + Math.cos(radians) * laneOffset * side,
    y: radial.y + Math.sin(radians) * laneOffset * side
  }
}

export const quadraticPoint = (start: Point, control: Point, end: Point, progress: number): Point => {
  const p = Math.max(0, Math.min(1, progress))
  const inverse = 1 - p
  return {
    x: inverse * inverse * start.x + 2 * inverse * p * control.x + p * p * end.x,
    y: inverse * inverse * start.y + 2 * inverse * p * control.y + p * p * end.y
  }
}

export const routePoint = (
  entrance: ArmDefinition,
  exit: ArmDefinition,
  progress: number
): Point => quadraticPoint(
  pointOnLane(entrance, 230, 'incoming'),
  { x: 400, y: 400 },
  pointOnLane(exit, 230, 'outgoing'),
  progress
)
