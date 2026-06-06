import * as THREE from 'three'
import { COLORS, OBJECTS } from '../../constants/scene'
import { configureObject } from '../../utils/three-utils'

function standardMaterial(color, options = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    metalness: 0.72,
    roughness: 0.24,
    ...options,
  })
}

function physicalMaterial(color, options = {}) {
  return new THREE.MeshPhysicalMaterial({
    color,
    metalness: 0.7,
    roughness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    reflectivity: 0.8,
    ...options,
  })
}

function addMesh(group, geometry, material, position = [0, 0, 0], rotation = [0, 0, 0]) {
  const mesh = new THREE.Mesh(geometry, material)
  mesh.position.set(...position)
  mesh.rotation.set(...rotation)
  group.add(mesh)
  return mesh
}

// Generate repeating carbon fiber diagonal weave canvas texture on the fly
function createCarbonFiberTexture() {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = 16
  canvas.height = 16
  const ctx = canvas.getContext('2d')
  
  ctx.fillStyle = '#06070a'
  ctx.fillRect(0, 0, 16, 16)
  
  ctx.fillStyle = '#141822'
  ctx.beginPath()
  ctx.moveTo(0, 4)
  ctx.lineTo(4, 0)
  ctx.lineTo(8, 0)
  ctx.lineTo(0, 8)
  ctx.fill()
  
  ctx.beginPath()
  ctx.moveTo(8, 16)
  ctx.lineTo(16, 8)
  ctx.lineTo(16, 12)
  ctx.lineTo(12, 16)
  ctx.fill()
  
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(6, 6)
  return texture
}

