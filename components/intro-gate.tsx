'use client'

import { useEffect, useRef, useState, type AriaRole, type ReactNode, type PointerEvent as ReactPointerEvent } from 'react'

const INTRO_SEEN_KEY = 'asish-portfolio-intro-seen'
const HOLD_DURATION = 1200

type IntroParticle = { x: number; y: number; vx: number; vy: number; radius: number; emerald: boolean; phase: number }

export function IntroGate() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const holdingRef = useRef(false)
  const progressRef = useRef(0)
  const exitTimerRef = useRef<number | null>(null)
  const focusReturnRef = useRef<HTMLElement | null>(null)
  const [visible, setVisible] = useState(true)
  const [holding, setHolding] = useState(false)
  const [progress, setProgress] = useState(0)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    try {
      // Removed sessionStorage gating; intro will replay on full reload
    } catch {
      setVisible(true)
    }
  }, [])

  useEffect(() => {
    const site = document.querySelector<HTMLElement>('.ambient-site-content')
    if (!site) return
    site.inert = visible
    if (visible) site.setAttribute('aria-hidden', 'true')
    else site.removeAttribute('aria-hidden')
    return () => {
      site.inert = false
      site.removeAttribute('aria-hidden')
    }
  }, [visible])

  useEffect(() => {
    if (!visible || leaving) return
    const frame = window.requestAnimationFrame(() => document.querySelector<HTMLButtonElement>('.intro-hold-button')?.focus())
    return () => window.cancelAnimationFrame(frame)
  }, [visible, leaving])

  function updateProgress(value: number) {
    progressRef.current = value
    setProgress(value)
  }

  function beginHold() {
    if (!visible || leaving || holdingRef.current) return
    holdingRef.current = true
    setHolding(true)
  }

  function resetHold() {
    if (!holdingRef.current) return
    holdingRef.current = false
    setHolding(false)
    updateProgress(0)
  }

  function finishEntry() {
    if (leaving) return
    try {
      // Removed sessionStorage write; state persists in component across navigation
    } catch {
      // The intro still completes for this page session if storage is blocked.
    }
    holdingRef.current = false
    setHolding(false)
    updateProgress(1)
    document.querySelector<HTMLElement>('.ambient-site-content')?.classList.add('is-intro-entering')
    setLeaving(true)
    exitTimerRef.current = window.setTimeout(() => {
      setVisible(false)
      document.querySelector<HTMLElement>('.ambient-site-content')?.classList.remove('is-intro-entering')
      window.scrollTo({ top: 0, behavior: 'instant' })
      window.requestAnimationFrame(() => (focusReturnRef.current ?? document.querySelector<HTMLElement>('.wordmark'))?.focus())
    }, 1050)
  }

  function replay() {
    if (visible) return
    focusReturnRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    document.querySelector<HTMLElement>('.ambient-site-content')?.classList.remove('is-intro-entering')
    updateProgress(0)
    setLeaving(false)
    setVisible(true)
    try {
      // Removed sessionStorage write; state persists in component across navigation
    } catch {
      // The in-memory replay still works when storage is blocked.
    }
  }

  useEffect(() => {
    function handleReplay() {
      replay()
    }
    window.addEventListener('portfolio:replay-intro', handleReplay)
    return () => window.removeEventListener('portfolio:replay-intro', handleReplay)
  }, [visible])

  useEffect(() => {
    if (!visible) return
    function handleKeyDown(event: globalThis.KeyboardEvent) {
      if (event.code === 'Space' && !event.repeat) {
        event.preventDefault()
        beginHold()
      } else if (event.key === 'Escape') {
        event.preventDefault()
        finishEntry()
      }
    }
    function handleKeyUp(event: globalThis.KeyboardEvent) {
      if (event.code === 'Space') {
        event.preventDefault()
        resetHold()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [visible])

  useEffect(() => {
    if (!visible || !holding) return
    const startedAt = performance.now()
    let frame = 0
    function tick(now: number) {
      const next = Math.min(1, (now - startedAt) / HOLD_DURATION)
      updateProgress(next)
      if (next >= 1) {
        finishEntry()
        return
      }
      frame = window.requestAnimationFrame(tick)
    }
    frame = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(frame)
  }, [visible, holding])

  useEffect(() => {
    if (!visible) return
    const canvasRefElement = canvasRef.current
    if (!canvasRefElement) return
    const contextRef = canvasRefElement.getContext('2d')
    if (!contextRef) return
    const canvas: HTMLCanvasElement = canvasRefElement
    const context: CanvasRenderingContext2D = contextRef
    let width = 0
    let height = 0
    let frame = 0
    let previousTime = 0
    let particles: IntroParticle[] = []
    const pointer = { x: -1000, y: -1000 }
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    function resize() {
      const scale = Math.min(window.devicePixelRatio || 1, 1.5)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.round(width * scale)
      canvas.height = Math.round(height * scale)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      context.setTransform(scale, 0, 0, scale, 0, 0)
      const count = Math.min(68, Math.max(34, Math.round(width * height / 23000)))
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        radius: 0.8 + Math.random() * 1.8,
        emerald: Math.random() > 0.42,
        phase: Math.random() * Math.PI * 2,
      }))
    }

    function draw(time: number) {
      const delta = previousTime ? Math.min(32, time - previousTime) / 16.67 : 1
      previousTime = time
      context.clearRect(0, 0, width, height)
      const pull = holdingRef.current ? 1 : -0.78
      const acceleration = holdingRef.current ? 0.0055 + progressRef.current * 0.012 : 0.006
      for (const particle of particles) {
        const dx = pointer.x - particle.x
        const dy = pointer.y - particle.y
        const distance = Math.max(1, Math.hypot(dx, dy))
        const influence = Math.max(0, 1 - distance / 205) * pull
        particle.vx += (dx / distance) * influence * acceleration * delta
        particle.vy += (dy / distance) * influence * acceleration * delta
        particle.vx = Math.max(-1.4, Math.min(1.4, particle.vx * 0.985))
        particle.vy = Math.max(-1.4, Math.min(1.4, particle.vy * 0.985))
        particle.x += particle.vx * delta
        particle.y += particle.vy * delta
        if (particle.x < -12) particle.x = width + 12
        if (particle.x > width + 12) particle.x = -12
        if (particle.y < -12) particle.y = height + 12
        if (particle.y > height + 12) particle.y = -12
        const alpha = 0.24 + (Math.sin(time * 0.001 + particle.phase) + 1) * 0.12
        context.beginPath()
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2)
        context.fillStyle = particle.emerald ? `rgba(16,185,129,${alpha})` : `rgba(161,161,170,${alpha * 0.72})`
        context.fill()
      }
      if (!reducedMotion) frame = window.requestAnimationFrame(draw)
    }

    function trackPointer(event: globalThis.PointerEvent) {
      pointer.x = event.clientX
      pointer.y = event.clientY
    }
    function clearPointer() {
      pointer.x = -1000
      pointer.y = -1000
    }

    resize()
    draw(performance.now())
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', trackPointer, { passive: true })
    window.addEventListener('pointerleave', clearPointer)
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', trackPointer)
      window.removeEventListener('pointerleave', clearPointer)
      context.clearRect(0, 0, width, height)
    }
  }, [visible])

  if (!visible) return null

  const status = progress >= 0.88 ? 'READY' : progress >= 0.34 ? 'SYNCING GITHUB...' : 'MOUNTING REPOS...'
  const circumference = 2 * Math.PI * 68

  function skip() {
    holdingRef.current = false
    setHolding(false)
    finishEntry()
  }

  function pointerDown(event: ReactPointerEvent<HTMLButtonElement>) {
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    beginHold()
  }

  function pointerUp(event: ReactPointerEvent<HTMLButtonElement>) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
    if (progressRef.current >= 1) return
    resetHold()
  }

  return <div className={`intro-overlay${leaving ? ' is-leaving' : ''}`} onKeyDown={(event) => { if (event.key !== 'Tab') return; const focusables = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled])')); if (!focusables.length) return; const first = focusables[0]; const last = focusables[focusables.length - 1]; if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() } }}>
    <canvas ref={canvasRef} className="intro-particle-canvas" aria-hidden="true"/>
    <div className="intro-content" role="dialog" aria-modal="true" aria-labelledby="intro-title" aria-describedby="intro-instructions">
      <div className="intro-eyebrow"><span className="intro-live-dot"/> KIIT CSE · CLASS OF 2029</div>
      <h1 className="intro-title" id="intro-title"><span>ASISH KUMAR PATRO</span><span className="intro-handle">// @STONEFACED</span></h1>
      <p className="intro-status" aria-live="polite">{status}</p>
      <button className={`intro-hold-button${holding ? ' is-holding' : ''}`} type="button" onPointerDown={pointerDown} onPointerUp={pointerUp} onPointerCancel={resetHold} onContextMenu={(event) => event.preventDefault()} aria-label="Hold to enter the portfolio" aria-describedby="intro-instructions">
        <svg className="intro-progress-ring" viewBox="0 0 160 160" aria-hidden="true">
          <circle className="intro-ring-track" cx="80" cy="80" r="68"/>
          <circle className="intro-ring-progress" cx="80" cy="80" r="68" style={{ strokeDasharray: `${circumference * progress} ${circumference}`, strokeDashoffset: 0 }}/>
        </svg>
        <span className="intro-hold-label">Hold Spacebar<br/>or Click &amp; Hold<br/>to Boot</span>
      </button>
      <p className="intro-instructions" id="intro-instructions">A short pause before the build.</p>
    </div>
    <button className="intro-skip-button" type="button" onClick={skip}>Skip intro <span aria-hidden="true">→</span></button>
  </div>
}

export function ReplayIntroButton({ className = '', onReplay, role, tabIndex }: { className?: string; onReplay?: () => void; role?: AriaRole; tabIndex?: number }) {
  return <button className={className} type="button" role={role} tabIndex={tabIndex} onClick={() => { window.dispatchEvent(new Event('portfolio:replay-intro')); onReplay?.() }}>Replay intro</button>
}
