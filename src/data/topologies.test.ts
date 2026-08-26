import { describe, expect, it } from 'vitest'
import { getArmMovements, getTopology, TOPOLOGIES } from './topologies'

describe('intersection topologies', () => {
  it('defines the expected number of entrances', () => {
    expect(TOPOLOGIES['three-way'].arms).toHaveLength(3)
    expect(TOPOLOGIES['four-way'].arms).toHaveLength(4)
    expect(TOPOLOGIES['five-way'].arms).toHaveLength(5)
  })

  it('only exposes movements backed by explicit routes', () => {
    const threeWay = getTopology('three-way')
    expect(getArmMovements(threeWay, 'A')).toEqual(['left', 'right'])
    expect(getArmMovements(threeWay, 'B')).toEqual(['through', 'right'])
    expect(getArmMovements(threeWay, 'C')).toEqual(['left', 'through'])
  })

  it('assigns every five-way route to a different exit', () => {
    const topology = getTopology('five-way')
    expect(topology.routes).toHaveLength(20)
    expect(topology.routes.every((route) => route.entrance !== route.exit)).toBe(true)
    expect(new Set(topology.routes.map((route) => route.id)).size).toBe(topology.routes.length)
  })

  it('defines everyday paired phases for four-way intersections', () => {
    const plans = getTopology('four-way').phasePlans
    expect(plans).toHaveLength(4)
    expect(plans[0].activations.map((activation) => activation.entrance)).toEqual(['A', 'C'])
    expect(plans[1].activations).toEqual([
      { entrance: 'A', movements: ['left'] },
      { entrance: 'C', movements: ['left'] }
    ])
  })

  it('pairs the three-way main road while protecting the side road', () => {
    const plans = getTopology('three-way').phasePlans
    expect(plans.map((plan) => plan.id)).toEqual(['B-C-main', 'C-left', 'A-turns'])
    expect(plans[0].activations.map((activation) => activation.entrance)).toEqual(['B', 'C'])
  })
})
