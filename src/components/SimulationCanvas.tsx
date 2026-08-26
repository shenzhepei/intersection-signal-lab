import { useTranslation } from 'react-i18next'
import { pointOnArm, pointOnLane, routePoint } from '../lib/geometry'
import { getArmMovements } from '../data/topologies'
import type {
  CountdownMode,
  IntersectionTopology,
  Movement,
  SimulationSnapshot
} from '../types/simulation'
import { SignalHead } from './SignalHead'

interface SimulationCanvasProps {
  countdownMode: CountdownMode
  reducedMotion: boolean
  snapshot: SimulationSnapshot
  topology: IntersectionTopology
}

const queueOffsets = [0, 34, 68]

export const SimulationCanvas = ({
  countdownMode,
  reducedMotion,
  snapshot,
  topology
}: SimulationCanvasProps) => {
  const { t } = useTranslation()
  const activeTravelTime = snapshot.stage === 'green'
    ? snapshot.stageElapsed
    : snapshot.phase.greenSeconds + snapshot.stageElapsed

  return (
    <svg
      aria-label={t('accessibility.scene', { kind: t(`topology.${topology.kind}`) })}
      className="intersection-canvas"
      role="img"
      viewBox="0 0 800 800"
    >
      <defs>
        <filter id="vehicle-shadow" x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="0" dy="2" floodOpacity="0.2" stdDeviation="2" />
        </filter>
      </defs>
      <rect className="scene-ground" width="800" height="800" />
      <g className="roads">
        {topology.arms.map((arm) => (
          <g key={arm.id} transform={`rotate(${arm.angle} 400 400)`}>
            <rect className="road" x="320" y="-20" width="160" height="430" />
            <line className="lane-divider" x1="400" y1="0" x2="400" y2="216" />
            <line className="stop-line" x1="327" y1="218" x2="393" y2="218" />
            <path className="turn-guide" d="M 349 198 L 349 178 M 343 184 L 349 178 L 355 184" />
          </g>
        ))}
        <circle className="intersection-core" cx="400" cy="400" r="188" />
      </g>
      <g className="route-guides">
        {topology.routes.map((route) => {
          const entrance = topology.arms.find((arm) => arm.id === route.entrance)!
          const exit = topology.arms.find((arm) => arm.id === route.exit)!
          const start = pointOnLane(entrance, 230, 'incoming')
          const end = pointOnLane(exit, 230, 'outgoing')
          const active = snapshot.phase.activations.some(
            (activation) => activation.entrance === route.entrance &&
              activation.movements.includes(route.movement)
          )
          return (
            <path
              className={active ? 'route-path active' : 'route-path'}
              d={`M ${start.x} ${start.y} Q 400 400 ${end.x} ${end.y}`}
              key={route.id}
            />
          )
        })}
      </g>
      <g className="queued-vehicles">
        {topology.arms.flatMap((arm, armIndex) => {
          const movements = getArmMovements(topology, arm.id)
          const hasGreen = movements.some((movement) => snapshot.signals[arm.id][movement]?.state === 'green')
          const count = hasGreen ? 1 : 3
          return queueOffsets.slice(0, count).map((offset, carIndex) => {
            const position = pointOnLane(arm, 248 + offset, 'incoming')
            return (
              <rect
                className={`vehicle vehicle-${(armIndex + carIndex) % 5}`}
                filter="url(#vehicle-shadow)"
                height="25"
                key={`${arm.id}-queue-${carIndex}`}
                rx="5"
                transform={`translate(${position.x} ${position.y}) rotate(${arm.angle}) translate(-9 -12.5)`}
                width="18"
              />
            )
          })
        })}
      </g>
      {!reducedMotion && (
        <g className="moving-vehicles">
          {topology.routes
            .filter((route) =>
              snapshot.phase.activations.some(
                (activation) => activation.entrance === route.entrance &&
                  activation.movements.includes(route.movement)
              )
            )
            .flatMap((route, routeIndex) => {
              const entrance = topology.arms.find((arm) => arm.id === route.entrance)!
              const exit = topology.arms.find((arm) => arm.id === route.exit)!
              return [0, 1, 2].flatMap((vehicleIndex) => {
                const progress = (activeTravelTime - vehicleIndex * 1.7) / 4.8
                if (progress < 0 || progress > 1) return []
                const position = routePoint(entrance, exit, progress)
                const next = routePoint(entrance, exit, Math.min(1, progress + 0.02))
                const rotation = (Math.atan2(next.y - position.y, next.x - position.x) * 180) / Math.PI + 90
                return (
                  <rect
                    className={`vehicle moving vehicle-${(routeIndex + vehicleIndex + 2) % 5}`}
                    filter="url(#vehicle-shadow)"
                    height="27"
                    key={`${route.id}-moving-${vehicleIndex}`}
                    rx="5"
                    transform={`translate(${position.x} ${position.y}) rotate(${rotation}) translate(-9 -13.5)`}
                    width="18"
                  />
                )
              })
            })}
        </g>
      )}
      <g className="signals">
        {topology.arms.map((arm) => {
          const position = pointOnArm(arm, 285)
          return (
            <SignalHead
              armId={arm.id}
              countdownMode={countdownMode}
              key={arm.id}
              signals={snapshot.signals[arm.id]}
              x={position.x}
              y={position.y}
            />
          )
        })}
      </g>
      <g className="entrance-labels">
        {topology.arms.map((arm) => {
          const position = pointOnArm(arm, 372)
          return (
            <g key={arm.id} transform={`translate(${position.x} ${position.y})`}>
              <circle className="entrance-badge" r="18" />
              <text aria-label={t('accessibility.entrance', { id: arm.id })} x="0" y="5">{arm.id}</text>
            </g>
          )
        })}
      </g>
    </svg>
  )
}
