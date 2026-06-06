import PropTypes from 'prop-types'
import { memo, useEffect, useRef } from 'react'
import { gsap } from 'gsap'

export const CustomCursor = memo(function CustomCursor({ isTargeting }) {
  const cursorRef = useRef(null)

  useEffect(() => {
    const cursor = cursorRef.current
    if (!cursor || window.matchMedia('(pointer: coarse)').matches) return undefined
    const setX = gsap.quickTo(cursor, 'x', { duration: 0.12, ease: 'power2.out' })
    const setY = gsap.quickTo(cursor, 'y', { duration: 0.12, ease: 'power2.out' })
    const onMove = (event) => {
      setX(event.clientX)
      setY(event.clientY)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      gsap.killTweensOf(cursor)
    }
  }, [])

  return <div ref={cursorRef} className={`custom-cursor ${isTargeting ? 'is-targeting' : ''}`} />
})

CustomCursor.propTypes = {
  isTargeting: PropTypes.bool,
}

CustomCursor.defaultProps = {
  isTargeting: false,
}
