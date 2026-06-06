import * as THREE from 'three'

/**
 * Disposes geometries, materials, and textures owned by an Object3D.
 * @param {THREE.Object3D | null | undefined} root
 */
export function disposeObject3D(root) {
  if (!root) return
  const uniqueGeometries = new Set()
  const uniqueMaterials = new Set()
  const uniqueTextures = new Set()

  root.traverse((child) => {
    if (child.geometry) {
      uniqueGeometries.add(child.geometry)
    }
    if (child.material) {
      if (Array.isArray(child.material)) {
        child.material.forEach((mat) => {
          if (mat) uniqueMaterials.add(mat)
        })
      } else {
        uniqueMaterials.add(child.material)
      }
    }
  })

  uniqueGeometries.forEach((geom) => {
    geom.dispose()
  })

  uniqueMaterials.forEach((mat) => {
    Object.values(mat).forEach((val) => {
      if (val && val.isTexture) {
        uniqueTextures.add(val)
      }
    })
    mat.dispose()
  })

  uniqueTextures.forEach((tex) => {
    tex.dispose()
  })
}

/**
 * Applies the scene-wide culling and shadow policy.
 * @param {THREE.Object3D} root
 * @param {boolean} castsVaultShadow
 */
export function configureObject(root, castsVaultShadow = false) {
  root.traverse((child) => {
    child.frustumCulled = true
    if (child.isMesh || child.isInstancedMesh) {
      child.castShadow = castsVaultShadow
      child.receiveShadow = false
    }
  })
}
