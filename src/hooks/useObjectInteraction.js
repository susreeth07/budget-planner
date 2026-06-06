import { useCallback, useEffect, useRef } from 'react'
import { gsap } from 'gsap'

/**
 * Creates stable R3F pointer handlers with throttled move updates.
 * @param {object} options
 * @returns {object}
 */
export function useObjectInteraction({ label, onOpen, onHover, objectRef }) {
  const lastMove = useRef(0)
  const timeoutRef = useRef(null)
  const baseScale = useRef(null)

  useEffect(() => () => {
    clearTimeout(timeoutRef.current)
    if (objectRef.current) gsap.killTweensOf(objectRef.current.scale)
  }, [objectRef])

  const onPointerOver = useCallback((event) => {
    event.stopPropagation()
    onHover(label)
    if (objectRef.current) {
      if (!baseScale.current) baseScale.current = objectRef.current.scale.clone()
      gsap.killTweensOf(objectRef.current.scale)
      gsap.to(objectRef.current.scale, {
        x: baseScale.current.x * 1.06,
        y: baseScale.current.y * 1.06,
        z: baseScale.current.z * 1.06,
        duration: 0.2,
      })
    }
  }, [label, objectRef, onHover])

  const onPointerMove = useCallback((event) => {
    const now = performance.now()
    if (now - lastMove.current < 16) return
    lastMove.current = now
    event.stopPropagation()
  }, [])

  const onPointerOut = useCallback((event) => {
    event.stopPropagation()
    onHover('')
    if (objectRef.current && baseScale.current) {
      gsap.killTweensOf(objectRef.current.scale)
      gsap.to(objectRef.current.scale, {
        x: baseScale.current.x,
        y: baseScale.current.y,
        z: baseScale.current.z,
        duration: 0.2,
      })
    }
  }, [objectRef, onHover])

  const onClick = useCallback((event) => {
    event.stopPropagation()
    onOpen()
  }, [onOpen])

  return { onPointerOver, onPointerMove, onPointerOut, onClick }
}
