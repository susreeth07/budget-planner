import PropTypes from 'prop-types'
import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { novaInsights } from '../../data/novaInsights'
import { audioSystem } from '../../utils/audioSystem'

export const NovaInsights = memo(function NovaInsights({ onOpenPanel }) {
  const [index, setIndex] = useState(0)
  const [visible, setVisible] = useState(false)
  const timers = useRef([])
  const isMounted = useRef(true)

  useEffect(() => {
    isMounted.current = true
    const schedule = () => {
      if (!isMounted.current) return
      const timer1 = setTimeout(() => {
        if (!isMounted.current) return
        setVisible(true)
        const timer2 = setTimeout(() => {
          if (!isMounted.current) return
          setVisible(false)
          setIndex((current) => (current + 1) % novaInsights.length)
          schedule()
        }, 5000)
        timers.current.push(timer2)
      }, 12000) // Cycle every 12 seconds
      timers.current.push(timer1)
    }
    schedule()
    return () => {
      isMounted.current = false
      timers.current.forEach(clearTimeout)
    }
  }, [])

  // Play HUD notification chime when an insight emerges
  useEffect(() => {
    if (visible) {
      audioSystem.playPing()
    }
  }, [visible])

  const currentInsight = novaInsights[index]

  const handleDigIn = useCallback(() => {
    audioSystem.playClick()
    setVisible(false)
    
    // Scan insight text to automatically open the most relevant dashboard panel
    const lower = currentInsight.toLowerCase()
    if (lower.includes('saving')) {
      onOpenPanel('savings')
    } else if (lower.includes('budget') || lower.includes('utilization')) {
      onOpenPanel('vault')
    } else {
      onOpenPanel('expenses')
    }
  }, [currentInsight, onOpenPanel])

  const handleClose = useCallback(() => {
    audioSystem.playClick()
    setVisible(false)
  }, [])

  if (!visible) return null

  return (
    <aside className="nova-insight" role="status">
      <button type="button" className="insight-close" onClick={handleClose} aria-label="Dismiss insight">
        ×
      </button>
      <div className="insight-header">
        <span className="insight-indicator" />
        <small>[ NOVA INTEL ]</small>
      </div>
      <p className="insight-text">{currentInsight}</p>
      <button type="button" className="insight-action" onClick={handleDigIn}>
        Dig In →
      </button>
    </aside>
  )
})

NovaInsights.propTypes = {
  onOpenPanel: PropTypes.func.isRequired,
}
