'use client'

import { Fragment, useEffect, useRef, useState } from 'react'

type RevealToken = { words: string[]; pill?: boolean }

const tokens: RevealToken[] = [
  { words: ['Computer'] }, { words: ['Science'] }, { words: ['builder'] }, { words: ['at'] },
  { words: ['KIIT', 'Bhubaneswar'], pill: true }, { words: ['focused'] }, { words: ['on'] },
  { words: ['learning', 'in', 'public'], pill: true }, { words: ['by'] }, { words: ['turning'] },
  { words: ['ideas'] }, { words: ['into'] }, { words: ['clean,'] },
  { words: ['working', 'software'], pill: true }, { words: ['—'] }, { words: ['from'] },
  { words: ['serverless'] }, { words: ['utilities'] }, { words: ['to'] }, { words: ['AI-powered'] },
  { words: ['web'] }, { words: ['apps.'] },
]
const wordCount = tokens.reduce((total, token) => total + token.words.length, 0)
const phrase = 'Computer Science builder at KIIT Bhubaneswar focused on learning in public by turning ideas into clean, working software — from serverless utilities to AI-powered web apps.'

function clamp(value: number) {
  return Math.max(0, Math.min(1, value))
}

function revealColor(progress: number, index: number) {
  const ramp = clamp((progress - (index / (wordCount - 1)) * 0.82) * wordCount * 1.1)
  const start = [82, 82, 91]
  const end = [244, 244, 245]
  const rgb = start.map((channel, channelIndex) => Math.round(channel + (end[channelIndex] - channel) * ramp))
  return `rgb(${rgb.join(', ')})`
}

export function ScrollRevealStatement() {
  const sectionRef = useRef<HTMLElement>(null)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    let frame = 0
    const updateProgress = () => {
      frame = 0
      const section = sectionRef.current
      if (!section) return
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setProgress(1)
        return
      }
      const top = section.getBoundingClientRect().top
      setProgress(clamp((window.innerHeight * 0.84 - top) / (window.innerHeight * 0.64)))
    }
    const scheduleUpdate = () => {
      if (frame) return
      frame = window.requestAnimationFrame(updateProgress)
    }

    scheduleUpdate()
    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate)
    return () => {
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  let wordIndex = 0
  return <section className="bio-reveal-section wrap" ref={sectionRef} aria-label="About Asish">
    <div className="kicker">How I build</div>
    <p className="bio-reveal-copy" aria-label={phrase}>
      {tokens.map((token, tokenIndex) => {
        const words = token.words.map((word) => {
          const index = wordIndex++
          return <span className="bio-reveal-word" style={{ color: revealColor(progress, index) }} key={`${word}-${index}`}>{word}</span>
        })
        const content = token.pill
          ? <span className="bio-reveal-pill">{words.map((word, index) => <Fragment key={index}>{word}{index < words.length - 1 ? ' ' : ''}</Fragment>)}</span>
          : words[0]
        return <Fragment key={tokenIndex}>{content}{tokenIndex < tokens.length - 1 ? ' ' : ''}</Fragment>
      })}
    </p>
  </section>
}
