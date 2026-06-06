import { memo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import PropTypes from 'prop-types'

export const SceneLighting = memo(function SceneLighting({ activePanel, hoveredPanel }) {
  const goldSpotRef = useRef(null)
  const goldPointRef = useRef(null)
  
  const tealSpotRef = useRef(null)
  const tealPointRef = useRef(null)
  
  const coralSpotRef = useRef(null)
  const coralPointRef = useRef(null)
  
  const rimLightRef = useRef(null)

  useFrame((state, delta) => {
    // Delta-independent lerp speed
    const lerpSpeed = Math.min(delta * 7.5, 1.0)

    // Gold light target (Vault Door)
    let targetGoldSpot = 6.0
    let targetGoldPoint = 0.4
    if (activePanel === 'vault') {
      targetGoldSpot = 30.0
      targetGoldPoint = 2.0
    } else if (hoveredPanel === 'vault') {
      targetGoldSpot = 16.0
      targetGoldPoint = 1.2
    }

    // Teal light target (Piggy Bank)
    let targetTealSpot = 5.0
    let targetTealPoint = 0.4
    if (activePanel === 'savings') {
      targetTealSpot = 24.0
      targetTealPoint = 1.8
    } else if (hoveredPanel === 'savings') {
      targetTealSpot = 14.0
      targetTealPoint = 1.2
    }

    // Coral light target (Wallet)
    let targetCoralSpot = 5.0
    let targetCoralPoint = 0.4
    if (activePanel === 'expenses') {
      targetCoralSpot = 24.0
      targetCoralPoint = 1.8
    } else if (hoveredPanel === 'expenses') {
      targetCoralSpot = 14.0
      targetCoralPoint = 1.2
    }

    // Rim light leak target (Behind Vault)
    const targetRim = activePanel === 'vault' ? 12.0 : 0.0

    // Apply smooth lerp
    if (goldSpotRef.current) {
      goldSpotRef.current.intensity += (targetGoldSpot - goldSpotRef.current.intensity) * lerpSpeed
    }
    if (goldPointRef.current) {
      goldPointRef.current.intensity += (targetGoldPoint - goldPointRef.current.intensity) * lerpSpeed
    }
    
    if (tealSpotRef.current) {
      tealSpotRef.current.intensity += (targetTealSpot - tealSpotRef.current.intensity) * lerpSpeed
    }
    if (tealPointRef.current) {
      tealPointRef.current.intensity += (targetTealPoint - tealPointRef.current.intensity) * lerpSpeed
    }
    
    if (coralSpotRef.current) {
      coralSpotRef.current.intensity += (targetCoralSpot - coralSpotRef.current.intensity) * lerpSpeed
    }
    if (coralPointRef.current) {
      coralPointRef.current.intensity += (targetCoralPoint - coralPointRef.current.intensity) * lerpSpeed
    }

    if (rimLightRef.current) {
      rimLightRef.current.intensity += (targetRim - rimLightRef.current.intensity) * lerpSpeed
    }
  })

  return (
    <>
      {/* Base Cinematic Ambient Light */}
      <ambientLight color="#0D1117" intensity={0.3} />

      {/* SpotLight 1: Gold - Vault Door */}
      <spotLight
        ref={goldSpotRef}
        position={[0, 6.5, -2.3]}
        angle={20 * (Math.PI / 180)} // tight 20 degree cone
        penumbra={0.65}
        intensity={6.0}
        color="#ffd166"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0004}
      />
      {/* Gold Uplight under Vault */}
      <pointLight
        ref={goldPointRef}
        position={[0, 0.12, -2.3]}
        color="#ffd166"
        intensity={0.4}
        distance={4.0}
      />

      {/* SpotLight 2: Teal - Piggy Bank */}
      <spotLight
        ref={tealSpotRef}
        position={[-2.6, 6.5, 0.8]}
        angle={25 * (Math.PI / 180)}
        penumbra={0.7}
        intensity={5.0}
        color="#00f5d4"
        castShadow={false}
      />
      {/* Teal Uplight under Piggy */}
      <pointLight
        ref={tealPointRef}
        position={[-2.6, 0.12, 0.8]}
        color="#ffd166"
        intensity={0.4}
        distance={4.0}
      />

      {/* SpotLight 3: Coral - Wallet */}
      <spotLight
        ref={coralSpotRef}
        position={[2.6, 6.5, 0.8]}
        angle={25 * (Math.PI / 180)}
        penumbra={0.7}
        intensity={5.0}
        color="#ef476f"
        castShadow={false}
      />
      {/* Coral Uplight under Wallet */}
      <pointLight
        ref={coralPointRef}
        position={[2.6, 0.12, 0.8]}
        color="#ef476f"
        intensity={0.4}
        distance={4.0}
      />

      {/* Rim light leak behind Vault door */}
      <pointLight
        ref={rimLightRef}
        position={[0, 1.75, -3.2]}
        color="#00f5d4"
        intensity={0}
        distance={8.0}
      />
    </>
  )
})

SceneLighting.propTypes = {
  activePanel: PropTypes.string,
  hoveredPanel: PropTypes.string,
}

SceneLighting.defaultProps = {
  activePanel: null,
  hoveredPanel: null,
}
