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
): Point => quadraticPoint(pointOnArm(entrance, 230), { x: 400, y: 400 }, pointOnArm(exit, 230), progress)
