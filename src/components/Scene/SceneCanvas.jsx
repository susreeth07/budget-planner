import PropTypes from 'prop-types'
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, events as createEvents, useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { CAMERA, MAX_PIXEL_RATIO, OBJECTS, RAYCAST_INTERVAL_MS } from '../../constants/scene'
import { useThreeScene } from '../../hooks/useThreeScene'
import { useCamera } from '../../hooks/useCamera'
import { useObjectInteraction } from '../../hooks/useObjectInteraction'
import { disposeObject3D } from '../../utils/three-utils'
import { createPiggyBank, createVaultDoor, createWallet } from './SceneObjects'
import { SceneLighting } from './SceneLighting'
import { SceneEnvironment } from './SceneEnvironment'
import { useTheme } from '../../context/ThemeContext'
import { gsap } from 'gsap'

// Self-contained Spiral Particle Condensation system
function CondensationParticles({ center, color, active }) {
  const count = 120
  const [positions, initialPos] = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const init = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const r = 2.0 + Math.random() * 1.5
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos((Math.random() * 2) - 1)
      
      const x = r * Math.sin(phi) * Math.cos(theta)
      const y = r * Math.sin(phi) * Math.sin(theta)
      const z = r * Math.cos(phi)
      
      init[i * 3] = x + center[0]
      init[i * 3 + 1] = y + center[1]
      init[i * 3 + 2] = z + center[2]

      pos[i * 3] = init[i * 3]
      pos[i * 3 + 1] = init[i * 3 + 1]
      pos[i * 3 + 2] = init[i * 3 + 2]
    }
    return [pos, init]
  }, [center])

  const ref = useRef()
  const progress = useRef(0)

  useFrame((state, delta) => {
    if (!ref.current || !active) return
    if (progress.current < 1.0) {
      progress.current += delta * 0.7 // takes ~1.4s
      const p = progress.current
      const positionsArray = ref.current.geometry.attributes.position.array

      for (let i = 0; i < count; i++) {
        const idx = i * 3
        const initX = initialPos[idx] - center[0]
        const initY = initialPos[idx + 1] - center[1]
        const initZ = initialPos[idx + 2] - center[2]
        
        // Spiral inwards
        const currentR = Math.sqrt(initX * initX + initZ * initZ) * (1.0 - p)
        const angle = Math.atan2(initZ, initX) + p * 6.5
        
        positionsArray[idx] = center[0] + currentR * Math.cos(angle)
        positionsArray[idx + 1] = center[1] + initY * (1.0 - p)
        positionsArray[idx + 2] = center[2] + currentR * Math.sin(angle)
      }
      ref.current.geometry.attributes.position.needsUpdate = true
      ref.current.material.opacity = 1.0 - p
    } else {
      ref.current.visible = false
    }
  })

  return (
    <points ref={ref} visible={active}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color={color}
        size={0.06}
        transparent
        opacity={1.0}
        depthWrite={false}
      />
    </points>
  )
}

CondensationParticles.propTypes = {
  center: PropTypes.arrayOf(PropTypes.number).isRequired,
  color: PropTypes.string.isRequired,
  active: PropTypes.bool.isRequired,
}

