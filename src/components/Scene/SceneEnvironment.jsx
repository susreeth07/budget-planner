import { memo, useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { useTheme } from '../../context/ThemeContext'
import { gsap } from 'gsap'
import PropTypes from 'prop-types'

const floorShader = {
  vertexShader: `
    varying vec2 vUv;
    varying vec3 vPosition;
    void main() {
      vUv = uv;
      vPosition = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform float uTime;
    uniform float uRevealProgress;
    uniform vec3 uColor;
    varying vec2 vUv;
    varying vec3 vPosition;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }
    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i + vec2(0.0,0.0)), hash(i + vec2(1.0,0.0)), u.x),
                 mix(mix(hash(i + vec2(0.0,1.0)), hash(i + vec2(1.0,1.0)), u.x), u.y);
    }

    void main() {
      float dist = length(vPosition.xz);
      
      // Radial reveal boundary check
      if (dist > uRevealProgress * 22.0) {
        discard;
      }

      // Concrete base texture
      float n = noise(vPosition.xz * 3.5) * 0.12;
      vec3 concrete = vec3(0.025 + n, 0.045 + n, 0.075 + n);

      // Procedural circuit line traces
      float radial = step(0.978, fract(dist * 0.49)); // rings every 2 units
      vec2 gp = abs(fract(vPosition.xz * 0.28) - 0.5);
      float gridLine = step(0.485, max(gp.x, gp.y));
      float diag = step(0.493, abs((vPosition.x + vPosition.z) * 0.28 - floor((vPosition.x + vPosition.z) * 0.28 + 0.5)));

      float trace = max(radial, max(gridLine, diag));
      float edgeFade = smoothstep(22.0, 0.0, dist);
      float wave = 0.55 + 0.45 * sin(uTime * 1.8 - dist * 0.35);
      
      vec3 traceColor = uColor * trace * wave * edgeFade * 0.8;
      vec3 finalColor = concrete + traceColor;
      
      gl_FragColor = vec4(finalColor, 1.0);
    }
  `
}

export const SceneEnvironment = memo(function SceneEnvironment({ beat }) {
  const { isLight } = useTheme()
  const floorMatRef = useRef(null)

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uRevealProgress: { value: 0 },
    uColor: { value: new THREE.Color(isLight ? '#0d9488' : '#00f5d4') }
  }), [isLight])

  // Radial reveal animation in Beat 3
  useEffect(() => {
    if (beat >= 2) {
      gsap.to(uniforms.uRevealProgress, {
        value: 1.0,
        duration: 1.8,
        ease: 'power3.out'
      })
    } else {
      uniforms.uRevealProgress.value = 0.0
    }
  }, [beat, uniforms])

  useFrame((state) => {
    uniforms.uTime.value = state.clock.elapsedTime
  })

  // Colors based on Light/Dark theme
  const obsidianColor = isLight ? '#dce3ea' : '#04070e'
  const accentColor = isLight ? '#0d9488' : '#00f5d4'

  return (
    <group>
      {/* Curved Obsidian Back Wall */}
      <mesh position={[0, 2.5, -4.5]} rotation={[0, 0, 0]}>
        <cylinderGeometry args={[11.5, 11.5, 5.2, 32, 1, true, -Math.PI / 3, Math.PI * 2 / 3]} />
        <meshStandardMaterial
          color={obsidianColor}
          roughness={0.75}
          metalness={0.4}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Hexagonal Raised Platform for Vault Door */}
      <mesh position={[0, 0.07, -2.3]} rotation={[0, Math.PI / 6, 0]}>
        <cylinderGeometry args={[2.0, 2.1, 0.14, 6]} />
        <meshStandardMaterial
          color={isLight ? '#cbd5e1' : '#1e293b'}
          metalness={0.9}
          roughness={0.15}
          emissive={accentColor}
          emissiveIntensity={0.24}
        />
      </mesh>

      {/* Left Alcove Circular Inset (Piggy Bank) */}
      <mesh position={[-2.6, 0.02, 0.8]} rotation={[0, 0, 0]}>
        <cylinderGeometry args={[0.9, 0.92, 0.03, 32]} />
        <meshStandardMaterial
          color={isLight ? '#fef08a' : '#1e1b4b'}
          metalness={0.8}
          roughness={0.25}
          emissive="#ffd166"
          emissiveIntensity={isLight ? 0.35 : 0.5}
        />
      </mesh>

      {/* Right Alcove Circular Inset (Wallet) */}
      <mesh position={[2.6, 0.02, 0.8]} rotation={[0, 0, 0]}>
        <cylinderGeometry args={[0.9, 0.92, 0.03, 32]} />
        <meshStandardMaterial
          color={isLight ? '#fecdd3' : '#311018'}
          metalness={0.8}
          roughness={0.25}
          emissive="#ef476f"
          emissiveIntensity={isLight ? 0.35 : 0.5}
        />
      </mesh>

      {/* Laser Conduits / Energy Lines connecting alcoves to central platform */}
      {/* Left Laser Path */}
      <mesh position={[-1.3, 0.02, -0.75]} rotation={[0, -Math.PI / 6, 0]}>
        <boxGeometry args={[0.04, 0.015, 2.65]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={0.82}
        />
      </mesh>

      {/* Right Laser Path */}
      <mesh position={[1.3, 0.02, -0.75]} rotation={[0, Math.PI / 6, 0]}>
        <boxGeometry args={[0.04, 0.015, 2.65]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={0.82}
        />
      </mesh>

      {/* Custom Concrete Shader Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[32, 32]} />
        <shaderMaterial
          ref={floorMatRef}
          vertexShader={floorShader.vertexShader}
          fragmentShader={floorShader.fragmentShader}
          uniforms={uniforms}
          transparent
        />
      </mesh>
    </group>
  )
})

SceneEnvironment.propTypes = {
  beat: PropTypes.number.isRequired,
}
