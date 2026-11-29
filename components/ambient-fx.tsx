'use client'

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'

type AmbientFxContextValue = { enabled: boolean; toggle: () => void }
type Particle = { x: number; y: number; vx: number; vy: number; radius: number; emerald: boolean; phase: number }

const AmbientFxContext = createContext<AmbientFxContextValue | null>(null)

export function AmbientFxProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(true)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return
    if (!enabled) {
      context.setTransform(1, 0, 0, 1, 0, 0)
      context.clearRect(0, 0, canvas.width, canvas.height)
      return
    }

    let width = 0
    let height = 0
    let frame = 0
    let previousTime = 0
    let particles: Particle[] = []
    const pointer = { x: -1000, y: -1000 }
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    function resize() {
      if (!canvas || !context) return
      const scale = Math.min(window.devicePixelRatio || 1, 1.5)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.round(width * scale)
      canvas.height = Math.round(height * scale)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      context.setTransform(scale, 0, 0, scale, 0, 0)
      const count = Math.min(58, Math.max(28, Math.round(width * height / 30000)))
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.12,
        vy: (Math.random() - 0.5) * 0.12,
        radius: 0.7 + Math.random() * 1.4,
        emerald: Math.random() > 0.42,
        phase: Math.random() * Math.PI * 2,
      }))
    }

    function draw(time: number) {
      if (!context) return
      const delta = previousTime ? Math.min(32, time - previousTime) / 16.67 : 1
      previousTime = time
      context.clearRect(0, 0, width, height)

      for (const particle of particles) {
        const dx = pointer.x - particle.x
        const dy = pointer.y - particle.y
        const distance = Math.max(1, Math.hypot(dx, dy))
        const influence = Math.max(0, 1 - distance / 170)
        particle.vx += (dx / distance) * influence * 0.0012 * delta
        particle.vy += (dy / distance) * influence * 0.0012 * delta
        particle.vx *= 0.994
        particle.vy *= 0.994
        particle.x += particle.vx * delta
        particle.y += particle.vy * delta
        if (particle.x < -8) particle.x = width + 8
        if (particle.x > width + 8) particle.x = -8
        if (particle.y < -8) particle.y = height + 8
        if (particle.y > height + 8) particle.y = -8
        const opacity = 0.2 + (Math.sin(time * 0.00035 + particle.phase) + 1) * 0.09
        context.beginPath()
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2)
        context.fillStyle = particle.emerald ? `rgba(16,185,129,${opacity})` : `rgba(161,161,170,${opacity * 0.68})`
        context.fill()
      }

      if (!reducedMotion) frame = window.requestAnimationFrame(draw)
    }

    function trackPointer(event: PointerEvent) {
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
  }, [enabled])

  const value = { enabled, toggle: () => setEnabled((current) => !current) }
  return <AmbientFxContext.Provider value={value}><div className="ambient-scene"><canvas ref={canvasRef} className={`ambient-canvas${enabled ? ' is-enabled' : ''}`} aria-hidden="true"/><div className="ambient-content">{children}</div></div></AmbientFxContext.Provider>
}

export function AmbientFxToggle() {
  const ambientFx = useContext(AmbientFxContext)
  if (!ambientFx) return null
  return <button type="button" className="fx-toggle" aria-label={`Turn ambient background ${ambientFx.enabled ? 'off' : 'on'}`} aria-pressed={ambientFx.enabled} onClick={ambientFx.toggle}>FX: <span>{ambientFx.enabled ? 'On' : 'Off'}</span><i/></button>
}
