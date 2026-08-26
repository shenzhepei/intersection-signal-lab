import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { AppHeader } from './components/AppHeader'
import { ControlPanel } from './components/ControlPanel'
import { SimulationCanvas } from './components/SimulationCanvas'
import { TopologySelector } from './components/TopologySelector'
import { useReducedMotion } from './hooks/useReducedMotion'
import { useSimulation } from './hooks/useSimulation'

export default function App() {
  const { i18n, t } = useTranslation()
  const simulation = useSimulation()
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    document.title = t('app.name')
    document.documentElement.lang = i18n.resolvedLanguage === 'zh-CN' ? 'zh-CN' : 'en'
    document.querySelector('meta[name="description"]')?.setAttribute('content', t('app.description'))
  }, [i18n.resolvedLanguage, t])

  return (
    <div className="app-shell">
      <AppHeader />
      <main className="workspace">
        <section className="simulation-workspace">
          <div className="scene-toolbar">
            <TopologySelector
              onChange={simulation.setIntersectionKind}
              value={simulation.settings.intersectionKind}
            />
            <div className="run-status">
              <span className={simulation.running ? 'status-dot running' : 'status-dot'} />
              <span>{t(simulation.running ? 'status.running' : 'status.paused')}</span>
              <span className="cycle-status">
                {t('status.cycle', {
                  current: Math.floor(simulation.snapshot.cycleElapsed),
                  total: Math.round(simulation.snapshot.cycleDuration)
                })}
              </span>
            </div>
          </div>
          <div className="scene-frame" key={simulation.resetKey}>
            <SimulationCanvas
              countdownMode={simulation.settings.countdownMode}
              reducedMotion={reducedMotion}
              snapshot={simulation.snapshot}
              topology={simulation.topology}
            />
          </div>
        </section>
        <ControlPanel
          nextPhase={simulation.nextPhase}
          onReset={simulation.reset}
          onRestore={simulation.restoreDefaults}
          running={simulation.running}
          setCountdownMode={simulation.setCountdownMode}
          setRunning={simulation.setRunning}
          setSpeed={simulation.setSpeed}
          setTiming={simulation.setTiming}
          settings={simulation.settings}
          snapshot={simulation.snapshot}
        />
      </main>
    </div>
  )
}
