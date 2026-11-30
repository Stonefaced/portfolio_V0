'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { ArrowDownRight } from 'lucide-react'
import { MemojiVideo } from '@/components/memoji-video'
import { SpotlightCard } from '@/components/spotlight-card'
import type { Project } from '@/lib/portfolio-data'

export function StickyHeroStage({ children }: { children: ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  })

  const smoothProgress = useSpring(scrollYProgress, { stiffness: 140, damping: 24, mass: 0.25 })
  const scale = useTransform(smoothProgress, [0, 1], [1, 0.94])
  const opacity = useTransform(smoothProgress, [0, 1], [1, 0.15])
  const y = useTransform(smoothProgress, [0, 1], [0, -40])
  const gridY = useTransform(smoothProgress, [0, 1], [0, 56])

  if (reducedMotion) {
    return <div>{children}</div>
  }

  return (
    <div ref={containerRef} className="relative min-h-[165vh]">
      <div className="sticky top-14 overflow-hidden pt-2 pb-6">
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            y: gridY,
            backgroundImage:
              'linear-gradient(to right, rgba(34, 34, 41, 0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(34, 34, 41, 0.35) 1px, transparent 1px)',
            backgroundSize: '44px 44px',
            maskImage: 'radial-gradient(ellipse 75% 70% at 50% 35%, black 35%, transparent 100%)',
          }}
        />
        <motion.div style={{ scale, opacity, y, willChange: 'transform, opacity' }}>
          {children}
        </motion.div>
      </div>
    </div>
  )
}

