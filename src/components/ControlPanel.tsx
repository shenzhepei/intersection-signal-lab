import { Pause, Play, RotateCcw, SkipForward } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { TIMING_LIMITS } from '../lib/scheduler'
import type {
  CountdownMode,
  PersistedSettings,
  PlaybackSpeed,
  SimulationSnapshot,
  TimingConfig
} from '../types/simulation'

interface ControlPanelProps {
  nextPhase: () => void
  onRestore: () => void
  onReset: () => void
  running: boolean
  setCountdownMode: (mode: CountdownMode) => void
  setRunning: (running: boolean) => void
  setSpeed: (speed: PlaybackSpeed) => void
  setTiming: (key: keyof TimingConfig, value: number) => void
  settings: PersistedSettings
  snapshot: SimulationSnapshot
}

const timingKeys: (keyof TimingConfig)[] = [
  'throughGreenSeconds',
  'leftGreenSeconds',
  'yellowSeconds',
  'allRedSeconds'
]

export const ControlPanel = ({
  nextPhase,
  onRestore,
  onReset,
  running,
  setCountdownMode,
  setRunning,
  setSpeed,
  setTiming,
  settings,
  snapshot
}: ControlPanelProps) => {
  const { t } = useTranslation()
  const entranceIds = snapshot.phase.activations.map((activation) => activation.entrance)
  const entranceLabel = entranceIds.length > 1
    ? t('phase.entrances', { ids: entranceIds.join(' + ') })
    : t('phase.entrance', { id: entranceIds[0] })

  return (
    <aside className="control-panel">
      <section className="phase-summary" aria-live="polite">
        <div>
          <span className="section-kicker">{t('phase.heading')}</span>
          <strong>{entranceLabel}</strong>
          <span>{t(`phase.${snapshot.phase.kind}`)} · {t(`phase.${snapshot.stage}`)}</span>
        </div>
        <div className={`phase-timer ${snapshot.stage}`}>
          {Math.max(1, Math.ceil(snapshot.stageRemaining))}
          <small>s</small>
        </div>
      </section>

      <section>
        <h2>{t('controls.playback')}</h2>
        <div className="playback-row">
          <div className="icon-actions">
            <button
              aria-label={running ? t('controls.pause') : t('controls.play')}
              className="primary-icon"
              onClick={() => setRunning(!running)}
              title={running ? t('controls.pause') : t('controls.play')}
              type="button"
            >
              {running ? <Pause size={19} /> : <Play size={19} />}
            </button>
            <button aria-label={t('controls.next')} onClick={nextPhase} title={t('controls.next')} type="button">
              <SkipForward size={19} />
            </button>
            <button aria-label={t('controls.reset')} onClick={onReset} title={t('controls.reset')} type="button">
              <RotateCcw size={18} />
            </button>
          </div>
          <div className="segmented compact" aria-label={t('controls.speed')}>
            {([0.5, 1, 2] as PlaybackSpeed[]).map((speed) => (
              <button
                aria-pressed={settings.speed === speed}
                className={settings.speed === speed ? 'active' : ''}
                key={speed}
                onClick={() => setSpeed(speed)}
                type="button"
              >
                {speed}×
              </button>
            ))}
          </div>
        </div>
      </section>

      <section>
        <h2>{t('controls.countdown')}</h2>
        <div className="segmented countdown-options">
          {(['always', 'last-ten', 'hidden'] as CountdownMode[]).map((mode) => (
            <button
              aria-pressed={settings.countdownMode === mode}
              className={settings.countdownMode === mode ? 'active' : ''}
              key={mode}
              onClick={() => setCountdownMode(mode)}
              type="button"
            >
              {t(`controls.${mode}`)}
            </button>
          ))}
        </div>
      </section>

      <section className="timing-section">
        <div className="section-heading-row">
          <h2>{t('controls.timing')}</h2>
          <button className="text-action" onClick={onRestore} type="button">{t('controls.restore')}</button>
        </div>
        <div className="timing-fields">
          {timingKeys.map((key) => (
            <label key={key}>
              <span>{t(`controls.${key}`)}</span>
              <span className="number-field">
                <input
                  aria-label={t(`controls.${key}`)}
                  max={TIMING_LIMITS[key].max}
                  min={TIMING_LIMITS[key].min}
                  onChange={(event) => setTiming(key, Number(event.target.value))}
                  type="number"
                  value={settings.timing[key]}
                />
                <small>{t('controls.seconds')}</small>
              </span>
            </label>
          ))}
        </div>
      </section>

      <p className="educational-note">{t('status.educational')}</p>
    </aside>
  )
}
