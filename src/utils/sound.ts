let audioContext: AudioContext | null = null

function getAudioContext(): AudioContext | null {
  if (typeof AudioContext === 'undefined') return null
  if (!audioContext) audioContext = new AudioContext()
  return audioContext
}

function playBell(ac: AudioContext, frequency: number, startTime: number, peak: number): void {
  const fundamental = ac.createOscillator()
  const overtone = ac.createOscillator()
  const fundamentalGain = ac.createGain()
  const overtoneGain = ac.createGain()

  fundamental.type = 'sine'
  fundamental.frequency.value = frequency
  overtone.type = 'triangle'
  overtone.frequency.value = frequency * 2

  fundamentalGain.gain.setValueAtTime(0.0001, startTime)
  fundamentalGain.gain.exponentialRampToValueAtTime(peak, startTime + 0.016)
  fundamentalGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.95)

  overtoneGain.gain.setValueAtTime(0.0001, startTime)
  overtoneGain.gain.exponentialRampToValueAtTime(peak * 0.3, startTime + 0.012)
  overtoneGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.55)

  fundamental.connect(fundamentalGain).connect(ac.destination)
  overtone.connect(overtoneGain).connect(ac.destination)

  fundamental.start(startTime)
  overtone.start(startTime)
  fundamental.stop(startTime + 1)
  overtone.stop(startTime + 1)
}

export function playRevealChime(): void {
  const ac = getAudioContext()
  if (!ac) return
  if (ac.state === 'suspended') void ac.resume()

  const now = ac.currentTime + 0.02
  const notes = [523.25, 659.25, 783.99, 1046.5]
  notes.forEach((frequency, index) => {
    playBell(ac, frequency, now + index * 0.09, 0.15)
  })
}
