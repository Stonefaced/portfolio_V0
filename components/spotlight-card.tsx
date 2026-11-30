'use client'

import { useEffect, useState, type MouseEvent, type ReactNode } from 'react'
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'

const TILT_SPRING = { stiffness: 260, damping: 24 }
const MAX_TILT_DEG = 3.5

export function SpotlightCard({
  children,
  className = '',
  enableTilt = false,
  ariaLabel,
}: {
  children: ReactNode
  className?: string
  enableTilt?: boolean
  ariaLabel?: string
}) {
  const reducedMotion = useReducedMotion()
  const [canTilt, setCanTilt] = useState(false)

  const mouseX = useMotionValue(-1000)
  const mouseY = useMotionValue(-1000)
  const rawRotateX = useMotionValue(0)
  const rawRotateY = useMotionValue(0)

  const rotateX = useSpring(rawRotateX, TILT_SPRING)
  const rotateY = useSpring(rawRotateY, TILT_SPRING)

  useEffect(() => {
    if (!enableTilt || reducedMotion) {
      setCanTilt(false)
      return
    }
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches
    setCanTilt(!isCoarsePointer)
  }, [enableTilt, reducedMotion])

  const surfaceGlow = useMotionTemplate`radial-gradient(380px circle at ${mouseX}px ${mouseY}px, rgba(16, 185, 129, 0.10), transparent 80%)`
  const borderMask = useMotionTemplate`radial-gradient(240px circle at ${mouseX}px ${mouseY}px, #000 0%, transparent 75%)`

  function handleMouseMove(event: MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    mouseX.set(x)
    mouseY.set(y)

    if (canTilt && rect.width > 0 && rect.height > 0) {
      const normalizedX = x / rect.width - 0.5
      const normalizedY = y / rect.height - 0.5
      rawRotateX.set(Math.max(-MAX_TILT_DEG, Math.min(MAX_TILT_DEG, -normalizedY * (MAX_TILT_DEG * 2))))
      rawRotateY.set(Math.max(-MAX_TILT_DEG, Math.min(MAX_TILT_DEG, normalizedX * (MAX_TILT_DEG * 2))))
    }
  }

  function handleMouseLeave() {
    rawRotateX.set(0)
    rawRotateY.set(0)
  }

  return (
    <motion.div
      aria-label={ariaLabel}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`group relative overflow-hidden rounded-2xl border border-[#222229] bg-[#101014] ${className}`}
      style={
        canTilt
          ? {
              rotateX,
              rotateY,
              transformPerspective: 1000,
              willChange: 'transform',
            }
          : undefined
      }
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: surfaceGlow }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px rounded-[inherit] border border-[rgba(16,185,129,0.32)] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ maskImage: borderMask, WebkitMaskImage: borderMask }}
      />
      {children}
    </motion.div>
  )
}
