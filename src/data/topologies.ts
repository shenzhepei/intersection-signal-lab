import type {
  ArmDefinition,
  IntersectionKind,
  IntersectionTopology,
  Movement,
  PhasePlanDefinition,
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
  connections: Record<string, Partial<Record<Movement, string[]>>>,
  phasePlans: PhasePlanDefinition[]
): IntersectionTopology => ({ kind, arms, routes: makeRoutes(connections), phasePlans })

const protectedApproachPlans = (armIds: string[]): PhasePlanDefinition[] =>
  armIds.flatMap((entrance) => [
    {
      id: `${entrance}-through-right`,
      kind: 'through-right' as const,
      timing: 'through' as const,
      activations: [{ entrance, movements: ['through', 'right'] }]
    },
    {
      id: `${entrance}-left`,
      kind: 'left' as const,
      timing: 'left' as const,
      activations: [{ entrance, movements: ['left'] }]
    }
  ])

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
    },
    [
      {
        id: 'B-C-main',
        kind: 'through-right',
        timing: 'through',
        activations: [
          { entrance: 'B', movements: ['through', 'right'] },
          { entrance: 'C', movements: ['through'] }
        ]
      },
      {
        id: 'C-left',
        kind: 'left',
        timing: 'left',
        activations: [{ entrance: 'C', movements: ['left'] }]
      },
      {
        id: 'A-turns',
        kind: 'turns',
        timing: 'left',
        activations: [{ entrance: 'A', movements: ['left', 'right'] }]
      }
    ]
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
    },
    [
      {
        id: 'A-C-through-right',
        kind: 'through-right',
        timing: 'through',
        activations: [
          { entrance: 'A', movements: ['through', 'right'] },
          { entrance: 'C', movements: ['through', 'right'] }
        ]
      },
      {
        id: 'A-C-left',
        kind: 'left',
        timing: 'left',
        activations: [
          { entrance: 'A', movements: ['left'] },
          { entrance: 'C', movements: ['left'] }
        ]
      },
      {
        id: 'B-D-through-right',
        kind: 'through-right',
        timing: 'through',
        activations: [
          { entrance: 'B', movements: ['through', 'right'] },
          { entrance: 'D', movements: ['through', 'right'] }
        ]
      },
      {
        id: 'B-D-left',
        kind: 'left',
        timing: 'left',
        activations: [
          { entrance: 'B', movements: ['left'] },
          { entrance: 'D', movements: ['left'] }
        ]
      }
    ]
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
    },
    protectedApproachPlans(['A', 'B', 'C', 'D', 'E'])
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
