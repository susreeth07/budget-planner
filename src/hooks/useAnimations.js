import { useCallback, useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { MOTION, PANEL_MOTION } from '../utils/gsap-utils'

/**
 * Animates a numeric value from zero to the supplied target.
 * @param {number} target
 * @param {number} duration
 * @returns {number}
 */
export function useCountUp(target, duration = 0.8) {
  const [value, setValue] = useState(0)

  useEffect(() => {
    const counter = { value: 0 }
    const tween = gsap.to(counter, {
      value: target,
      duration,
      ease: 'power2.out',
      onUpdate: () => setValue(counter.value),
    })
    return () => tween.kill()
  }, [duration, target])

  return value
}

/**
 * Provides scoped panel entrance and exit animations.
 * @param {Function} onClosed
 * @returns {{containerRef: object, closeAnimated: Function}}
 */
export function usePanelAnimation(onClosed) {
  const containerRef = useRef(null)

  useEffect(() => {
    if (!containerRef.current) return undefined
    const context = gsap.context(() => {
      gsap.fromTo(containerRef.current, {
        opacity: 0,
      }, {
        opacity: 1,
        duration: PANEL_MOTION.duration,
        ease: PANEL_MOTION.ease,
        onStart: () => {
          if (containerRef.current) {
            containerRef.current.style.willChange = 'opacity, transform'
          }
        },
        onComplete: () => {
          if (containerRef.current) {
            containerRef.current.style.willChange = 'auto'
          }
        },
      })
    }, containerRef)
    return () => context.revert()
  }, [])

  const closeAnimated = useCallback(() => {
    if (!containerRef.current) {
      onClosed()
      return
    }
    gsap.killTweensOf(containerRef.current)
    gsap.to(containerRef.current, {
      opacity: 0,
      duration: 0.2,
      ease: 'power2.in',
      onStart: () => {
        if (containerRef.current) {
          containerRef.current.style.willChange = 'opacity, transform'
        }
      },
      onComplete: () => {
        if (containerRef.current) {
          containerRef.current.style.willChange = 'auto'
        }
        onClosed()
      },
    })
  }, [onClosed])

  return { containerRef, closeAnimated }
}

/**
 * Animates Three.js vector-like objects with consistent settings.
 * @param {object} target
 * @param {object} values
 * @returns {GSAPTween}
 */
export function animateVector(target, values) {
  gsap.killTweensOf(target)
  return gsap.to(target, { ...values, ...MOTION })
}
