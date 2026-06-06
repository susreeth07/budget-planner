let context = null
let muted = true

function getContext() {
  if (context) return context
  const AudioContextClass = window.AudioContext || window.webkitAudioContext
  if (!AudioContextClass) return null
  context = new AudioContextClass()
  return context
}

function tone(frequency, duration, gainValue = 0.035) {
  if (muted) return
  const audioContext = getContext()
  if (!audioContext) return
  void audioContext.resume().then(() => {
    const oscillator = audioContext.createOscillator()
    const gain = audioContext.createGain()
    oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime)
    gain.gain.setValueAtTime(gainValue, audioContext.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration)
    oscillator.connect(gain)
    gain.connect(audioContext.destination)
    oscillator.start()
    oscillator.stop(audioContext.currentTime + duration)
  }).catch(() => {})
}

export const audioSystem = {
  getIsMuted: () => muted,
  toggleMute: () => {
    muted = !muted
    if (!muted) tone(660, 0.08)
    return muted
  },
  playClick: () => tone(240, 0.05),
  playWhoosh: () => tone(520, 0.14),
  playPing: () => tone(980, 0.18),
}
