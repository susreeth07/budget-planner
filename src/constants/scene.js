export const MOBILE_BREAKPOINT = 768
export const MAX_PIXEL_RATIO = 1.5
export const RAYCAST_INTERVAL_MS = 16

export const CAMERA = {
  defaultPosition: [0, 4.5, 12],
  defaultTarget: [0, 1.5, 0],
  fov: 52,
  near: 0.1,
  far: 100,
  focus: {
    vault: { position: [0, 3, 6], target: [0, 1.75, -2.3] },
    savings: { position: [-4, 3, 7], target: [-2.6, 0.85, 0.8] },
    expenses: { position: [4, 3, 7], target: [2.6, 0.9, 0.8] },
  },
}

export const OBJECTS = {
  vault: { position: [0, 1.75, -2.3], scale: 1.45, label: 'Vault and investments' },
  savings: { position: [-2.6, 0.85, 0.8], scale: 1.45, label: 'Savings' },
  expenses: { position: [2.6, 0.9, 0.8], scale: 2.1, label: 'Expenses' },
}

export const COLORS = {
  teal: 0x00f5d4,
  gold: 0xffd166,
  coral: 0xef476f,
  dark: 0x050812,
  steel: 0x9aa8b8,
}