function InteractiveObject({ object, panelId, label, onOpenPanel, onHoverLabel, hoveredPanel, activePanel }) {
  const objectRef = useRef(null)
  const open = useCallback(() => onOpenPanel(panelId), [onOpenPanel, panelId])
  const handlers = useObjectInteraction({
    label,
    onOpen: open,
    onHover: onHoverLabel,
    objectRef,
  })

  // GSAP animation for hover and click states
  useEffect(() => {
    const isHovered = hoveredPanel === panelId
    const door = object.getObjectByName('door')
    const locks = object.getObjectByName('locks')
    const lid = object.getObjectByName('lid')
    const cards = object.getObjectByName('cards')

    if (isHovered) {
      gsap.to(object.scale, {
        x: object.userData.targetScale * (panelId === 'savings' ? 1.12 : 1.08),
        y: object.userData.targetScale * (panelId === 'savings' ? 1.12 : 1.08),
        z: object.userData.targetScale * (panelId === 'savings' ? 1.12 : 1.08),
        duration: 0.35,
        ease: 'power2.out'
      })

      if (panelId === 'vault' && locks) {
        locks.children.forEach((lock) => {
          gsap.to(lock.position, {
            y: lock.position.y > 0 ? 0.95 : -0.95,
            duration: 0.8,
            ease: 'power2.inOut'
          })
        })
      }

      if (panelId === 'expenses' && lid && cards) {
        gsap.to(lid.rotation, { x: -Math.PI * 0.65, duration: 0.5, ease: 'power2.out' })
        const c1 = cards.getObjectByName('card1')
        const c2 = cards.getObjectByName('card2')
        const c3 = cards.getObjectByName('card3')
        if (c1) gsap.to(c1.position, { y: 0.18, z: 0.22, duration: 0.4, ease: 'power2.out' })
        if (c2) gsap.to(c2.position, { y: 0.22, z: 0.18, duration: 0.4, delay: 0.05, ease: 'power2.out' })
        if (c3) gsap.to(c3.position, { y: 0.25, z: 0.14, duration: 0.4, delay: 0.1, ease: 'power2.out' })
      }
    } else {
      gsap.to(object.scale, {
        x: object.userData.targetScale,
        y: object.userData.targetScale,
        z: object.userData.targetScale,
        duration: 0.35,
        ease: 'power2.out'
      })

      if (panelId === 'vault' && locks) {
        locks.children.forEach((lock) => {
          gsap.to(lock.position, {
            y: lock.position.y > 0 ? 1.25 : -1.25,
            duration: 0.8,
            ease: 'power2.inOut'
          })
        })
      }

      if (panelId === 'expenses' && lid && cards) {
        gsap.to(lid.rotation, { x: 0, duration: 0.5, ease: 'power2.out' })
        const c1 = cards.getObjectByName('card1')
        const c2 = cards.getObjectByName('card2')
        const c3 = cards.getObjectByName('card3')
        if (c1) gsap.to(c1.position, { y: 0.02, z: 0.12, duration: 0.4, ease: 'power2.out' })
        if (c2) gsap.to(c2.position, { y: 0.04, z: 0.08, duration: 0.4, ease: 'power2.out' })
        if (c3) gsap.to(c3.position, { y: 0.06, z: 0.04, duration: 0.4, ease: 'power2.out' })
      }
    }
  }, [hoveredPanel, panelId, object])

  // Click Open Vault Door
  useEffect(() => {
    const door = object.getObjectByName('door')
    if (panelId === 'vault' && door) {
      if (activePanel === 'vault') {
        gsap.to(door.rotation, {
          y: Math.PI / 2,
          duration: 1.2,
          ease: 'elastic.out(0.8, 0.5)'
        })
      } else {
        gsap.to(door.rotation, {
          y: 0,
          duration: 1.0,
          ease: 'power2.out'
        })
      }
    }
  }, [activePanel, panelId, object])

  return <primitive ref={objectRef} object={object} {...handlers} />
}

InteractiveObject.propTypes = {
  object: PropTypes.instanceOf(THREE.Object3D).isRequired,
  panelId: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  onOpenPanel: PropTypes.func.isRequired,
  onHoverLabel: PropTypes.func.isRequired,
  hoveredPanel: PropTypes.string,
  activePanel: PropTypes.string,
}

InteractiveObject.defaultProps = {
  hoveredPanel: null,
  activePanel: null,
}

function CameraController({ activePanel }) {
  const controlsRef = useRef(null)
  useCamera(activePanel, controlsRef)
  return (
    <OrbitControls
      ref={controlsRef}
      target={CAMERA.defaultTarget}
      enableDamping
      dampingFactor={0.05}
      enablePan={false}
      minDistance={5}
      maxDistance={20}
      minPolarAngle={10 * (Math.PI / 180)}
      maxPolarAngle={75 * (Math.PI / 180)}
      rotateSpeed={0.4}
      enabled={!activePanel}
    />
  )
}

