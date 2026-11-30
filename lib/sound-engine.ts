let sharedAudioContext: AudioContext | null = null

function getAudioContext(createIfMissing = false): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!sharedAudioContext && createIfMissing) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return null
    try {
      sharedAudioContext = new AudioCtx()
    } catch {
      return null
    }
  }
  return sharedAudioContext
}

export function unlockAudioContext() {
  const ctx = getAudioContext(true)
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(() => {})
  }
}

export function playTickSound() {
  const ctx = getAudioContext(false)
  if (!ctx || ctx.state !== 'running') return

  try {
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const filter = ctx.createBiquadFilter()
    const gain = ctx.createGain()

    osc.type = 'triangle'
    osc.frequency.setValueAtTime(1100, now)
    osc.frequency.exponentialRampToValueAtTime(600, now + 0.018)

    filter.type = 'highpass'
    filter.frequency.setValueAtTime(500, now)

    gain.gain.setValueAtTime(0.035, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018)

    osc.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)

    osc.start(now)
    osc.stop(now + 0.019)
  } catch {
    // Ignore audio synthesis errors.
  }
}

export function playClickSound() {
  const ctx = getAudioContext(false)
  if (!ctx || ctx.state !== 'running') return

  try {
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(320, now)
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.035)

    gain.gain.setValueAtTime(0.055, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start(now)
    osc.stop(now + 0.036)
  } catch {
    // Ignore audio synthesis errors.
  }
}

export function playSnakeNodeSound(mode: 'eat' | 'restore') {
  const ctx = getAudioContext(false)
  if (!ctx || ctx.state !== 'running') return

  try {
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = mode === 'eat' ? 'triangle' : 'sine'
    if (mode === 'eat') {
      osc.frequency.setValueAtTime(520, now)
      osc.frequency.exponentialRampToValueAtTime(780, now + 0.055)
    } else {
      osc.frequency.setValueAtTime(660, now)
      osc.frequency.exponentialRampToValueAtTime(440, now + 0.055)
    }

    gain.gain.setValueAtTime(0.04, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start(now)
    osc.stop(now + 0.056)
  } catch {
    // Ignore audio synthesis errors.
  }
}
