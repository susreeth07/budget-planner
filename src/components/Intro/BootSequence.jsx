import PropTypes from 'prop-types'
import { memo, useEffect, useRef, useState } from 'react'

const BOOT_LINES = [
  'VAULTSPACE OS v3.1.0',
  'Initializing financial core...',
  'Authenticating neural signature...',
  'Loading asset matrix...',
  'SECURE CONNECTION ESTABLISHED',
]

export const BootSequence = memo(function BootSequence({ onBeatChange, onComplete }) {
  const [beat, setBeat] = useState(0)
  const [visibleLines, setVisibleLines] = useState([])
  const [glitchActive, setGlitchActive] = useState(false)
  const [novaText, setNovaText] = useState('')
  const timers = useRef([])

  useEffect(() => {
    onBeatChange(0) // Beat 1: Blackout

    // Beat 2: System Boot starting at 600ms
    const b2Timer = setTimeout(() => {
      setBeat(1)
      onBeatChange(1)
      // Glitch pulses twice
      timers.current.push(setTimeout(() => setGlitchActive(true), 200))
      timers.current.push(setTimeout(() => setGlitchActive(false), 400))
      timers.current.push(setTimeout(() => setGlitchActive(true), 800))
      timers.current.push(setTimeout(() => setGlitchActive(false), 1000))
      
      // Typewriter effect: show lines sequentially
      BOOT_LINES.forEach((line, i) => {
        timers.current.push(
          setTimeout(() => {
            setVisibleLines((prev) => [...prev, line])
          }, i * 200)
        )
      })
    }, 600)
    timers.current.push(b2Timer)

    // Beat 3: Environment Materializes starting at 1800ms
    const b3Timer = setTimeout(() => {
      setBeat(2)
      onBeatChange(2)
    }, 1800)
    timers.current.push(b3Timer)

    // Beat 4: Objects Assemble starting at 3200ms
    const b4Timer = setTimeout(() => {
      setBeat(3)
      onBeatChange(3)
    }, 3200)
    timers.current.push(b4Timer)

    // Beat 5: Nova Activates starting at 4800ms
    const b5Timer = setTimeout(() => {
      setBeat(4)
      onBeatChange(4)
      
      // Typewriter Nova welcome message
      const msg = 'Good evening. Your financial universe is ready.'
      let curr = ''
      msg.split('').forEach((char, i) => {
        timers.current.push(
          setTimeout(() => {
            curr += char
            setNovaText(curr)
          }, i * 30)
        )
      })
    }, 4800)
    timers.current.push(b5Timer)

    // Completion at 6800ms
    const completeTimer = setTimeout(() => {
      onBeatChange(5)
      onComplete()
    }, 6800)
    timers.current.push(completeTimer)

    return () => {
      timers.current.forEach(clearTimeout)
    }
  }, [onBeatChange, onComplete])

  return (
    <div className={`boot-sequence beat-${beat} ${glitchActive ? 'glitch-active' : ''}`}>
      {/* Beat 1 & 2: System Boot details */}
      {beat <= 2 && (
        <>
          <div className="boot-scanline" />
          <div className="boot-log">
            {visibleLines.map((line, idx) => (
              <p key={idx} className="typewriter-line">&gt; {line}</p>
            ))}
          </div>
        </>
      )}

      {/* Beat 5: Nova Welcome Message Overlay */}
      {beat === 4 && (
        <div className="boot-nova-dialog">
          <small>N O V A</small>
          <p className="nova-welcome-text">{novaText}</p>
        </div>
      )}

      {/* Skip Button */}
      <button
        type="button"
        className="skip-intro"
        onClick={() => {
          onBeatChange(5)
          onComplete()
        }}
      >
        Skip &rarr;
      </button>
    </div>
  )
})

BootSequence.propTypes = {
  onBeatChange: PropTypes.func.isRequired,
  onComplete: PropTypes.func.isRequired,
}