CameraController.propTypes = {
  activePanel: PropTypes.string,
}

CameraController.defaultProps = {
  activePanel: null,
}

function SceneContent({ beat, activePanel, onOpenPanel, onHoverLabel, hoveredPanel }) {
  const { isLight } = useTheme()
  
  const objects = useMemo(() => ({
    vault: createVaultDoor(isLight),
    savings: createPiggyBank(isLight),
    expenses: createWallet(isLight),
  }), [isLight])

  // Assemble objects in Beat 4
  useEffect(() => {
    if (beat === 3) {
      // Staggered assemble scales
      gsap.to(objects.vault.scale, {
        x: OBJECTS.vault.scale,
        y: OBJECTS.vault.scale,
        z: OBJECTS.vault.scale,
        duration: 1.0,
        ease: 'back.out(1.2)'
      })
      gsap.to(objects.savings.scale, {
        x: OBJECTS.savings.scale,
        y: OBJECTS.savings.scale,
        z: OBJECTS.savings.scale,
        duration: 1.0,
        delay: 0.3,
        ease: 'back.out(1.2)'
      })
      gsap.to(objects.expenses.scale, {
        x: OBJECTS.expenses.scale,
        y: OBJECTS.expenses.scale,
        z: OBJECTS.expenses.scale,
        duration: 1.0,
        delay: 0.6,
        ease: 'back.out(1.2)'
      })
    } else if (beat < 3) {
      // Kept tiny during beats 1-2
      objects.vault.scale.setScalar(0.001)
      objects.savings.scale.setScalar(0.001)
      objects.expenses.scale.setScalar(0.001)
    } else {
      // In case intro skipped
      objects.vault.scale.setScalar(OBJECTS.vault.scale)
      objects.savings.scale.setScalar(OBJECTS.savings.scale)
      objects.expenses.scale.setScalar(OBJECTS.expenses.scale)
    }
  }, [beat, objects])

  // Clean up objects on unmount
  useEffect(() => {
    return () => {
      Object.values(objects).forEach((obj) => {
        if (obj.parent) {
          obj.parent.remove(obj)
        }
        disposeObject3D(obj)
      })
    }
  }, [objects])

  useFrame((state) => {
    const time = state.clock.elapsedTime

    // 1. Vault Dial continuous rotation
    const dial = objects.vault.getObjectByName('dial')
    if (dial) {
      dial.rotation.y = time * 0.3
    }

    // 2. Vault Door very slow rotation on Z and face shader updates
    const door = objects.vault.getObjectByName('door')
    if (door) {
      door.rotation.z = time * 0.008
      const face = door.getObjectByName('face')
      if (face && face.material.uniforms) {
        face.material.uniforms.uTime.value = time
        face.material.uniforms.uPulse.value = Math.sin(time * 2.0) * 0.5 + 0.5
      }
    }

    // 3. Piggy Bank continuous bob and rock
    const piggyModel = objects.savings.getObjectByName('model')
    if (piggyModel) {
      piggyModel.position.y = Math.sin(time * 2.5) * 0.12 + 0.16
      piggyModel.rotation.z = Math.sin(time * 2.0) * 0.03
    }
    // Orbiting Coin
    const coinOrbit = objects.savings.getObjectByName('orbit')
    if (coinOrbit) {
      coinOrbit.rotation.y = time * 0.8
      coinOrbit.rotation.z = time * 0.4
    }

    // 4. Wallet continuous bob and tilt
    const walletModel = objects.expenses.getObjectByName('model')
    if (walletModel) {
      walletModel.position.y = Math.sin(time * 1.9) * 0.08
      walletModel.rotation.x = Math.sin(time * 1.2) * 0.04
    }
  })

  return (
    <>
      <SceneLighting activePanel={activePanel} hoveredPanel={hoveredPanel} />
      <SceneEnvironment beat={beat} />

      {/* Particle condensation wrappers for Beat 4 */}
      <CondensationParticles center={OBJECTS.vault.position} color={isLight ? '#0d9488' : '#00f5d4'} active={beat === 3} />
      <CondensationParticles center={OBJECTS.savings.position} color="#ffd166" active={beat === 3} />
      <CondensationParticles center={OBJECTS.expenses.position} color="#ef476f" active={beat === 3} />

      {Object.entries(objects).map(([panelId, object]) => (
        <InteractiveObject
          key={panelId}
          object={object}
          panelId={panelId}
          label={OBJECTS[panelId].label}
          onOpenPanel={onOpenPanel}
          onHoverLabel={onHoverLabel}
          hoveredPanel={hoveredPanel}
          activePanel={activePanel}
        />
      ))}
      <CameraController activePanel={activePanel} />
    </>
  )
}

