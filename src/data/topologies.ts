import type {
  ArmDefinition,
  IntersectionKind,
  IntersectionTopology,
  Movement,
  RouteDefinition
} from '../types/simulation'

const makeRoutes = (
  connections: Record<string, Partial<Record<Movement, string[]>>>
): RouteDefinition[] =>
  Object.entries(connections).flatMap(([entrance, movementMap]) =>
    (Object.entries(movementMap) as [Movement, string[]][]).flatMap(([movement, exits]) =>
      exits.map((exit) => ({
        id: `${entrance}-${movement}-${exit}`,
        entrance,
        exit,
        movement
      }))
    )
  )

const makeTopology = (
  kind: IntersectionKind,
  arms: ArmDefinition[],
  connections: Record<string, Partial<Record<Movement, string[]>>>
): IntersectionTopology => ({ kind, arms, routes: makeRoutes(connections) })

export const TOPOLOGIES: Record<IntersectionKind, IntersectionTopology> = {
  'three-way': makeTopology(
    'three-way',
    [
      { id: 'A', angle: 0 },
      { id: 'B', angle: 90 },
      { id: 'C', angle: 270 }
    ],
    {
      A: { left: ['B'], right: ['C'] },
      B: { through: ['C'], right: ['A'] },
      C: { through: ['B'], left: ['A'] }
    }
  ),
  'four-way': makeTopology(
    'four-way',
    [
      { id: 'A', angle: 0 },
      { id: 'B', angle: 90 },
      { id: 'C', angle: 180 },
      { id: 'D', angle: 270 }
    ],
    {
      A: { left: ['B'], through: ['C'], right: ['D'] },
      B: { left: ['C'], through: ['D'], right: ['A'] },
      C: { left: ['D'], through: ['A'], right: ['B'] },
      D: { left: ['A'], through: ['B'], right: ['C'] }
    }
  ),
  'five-way': makeTopology(
    'five-way',
    [
      { id: 'A', angle: 0 },
      { id: 'B', angle: 72 },
      { id: 'C', angle: 144 },
      { id: 'D', angle: 216 },
      { id: 'E', angle: 288 }
    ],
    {
      A: { left: ['B'], through: ['C', 'D'], right: ['E'] },
      B: { left: ['C'], through: ['D', 'E'], right: ['A'] },
      C: { left: ['D'], through: ['E', 'A'], right: ['B'] },
      D: { left: ['E'], through: ['A', 'B'], right: ['C'] },
      E: { left: ['A'], through: ['B', 'C'], right: ['D'] }
    }
  )
}

export const getTopology = (kind: IntersectionKind): IntersectionTopology => TOPOLOGIES[kind]

export const getArmMovements = (
  topology: IntersectionTopology,
  armId: string
): Movement[] => {
  const movements = new Set(
    topology.routes.filter((route) => route.entrance === armId).map((route) => route.movement)
  )
  return (['left', 'through', 'right'] as Movement[]).filter((movement) => movements.has(movement))
}