export function FeaturedProjectsRunway({
  items,
  renderCard,
}: {
  items: Project[]
  renderCard: (project: Project, className?: string) => ReactNode
}) {
  const runwayRef = useRef<HTMLDivElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()
  const [maxShift, setMaxShift] = useState(0)
  const [activeIndex, setActiveIndex] = useState(1)

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ['start start', 'end end'],
  })

  const smoothProgress = useSpring(scrollYProgress, { stiffness: 150, damping: 26, mass: 0.25 })
  const x = useTransform(smoothProgress, [0, 1], [0, -maxShift])

  useEffect(() => {
    function measure() {
      const viewport = viewportRef.current
      const track = trackRef.current
      if (!viewport || !track) return
      setMaxShift(Math.max(0, track.scrollWidth - viewport.clientWidth))
    }

    measure()
    const observer = new ResizeObserver(measure)
    if (viewportRef.current) observer.observe(viewportRef.current)
    if (trackRef.current) observer.observe(trackRef.current)
    return () => observer.disconnect()
  }, [items.length])

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (items.length === 0) return
    const nextIndex = Math.min(items.length, Math.max(1, Math.floor(latest * items.length) + 1))
    setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex))
  })

  const formattedIndex = String(activeIndex).padStart(2, '0')
  const formattedTotal = String(items.length).padStart(2, '0')

  return (
    <section className="featured-work-section" aria-labelledby="featured-runway-title">
      {/* Mobile: clean vertical stack */}
      <div className="md:hidden">
        <div className="section-head">
          <div>
            <div className="kicker">Selected work</div>
            <h2 id="featured-runway-title">Shipped repositories</h2>
          </div>
          <Link href="/projects">All projects →</Link>
        </div>
        <div className="grid gap-3.5">
          {items.map((project) => renderCard(project))}
        </div>
      </div>

      {/* Desktop: sticky horizontal scroll runway */}
      <div ref={runwayRef} className={reducedMotion ? 'hidden md:block' : 'relative hidden h-[280vh] md:block'}>
        <div className={reducedMotion ? 'py-6' : 'sticky top-14 flex h-[calc(100vh-3.5rem)] flex-col justify-center overflow-hidden'}>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="kicker">Selected work</div>
              <h2 className="mt-1.5 text-[20px] font-semibold tracking-[-0.04em]">Shipped repositories</h2>
            </div>

            <div className="flex items-center gap-4 rounded-lg border border-[#222229] bg-[#101014]/90 px-3.5 py-2 font-mono text-[10px] text-[#92929d]">
              <span className="tabular-nums text-[#e7e7eb]">
                <span className="text-[#10b981]">{formattedIndex}</span> / {formattedTotal}
              </span>
              <div className="h-1 w-24 overflow-hidden rounded-full bg-[#222229]" aria-hidden="true">
                <motion.div
                  className="h-full origin-left bg-[#10b981]"
                  style={{ scaleX: reducedMotion ? 1 : smoothProgress }}
                />
              </div>
              <Link href="/projects" className="text-[#10b981] hover:text-[#6ee7b7]">
                All projects →
              </Link>
            </div>
          </div>

          <div ref={viewportRef} className="overflow-hidden">
            <motion.div
              ref={trackRef}
              className="flex gap-4"
              style={reducedMotion ? undefined : { x, willChange: 'transform' }}
            >
              {items.map((project) => renderCard(project, 'w-[360px] shrink-0'))}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function ScrollFocusSection({ projectCount }: { projectCount: number }) {
  const reducedMotion = useReducedMotion()
  const panels = [
    {
      title: 'Exploring & learning',
      items: [
        'DSA patterns in C++ and Java',
        'Git workflows and Linux fundamentals',
        'React, TypeScript, and accessible UI',
        'Operating systems and DBMS foundations',
      ],
      subtle: 'CURRENTLY: BUILDING THE BASE LAYER',
    },
    {
      title: 'Recently shipped',
      items: [
        'AckoDrive-AI — automotive discovery assistant',
        'Campus Connect — student collaboration platform',
        'Serverless URL Shortener — lightweight redirect service',
        'Cloud portfolio and automotive frontend experiments',
      ],
      subtle: `${projectCount} PUBLIC REPOSITORIES · BUILT IN PUBLIC`,
    },
  ]

  return (
    <section aria-labelledby="current-focus-title">
      <div className="section-head">
        <div>
          <div className="kicker">Where the hours go</div>
          <h2 id="current-focus-title">Current focus</h2>
        </div>
      </div>
      <div className="focus-grid">
        {panels.map((panel, index) => (
          <motion.div
            key={panel.title}
            initial={reducedMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: index * 0.12, ease: [0.22, 1, 0.36, 1] }}
          >
            <SpotlightCard className="panel focus-panel h-full">
              <h3>{panel.title}</h3>
              {index === 0 && (
                <MemojiVideo
                  src="/memoji/laptop.mp4"
                  className="w-52 h-52 sm:w-64 sm:h-64 mx-auto my-2 rounded-xl"
                  ariaLabel="Coding behind laptop Memoji"
                />
              )}
              <ul>
                {panel.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className="subtle">{panel.subtle}</p>
            </SpotlightCard>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

export function ScrollEducationSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const reducedMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 85%', 'end 55%'],
  })
  const lineScale = useSpring(scrollYProgress, { stiffness: 160, damping: 24 })

  return (
    <section ref={sectionRef} aria-labelledby="education-track-title">
      <div className="section-head">
        <div>
          <div className="kicker">The foundation</div>
          <h2 id="education-track-title">Education &amp; Academic Track</h2>
        </div>
        <Link href="/notes">Read engineering notes →</Link>
      </div>
      <div className="relative pl-5">
        <div className="absolute top-2 bottom-2 left-1 w-[2px] rounded-full bg-[#222229]" aria-hidden="true">
          <motion.div
            className="h-full w-full origin-top rounded-full bg-[#10b981] shadow-[0_0_10px_rgba(16,185,129,0.5)]"
            style={{ scaleY: reducedMotion ? 1 : lineScale }}
          />
        </div>
        <span
          aria-hidden="true"
          className="absolute top-6 left-[1px] h-2 w-2 rounded-full border border-[#09090b] bg-[#10b981]"
        />
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <SpotlightCard className="panel education-strip">
            <div>
              <strong>Kalinga Institute of Industrial Technology</strong>
              <p>B.Tech Computer Science &amp; Engineering · 2025–2029 · Bhubaneswar, India</p>
            </div>
            <Link className="text-link" href="/experience">
              Education details <ArrowDownRight size={13} />
            </Link>
          </SpotlightCard>
        </motion.div>
      </div>
    </section>
  )
}
