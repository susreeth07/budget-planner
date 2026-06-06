import { lazy, memo, useCallback, useEffect, useState, Suspense } from 'react'
import { SceneCanvas } from './components/Scene/SceneCanvas'
import { TopBar } from './components/HUD/TopBar'
import { Sidebar } from './components/HUD/Sidebar'
import { BottomBar } from './components/HUD/BottomBar'
import { CustomCursor } from './components/HUD/CustomCursor'
import { CornerDecorations } from './components/HUD/CornerDecorations'
import { NovaOrb } from './components/Nova/NovaOrb'
import { NovaInsights } from './components/Nova/NovaInsights'
import { BootSequence } from './components/Intro/BootSequence'
import { ErrorBoundary } from './components/ErrorBoundary'
import { audioSystem } from './utils/audioSystem'

const VaultPanel = lazy(() => import('./components/Panels/VaultPanel'))
const SavingsPanel = lazy(() => import('./components/Panels/SavingsPanel'))
const ExpensesPanel = lazy(() => import('./components/Panels/ExpensesPanel'))
const NovaChat = lazy(() => import('./components/Nova/NovaChat'))

const PANEL_COMPONENTS = {
  vault: VaultPanel,
  savings: SavingsPanel,
  expenses: ExpensesPanel,
  nova: NovaChat,
}

function App() {
  const [activePanel, setActivePanel] = useState(null)
  const [introComplete, setIntroComplete] = useState(false)
  const [hoveredLabel, setHoveredLabel] = useState('')
  const [muted, setMuted] = useState(() => audioSystem.getIsMuted())
  const [beat, setBeat] = useState(0)

  const openPanel = useCallback((panelId) => {
    if (PANEL_COMPONENTS[panelId]) {
      setActivePanel(panelId)
      audioSystem.playWhoosh()
    }
  }, [])

  const closePanel = useCallback(() => setActivePanel(null), [])
  const completeIntro = useCallback(() => setIntroComplete(true), [])
  const toggleNova = useCallback(() => {
    setActivePanel((current) => current === 'nova' ? null : 'nova')
  }, [])

  const toggleMute = useCallback(() => {
    const nextMuted = audioSystem.toggleMute()
    setMuted(nextMuted)
  }, [])

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return
      const key = event.key.toLowerCase()
      if (key === 'escape') closePanel()
      if (key === 'v') openPanel('vault')
      if (key === 's') openPanel('savings')
      if (key === 'e') openPanel('expenses')
      if (key === 'n') toggleNova()
      if (key === 'm') toggleMute()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [closePanel, openPanel, toggleNova, toggleMute])

  const ActivePanel = activePanel ? PANEL_COMPONENTS[activePanel] : null

  return (
    <main className="app-shell">
      {/* Cinematic space parallax background */}
      <div className="starfield" aria-hidden="true">
        <div className="nebula-cloud cloud-teal" />
        <div className="nebula-cloud cloud-crimson" />
        <div className="stars stars-one" />
        <div className="stars stars-two" />
        <div className="stars stars-three" />
      </div>

      <div className="film-grain" aria-hidden="true" />
      <div className={`iris-overlay ${beat >= 2 ? 'iris-reveal' : ''}`} aria-hidden="true" />

      <ErrorBoundary>
        <SceneCanvas
          beat={beat}
          activePanel={activePanel}
          onOpenPanel={openPanel}
          onHoverLabel={setHoveredLabel}
        />
      </ErrorBoundary>

      <CornerDecorations />
      {introComplete && (
        <>
          <TopBar muted={muted} onToggleMute={toggleMute} />
          <Sidebar activePanel={activePanel} onOpenPanel={openPanel} />
          <BottomBar onOpenPanel={openPanel} />
          <NovaOrb onClick={toggleNova} />
          <NovaInsights onOpenPanel={openPanel} />
        </>
      )}

      {hoveredLabel && <div className="object-tooltip">{hoveredLabel}</div>}

      <Suspense fallback={<div className="panel-loading">Loading secure module...</div>}>
        {ActivePanel && <ActivePanel onClose={closePanel} />}
      </Suspense>

      <CustomCursor isTargeting={Boolean(hoveredLabel)} />
      {!introComplete && (
        <BootSequence onBeatChange={setBeat} onComplete={completeIntro} />
      )}
    </main>
  )
}

export default memo(App)
