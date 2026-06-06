import { useEffect, useState } from 'react'
import { MOBILE_BREAKPOINT } from '../constants/scene'

/**
 * Tracks viewport and document visibility for the render loop.
 * @returns {{isMobile: boolean, frameloop: 'always' | 'never'}}
 */
export function useThreeScene() {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth <= MOBILE_BREAKPOINT)
  const [frameloop, setFrameloop] = useState(() => document.hidden ? 'never' : 'always')

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= MOBILE_BREAKPOINT)
    const onVisibilityChange = () => setFrameloop(document.hidden ? 'never' : 'always')
    window.addEventListener('resize', onResize, { passive: true })
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [])

  return { isMobile, frameloop }
}