SceneContent.propTypes = {
  beat: PropTypes.number.isRequired,
  activePanel: PropTypes.string,
  onOpenPanel: PropTypes.func.isRequired,
  onHoverLabel: PropTypes.func.isRequired,
  hoveredPanel: PropTypes.string,
}

SceneContent.defaultProps = {
  activePanel: null,
  hoveredPanel: null,
}

export const SceneCanvas = memo(function SceneCanvas({ beat, activePanel, onOpenPanel, onHoverLabel }) {
  const { isMobile, frameloop } = useThreeScene()
  const lastRaycast = useRef(0)
  const [hoveredPanel, setHoveredPanel] = useState(null)

  const compute = useCallback((event, state) => {
    const now = performance.now()
    if (now - lastRaycast.current < RAYCAST_INTERVAL_MS) return
    lastRaycast.current = now
    const bounds = state.gl.domElement.getBoundingClientRect()
    state.pointer.set(
      ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
      -((event.clientY - bounds.top) / bounds.height) * 2 + 1,
    )
    state.raycaster.setFromCamera(state.pointer, state.camera)
  }, [])

  // Override hover labels to capture hovered panel key
  const handleHoverLabel = useCallback((label) => {
    onHoverLabel(label)
    if (label.includes('Vault')) {
      setHoveredPanel('vault')
    } else if (label.includes('Savings')) {
      setHoveredPanel('savings')
    } else if (label.includes('Expenses')) {
      setHoveredPanel('expenses')
    } else {
      setHoveredPanel(null)
    }
  }, [onHoverLabel])

  return (
    <div className="scene-canvas">
      <Canvas
        frameloop={frameloop}
        dpr={[1, MAX_PIXEL_RATIO]}
        shadows={{ type: THREE.PCFSoftShadowMap }}
        camera={{
          position: CAMERA.defaultPosition,
          fov: CAMERA.fov,
          near: CAMERA.near,
          far: CAMERA.far,
        }}
        gl={{
          antialias: !isMobile,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        events={(state) => ({ ...createEvents(state), compute })}
        onCreated={({ gl, camera, size }) => {
          gl.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO))
          gl.setSize(size.width, size.height, false)
          gl.setClearColor(0x000000, 0)
          gl.shadowMap.type = THREE.PCFSoftShadowMap
          gl.domElement.style.cursor = 'none'
          camera.aspect = size.width / size.height
          camera.updateProjectionMatrix()
        }}
      >
        <SceneContent
          beat={beat}
          activePanel={activePanel}
          onOpenPanel={onOpenPanel}
          onHoverLabel={handleHoverLabel}
          hoveredPanel={hoveredPanel}
        />
      </Canvas>
    </div>
  )
})

SceneCanvas.propTypes = {
  beat: PropTypes.number.isRequired,
  activePanel: PropTypes.string,
  onOpenPanel: PropTypes.func.isRequired,
  onHoverLabel: PropTypes.func.isRequired,
}

SceneCanvas.defaultProps = {
  activePanel: null,
}
