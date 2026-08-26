import { describe, expect, it } from 'vitest'
import { pointOnArm, pointOnLane, quadraticPoint, routePoint } from './geometry'

describe('scene geometry', () => {
  it('places cardinal arms around the scene center', () => {
    expect(pointOnArm({ id: 'A', angle: 0 }, 100)).toEqual({ x: 400, y: 300 })
    expect(pointOnArm({ id: 'B', angle: 90 }, 100).x).toBeCloseTo(500)
    expect(pointOnArm({ id: 'C', angle: 180 }, 100).y).toBeCloseTo(500)
  })

  it('clamps quadratic progress and passes through endpoints', () => {
    const start = { x: 0, y: 0 }
    const control = { x: 5, y: 10 }
    const end = { x: 10, y: 0 }
    expect(quadraticPoint(start, control, end, -1)).toEqual(start)
    expect(quadraticPoint(start, control, end, 1.5)).toEqual(end)
    expect(quadraticPoint(start, control, end, 0.5)).toEqual({ x: 5, y: 5 })
  })

  it('creates a route between entrance and exit stop points', () => {
    const entrance = { id: 'A', angle: 0 }
    const exit = { id: 'C', angle: 180 }
    expect(routePoint(entrance, exit, 0)).toEqual(pointOnLane(entrance, 230, 'incoming'))
    expect(routePoint(entrance, exit, 1)).toEqual(pointOnLane(exit, 230, 'outgoing'))
  })

  it('separates opposing traffic onto right-hand incoming and outgoing lanes', () => {
    const north = { id: 'A', angle: 0 }
    const south = { id: 'C', angle: 180 }
    expect(pointOnLane(north, 230, 'incoming').x).toBe(376)
    expect(pointOnLane(north, 230, 'outgoing').x).toBe(424)
    expect(pointOnLane(south, 230, 'incoming').x).toBeCloseTo(424)
    expect(pointOnLane(south, 230, 'outgoing').x).toBeCloseTo(376)
  })
})
