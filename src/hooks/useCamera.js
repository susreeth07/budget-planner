import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { CAMERA } from '../constants/scene'
import { animateVector } from './useAnimations'

/**
 * Controls camera focus, idle motion, resize projection, and panel locking.
 * @param {string | null} activePanel
 * @param {object} controlsRef
 */
export function useCamera(activePanel, controlsRef) {
  const { camera, gl, size } = useThree()
  const introFinished = useRef(false)

  useEffect(() => {
    camera.aspect = size.width / size.height
    camera.updateProjectionMatrix()
    gl.setSize(size.width, size.height, false)
  }, [camera, gl, size])

  useEffect(() => {
    const focus = CAMERA.focus[activePanel] || {
      position: CAMERA.defaultPosition,
      target: CAMERA.defaultTarget,
    }
    if (controlsRef.current) {
      controlsRef.current.enabled = false
    }
    const cameraTween = animateVector(camera.position, {
      x: focus.position[0],
      y: focus.position[1],
      z: focus.position[2],
      duration: 1.2,
      ease: 'power2.inOut',
      onUpdate: () => {
        camera.updateProjectionMatrix()
        controlsRef.current?.update()
      },
    })
    const targetTween = controlsRef.current
      ? animateVector(controlsRef.current.target, {
        x: focus.target[0],
        y: focus.target[1],
        z: focus.target[2],
        duration: 1.2,
        ease: 'power2.inOut',
        onUpdate: () => {
          controlsRef.current?.update()
        },
        onComplete: () => {
          if (controlsRef.current) {
            controlsRef.current.update()
            controlsRef.current.enabled = !activePanel
          }
        },
      })
      : null
    return () => {
      cameraTween.kill()
      targetTween?.kill()
    }
  }, [activePanel, camera, controlsRef])

  useFrame((state) => {
    // Enable breathing orbit only after Beat 5 (Nova activates at 4.8s, full system ready at 5.5s)
    if (activePanel || !introFinished.current) {
      introFinished.current = state.clock.elapsedTime > 5.5
      return
    }
    
    // Slow breathing orbit offsets
    const time = state.clock.elapsedTime
    const offsetX = Math.sin(time * (2 * Math.PI / 8)) * 0.3
    const offsetY = Math.sin(time * (2 * Math.PI / 12)) * 0.1

    // Lerp camera position towards default position plus breathing offset
    camera.position.x += (CAMERA.defaultPosition[0] + offsetX - camera.position.x) * 0.02
    camera.position.y += (CAMERA.defaultPosition[1] + offsetY - camera.position.y) * 0.02

    controlsRef.current?.update()
  })
}
