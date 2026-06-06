import PropTypes from 'prop-types'
import { memo, useCallback, useEffect, useRef } from 'react'
import { usePanelAnimation } from '../../hooks/useAnimations'
import { gsap } from 'gsap'

export const PanelShell = memo(function PanelShell({ title, eyebrow, accent, onClose, children }) {
  const { containerRef, closeAnimated } = usePanelAnimation(onClose)
  const dragRef = useRef({ active: false, x: 0, y: 0 })
  const canvasRef = useRef(null)
  const sweepRef = useRef(null)

  const clampPosition = useCallback((left, top) => {
    const panel = containerRef.current
    if (!panel || window.innerWidth <= 768) return null
    const bounds = panel.getBoundingClientRect()
    return {
      left: Math.max(12, Math.min(left, window.innerWidth - bounds.width - 12)),
      top: Math.max(68, Math.min(top, window.innerHeight - bounds.height - 12)),
    }
  }, [containerRef])

  // Dragging event handlers
  useEffect(() => {
    const onMove = (event) => {
      if (!dragRef.current.active) return
      const next = clampPosition(
        event.clientX - dragRef.current.x,
        event.clientY - dragRef.current.y,
      )
      if (next && containerRef.current) {
        containerRef.current.classList.add('panel-moved')
        containerRef.current.style.left = `${next.left}px`
        containerRef.current.style.top = `${next.top}px`
      }
    }
    const onUp = () => {
      dragRef.current.active = false
      document.body.classList.remove('is-dragging')
    }
    const onResize = () => {
      const panel = containerRef.current
      if (!panel?.classList.contains('panel-moved')) return
      const bounds = panel.getBoundingClientRect()
      const next = clampPosition(bounds.left, bounds.top)
      if (next) {
        panel.style.left = `${next.left}px`
        panel.style.top = `${next.top}px`
      }
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('resize', onResize, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('resize', onResize)
      document.body.classList.remove('is-dragging')
    }
  }, [clampPosition, containerRef])

  const startDrag = useCallback((event) => {
    if (window.innerWidth <= 768 || event.target.closest('button, input')) return
    const bounds = containerRef.current?.getBoundingClientRect()
    if (!bounds) return
    dragRef.current = {
      active: true,
      x: event.clientX - bounds.left,
      y: event.clientY - bounds.top,
    }
    document.body.classList.add('is-dragging')
  }, [containerRef])

  // GSAP TV Sweep Line Animation on mount
  useEffect(() => {
    if (sweepRef.current) {
      gsap.fromTo(sweepRef.current, {
        top: '0%',
        opacity: 1
      }, {
        top: '100%',
        opacity: 0,
        duration: 0.6,
        ease: 'power2.inOut',
        onComplete: () => {
          if (sweepRef.current) sweepRef.current.style.display = 'none'
        }
      })
    }
  }, [])

  // Canvas-based matrix digital rain background (plays for 1.8s then fades out)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    const width = canvas.width = canvas.offsetWidth || 400
    const height = canvas.height = canvas.offsetHeight || 500

    const columns = Math.floor(width / 14)
    const drops = Array(columns).fill(0)
    const chars = '0123456789ABCDEF'
    
    let active = true
    let elapsed = 0
    const startTime = performance.now()

    const draw = (timestamp) => {
      if (!active) return
      elapsed = timestamp - startTime
      if (elapsed > 1400) {
        ctx.fillStyle = `rgba(2, 10, 20, ${0.1 + (elapsed - 1400) * 0.006})`
        ctx.fillRect(0, 0, width, height)
        if (elapsed > 1800) {
          active = false
          ctx.clearRect(0, 0, width, height)
          return
        }
      } else {
        ctx.fillStyle = 'rgba(2, 10, 20, 0.08)'
        ctx.fillRect(0, 0, width, height)
        
        ctx.fillStyle = accent === 'coral' ? 'rgba(239, 71, 111, 0.12)' : (accent === 'gold' ? 'rgba(255, 209, 102, 0.12)' : 'rgba(0, 245, 212, 0.12)')
        ctx.font = '10px monospace'
        
        for (let i = 0; i < drops.length; i++) {
          const text = chars[Math.floor(Math.random() * chars.length)]
          ctx.fillText(text, i * 14, drops[i] * 14)
          
          if (drops[i] * 14 > height && Math.random() > 0.975) {
            drops[i] = 0
          }
          drops[i]++
        }
      }
      requestAnimationFrame(draw)
    }

    requestAnimationFrame(draw)
    return () => {
      active = false
    }
  }, [accent])

  // Custom panel tilt classes based on key accents
  const sideClass = accent === 'coral' ? 'panel-expenses' : 'panel-vault'

  return (
    <section
      ref={containerRef}
      className={`panel panel-${accent} ${sideClass}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby={`panel-title-${title.replace(/\s/g, '-')}`}
      style={{ position: 'fixed' }}
    >
      {/* Background Matrix Rain */}
      <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, zIndex: -1, width: '100%', height: '100%', pointerEvents: 'none' }} />
      
      {/* TV Sweep line */}
      <div ref={sweepRef} style={{ position: 'absolute', left: 0, right: 0, height: '2px', background: `var(--${accent === 'gold' ? 'gold' : (accent === 'coral' ? 'coral' : 'teal')})`, boxShadow: `0 0 10px var(--${accent === 'gold' ? 'gold' : (accent === 'coral' ? 'coral' : 'teal')})`, zIndex: 10, pointerEvents: 'none' }} />

      <header className="panel-header" onPointerDown={startDrag} style={{ position: 'relative', borderBottom: `1px solid var(--border)` }}>
        <span>
          <small>{eyebrow}</small>
          <strong id={`panel-title-${title.replace(/\s/g, '-')}`}>{title}</strong>
        </span>
        <button type="button" onClick={closeAnimated} aria-label={`Close ${title}`}>Close</button>
      </header>
      <div className="panel-content" style={{ position: 'relative' }}>{children}</div>
    </section>
  )
})

PanelShell.propTypes = {
  title: PropTypes.string.isRequired,
  eyebrow: PropTypes.string.isRequired,
  accent: PropTypes.string.isRequired,
  onClose: PropTypes.func.isRequired,
  children: PropTypes.node.isRequired,
}
