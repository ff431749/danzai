import confetti from 'canvas-confetti'

const PALETTE = ['#FF9EAA', '#FFD27D', '#9AD7F7', '#B8E6CF', '#CBBFF5', '#FFF1B8']

let cachedShapes: confetti.Shape[] | null = null

function getShapes(): confetti.Shape[] {
  if (cachedShapes) return cachedShapes
  try {
    cachedShapes = [
      confetti.shapeFromText({ text: '★', scalar: 2.4, color: '#FFD27D' }),
      confetti.shapeFromText({ text: '★', scalar: 2.0, color: '#FF9EAA' })
    ]
  } catch {
    cachedShapes = []
  }
  return cachedShapes
}

export function celebrate(): void {
  const stars = getShapes()
  const baseOptions: confetti.Options = {
    colors: PALETTE,
    disableForReducedMotion: true,
    zIndex: 80
  }

  confetti({
    ...baseOptions,
    particleCount: 90,
    spread: 78,
    startVelocity: 46,
    origin: { x: 0.5, y: 0.46 },
    scalar: 1.05,
    ticks: 190,
    shapes: stars.length > 0 ? [...stars, 'circle', 'square'] : undefined
  })

  window.setTimeout(() => {
    confetti({
      ...baseOptions,
      particleCount: 46,
      angle: 60,
      spread: 62,
      startVelocity: 52,
      origin: { x: -0.02, y: 0.78 }
    })
    confetti({
      ...baseOptions,
      particleCount: 46,
      angle: 120,
      spread: 62,
      startVelocity: 52,
      origin: { x: 1.02, y: 0.78 }
    })
  }, 180)
}