export const vaultFaceShader = {
  uniforms: {
    uTime: { value: 0 },
    uColor: { value: new THREE.Color('#00f5d4') },
    uPulse: { value: 0 }
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform float uTime;
    uniform vec3 uColor;
    uniform float uPulse;
    varying vec2 vUv;

    float hexGrid(vec2 p) {
      vec2 grid = vec2(1.7320508, 1.0);
      vec2 h = grid * 0.5;
      vec2 a = mod(p, grid) - h;
      vec2 b = mod(p + h, grid) - h;
      vec2 g = dot(a, a) < dot(b, b) ? a : b;
      float d = max(abs(g.x * 0.866025 + g.y * 0.5), abs(g.y)) - 0.45;
      return smoothstep(0.015, 0.0, d);
    }

    void main() {
      vec2 p = (vUv - 0.5) * 14.0;
      float grid = hexGrid(p);
      
      vec3 bg = vec3(0.02, 0.035, 0.075);
      vec3 gridCol = uColor * (0.3 + 0.7 * uPulse);
      
      float scanPos = mod(uTime * 0.38, 1.0);
      float scanDist = abs(vUv.y - scanPos);
      float scanLine = smoothstep(0.065, 0.0, scanDist) * 0.6;
      
      vec3 finalColor = mix(bg, gridCol, grid * 0.4);
      finalColor += uColor * scanLine;
      
      gl_FragColor = vec4(finalColor, 1.0);
    }
  `
}

/**
 * Creates the detailed vault door and a simple LOD replacement.
 * @param {boolean} isLight
 * @returns {THREE.LOD}
 */
export function createVaultDoor(isLight = false) {
  const detail = new THREE.Group()
  const doorGroup = new THREE.Group()
  doorGroup.name = 'door'

  const steelColor = isLight ? 0xb0a394 : COLORS.steel
  const darkColor = isLight ? 0x4a3c31 : 0x34465e
  const goldColor = isLight ? 0xe5a93b : COLORS.gold
  const tealColor = isLight ? 0x0d9488 : COLORS.teal

  const outerBezelMaterial = standardMaterial(0x1a1f2e, {
    metalness: 0.95,
    roughness: 0.1,
    emissive: tealColor,
    emissiveIntensity: 0.3
  })
  const steel = standardMaterial(steelColor, { metalness: 1.0, roughness: 0.05 })
  const dark = standardMaterial(darkColor, { metalness: 0.82, roughness: 0.2 })
  const gold = standardMaterial(goldColor, { metalness: 1.0, roughness: 0.02 })
  
  // Layer 4 - Lock Mechanism Face custom shader
  const faceShader = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.clone(vaultFaceShader.uniforms),
    vertexShader: vaultFaceShader.vertexShader,
    fragmentShader: vaultFaceShader.fragmentShader,
  })
  faceShader.uniforms.uColor.value = new THREE.Color(tealColor)

  // Assemble Concentric Layers to doorGroup
  // Layer 1 - Outer Bezel Ring
  addMesh(doorGroup, new THREE.TorusGeometry(1.8, 0.18, 32, 64), outerBezelMaterial)
  // Layer 2 - Security Band
  addMesh(doorGroup, new THREE.TorusGeometry(1.6, 0.08, 16, 64), steel)
  // Layer 3 - Inner Ring
  addMesh(doorGroup, new THREE.TorusGeometry(1.3, 0.12, 32, 64), dark)
  // Layer 4 - Face
  const face = addMesh(doorGroup, new THREE.CircleGeometry(1.25, 64), faceShader, [0, 0, 0.02])
  face.name = 'face'

  // Layer 5 - Central Dial
  const dial = new THREE.Group()
  dial.name = 'dial'
  addMesh(dial, new THREE.CylinderGeometry(0.25, 0.25, 0.08, 64), gold, [0, 0, 0.08], [Math.PI / 2, 0, 0])
  const tickGeom = new THREE.BoxGeometry(0.02, 0.08, 0.02)
  addMesh(dial, tickGeom, steel, [0, 0.18, 0.12])
  addMesh(dial, tickGeom, steel, [0, -0.18, 0.12])
  addMesh(dial, tickGeom, steel, [0.18, 0, 0.12])
  addMesh(dial, tickGeom, steel, [-0.18, 0, 0.12])
  doorGroup.add(dial)

  // Security Band Bolts
  const boltGeometry = new THREE.CylinderGeometry(0.045, 0.045, 0.14, 10)
  const bolts = new THREE.InstancedMesh(boltGeometry, steel, 8)
  const matrix = new THREE.Matrix4()
  for (let index = 0; index < 8; index += 1) {
    const angle = (index / 8) * Math.PI * 2
    matrix.compose(
      new THREE.Vector3(Math.cos(angle) * 1.6, Math.sin(angle) * 1.6, 0.08),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, angle)),
      new THREE.Vector3(1, 1, 1),
    )
    bolts.setMatrixAt(index, matrix)
  }
  bolts.instanceMatrix.needsUpdate = true
  doorGroup.add(bolts)

  // Layer 6 - Lock Bolts (retracting on hover)
  const locks = new THREE.Group()
  locks.name = 'locks'
  const lockGeom = new THREE.CylinderGeometry(0.06, 0.06, 0.35, 16)
  addMesh(locks, lockGeom, steel, [0, 1.25, 0.05], [Math.PI / 2, 0, 0])
  addMesh(locks, lockGeom, steel, [0, -1.25, 0.05], [Math.PI / 2, 0, 0])
  addMesh(locks, lockGeom, steel, [1.25, 0, 0.05], [Math.PI / 2, 0, Math.PI / 2])
  addMesh(locks, lockGeom, steel, [-1.25, 0, 0.05], [Math.PI / 2, 0, Math.PI / 2])
  doorGroup.add(locks)

  detail.add(doorGroup)

  // Low-poly Simple LOD mesh
  const simple = new THREE.Mesh(
    new THREE.CylinderGeometry(1.82, 1.82, 0.3, 16),
    dark.clone(),
  )
  simple.rotation.x = Math.PI / 2

  const lod = new THREE.LOD()
  lod.addLevel(detail, 0)
  lod.addLevel(simple, 15)
  lod.position.set(...OBJECTS.vault.position)
  lod.scale.setScalar(0.01) // Starts tiny for condensation reveal
  lod.userData.panelId = 'vault'
  lod.userData.targetScale = OBJECTS.vault.scale
  configureObject(lod, true)
  return lod
}

/**
 * Creates the savings piggy bank from reusable geometries.
 * @param {boolean} isLight
 * @returns {THREE.Group}
 */
export function createPiggyBank(isLight = false) {
  const group = new THREE.Group()
  const modelGroup = new THREE.Group()
  modelGroup.name = 'model'

  const roseColor = isLight ? 0xf2b5a0 : 0xe6a0b1
  const goldColor = isLight ? 0xe5a93b : COLORS.gold
  const darkColor = isLight ? 0x2e1f15 : 0x111827

  const rose = physicalMaterial(roseColor, { metalness: 0.7, roughness: 0.15 })
  const gold = physicalMaterial(goldColor, {
    emissive: goldColor,
    emissiveIntensity: 0.35,
  })
  const dark = standardMaterial(darkColor)

  // Body
  addMesh(modelGroup, new THREE.SphereGeometry(0.65, 48, 48), rose, [0, 0.16, 0])
  // Snout
  const snout = addMesh(modelGroup, new THREE.SphereGeometry(0.18, 24, 24), rose, [0.6, 0.18, 0])
  snout.scale.set(1.28, 0.92, 0.92)
  // Coin slot gold edges
  addMesh(modelGroup, new THREE.BoxGeometry(0.04, 0.06, 0.26), gold, [0, 0.81, 0])
  // Inset slot lines
  addMesh(modelGroup, new THREE.BoxGeometry(0.02, 0.08, 0.24), dark, [0, 0.812, 0])

  // Ears
  const earGeom = new THREE.ConeGeometry(0.12, 0.26, 4)
  addMesh(modelGroup, earGeom, rose, [0.32, 0.68, 0.28], [0.2, 0, -0.4])
  addMesh(modelGroup, earGeom, rose, [0.32, 0.68, -0.28], [-0.2, 0, -0.4])

  // Spiral Tail
  const tailPoints = []
  for (let i = 0; i < 24; i++) {
    const angle = (i / 24) * Math.PI * 4
    const rad = 0.08 * (1.0 - i / 24)
    tailPoints.push(new THREE.Vector3(-0.62 - i * 0.006, 0.12 + Math.sin(angle) * rad, Math.cos(angle) * rad))
  }
  const tailCurve = new THREE.CatmullRomCurve3(tailPoints)
  const tailGeom = new THREE.TubeGeometry(tailCurve, 20, 0.02, 8, false)
  addMesh(modelGroup, tailGeom, rose)

  // Shared legs
  const legGeometry = new THREE.CylinderGeometry(0.095, 0.095, 0.28, 16)
  addMesh(modelGroup, legGeometry, rose, [-0.28, -0.42, 0.25])
  addMesh(modelGroup, legGeometry, rose, [-0.28, -0.42, -0.25])
  addMesh(modelGroup, legGeometry, rose, [0.28, -0.42, 0.25])
  addMesh(modelGroup, legGeometry, rose, [0.28, -0.42, -0.25])

  group.add(modelGroup)

  // Orbiting Coin
  const orbitGroup = new THREE.Group()
  orbitGroup.name = 'orbit'
  const coin = addMesh(orbitGroup, new THREE.CylinderGeometry(0.12, 0.12, 0.015, 24), gold, [1.1, 0, 0], [Math.PI / 2, 0, 0])
  coin.name = 'coin'
  group.add(orbitGroup)

  group.position.set(...OBJECTS.savings.position)
  group.scale.setScalar(0.01) // Starts tiny for condensation reveal
  group.userData.panelId = 'savings'
  group.userData.targetScale = OBJECTS.savings.scale
  configureObject(group, false)
  return group
}

/**
 * Creates the expense wallet and card stack.
 * @param {boolean} isLight
 * @returns {THREE.Group}
 */
export function createWallet(isLight = false) {
  const group = new THREE.Group()
  const modelGroup = new THREE.Group()
  modelGroup.name = 'model'

  const leatherColor = isLight ? 0x8b5a2b : 0x0d0f14
  const coralColor = isLight ? 0xd2264c : COLORS.coral
  const tealColor = isLight ? 0x0d9488 : COLORS.teal
  const blueColor = isLight ? 0x2563eb : 0x3a86ff

  const carbonFiber = createCarbonFiberTexture()
  const leather = physicalMaterial(leatherColor, {
    map: carbonFiber,
    metalness: 0.1,
    roughness: 0.42,
  })
  
  const coral = standardMaterial(coralColor, {
    emissive: coralColor,
    emissiveIntensity: 0.25,
  })
  const teal = standardMaterial(tealColor)
  const blue = standardMaterial(blueColor)

  // Bifold closed wallet base / bottom cover
  addMesh(modelGroup, new THREE.BoxGeometry(1.4, 0.05, 0.9), leather, [0, -0.06, 0])

  // Top Lid (opens on hover)
  const lid = new THREE.Group()
  lid.name = 'lid'
  addMesh(lid, new THREE.BoxGeometry(1.4, 0.05, 0.9), leather, [0, 0.025, 0.45])
  
  // Crimson Stitching along the lid border
  const stitchGeom = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.41, 0.06, 0.91))
  const stitchMat = new THREE.LineBasicMaterial({ color: coralColor })
  const stitches = new THREE.LineSegments(stitchGeom, stitchMat)
  stitches.position.set(0, 0.025, 0.45)
  lid.add(stitches)
  modelGroup.add(lid)

  // Card stack fanning out
  const cards = new THREE.Group()
  cards.name = 'cards'
  const cardGeom = new THREE.BoxGeometry(0.9, 0.02, 0.55)
  
  // Three staggered cards fanned in Y/Z
  const card1 = addMesh(cards, cardGeom, coral, [0.1, 0.02, 0.12], [0, 0, 0.08])
  card1.name = 'card1'
  const card2 = addMesh(cards, cardGeom, teal, [-0.06, 0.04, 0.08], [0, 0, -0.04])
  card2.name = 'card2'
  const card3 = addMesh(cards, cardGeom, blue, [0.03, 0.06, 0.04], [0, 0, 0.02])
  card3.name = 'card3'
  modelGroup.add(cards)

  // Gold ring design accent on top
  addMesh(modelGroup, new THREE.TorusGeometry(0.12, 0.02, 8, 32), coral, [0.45, 0.03, 0.3], [Math.PI / 2, 0, 0])

  group.add(modelGroup)

  group.position.set(...OBJECTS.expenses.position)
  group.scale.setScalar(0.01) // Starts tiny for condensation reveal
  group.userData.panelId = 'expenses'
  group.userData.targetScale = OBJECTS.expenses.scale
  configureObject(group, false)
  return group
}
