import { useTranslation } from 'react-i18next'
import { shouldShowCountdown } from '../lib/scheduler'
import type {
  CountdownMode,
  Movement,
  MovementSignal
} from '../types/simulation'

const MOVEMENT_SYMBOL: Record<Movement, string> = {
  left: '↰',
  through: '↑',
  right: '↱'
}

interface SignalHeadProps {
  armId: string
  countdownMode: CountdownMode
  signals: Partial<Record<Movement, MovementSignal>>
  x: number
  y: number
}

export const SignalHead = ({ armId, countdownMode, signals, x, y }: SignalHeadProps) => {
  const { t } = useTranslation()
  const movements = (['left', 'through', 'right'] as Movement[]).filter(
    (movement) => signals[movement]
  )
  const width = movements.length * 28 + 18

  return (
    <g className="signal-head" transform={`translate(${x} ${y})`}>
      <rect x={-width / 2} y="-49" width={width} height="98" rx="7" />
      <text className="signal-arm-label" x="0" y="-34">{armId}</text>
      {movements.map((movement, index) => {
        const signal = signals[movement]!
        const columnX = (index - (movements.length - 1) / 2) * 28
        const show = shouldShowCountdown(countdownMode, signal.seconds)
        return (
          <g
            aria-label={t('accessibility.signal', {
              arm: armId,
              movement: t(`movement.${movement}`),
              state: t(`lamp.${signal.state}`),
              seconds: signal.seconds
            })}
            key={movement}
            role="img"
            transform={`translate(${columnX} 0)`}
          >
            <text className="movement-symbol" x="0" y="-19">{MOVEMENT_SYMBOL[movement]}</text>
            {(['red', 'yellow', 'green'] as const).map((color, lampIndex) => (
              <circle
                className={`signal-lamp ${color} ${signal.state === color ? 'on' : ''}`}
                cx="0"
                cy={-6 + lampIndex * 14}
                key={color}
                r="5.5"
              />
            ))}
            <text className="signal-countdown" x="0" y="39">{show ? signal.seconds : '–'}</text>
          </g>
        )
      })}
    </g>
  )
}
