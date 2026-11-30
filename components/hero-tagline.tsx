'use client'

import { useEffect, useState } from 'react'

const phrases = ['Full-Stack Web Apps', 'Serverless Utilities', 'AI-Powered Tools', 'Clean Interfaces']

export function HeroTagline() {
  const [activePhrase, setActivePhrase] = useState(0)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = window.setInterval(() => setActivePhrase((current) => (current + 1) % phrases.length), 2600)
    return () => window.clearInterval(timer)
  }, [])

  return <p className="hero-tagline">
    <span aria-hidden="true"><span className="hero-tagline-prefix">I like building </span><span key={phrases[activePhrase]} className={`hero-tagline-phrase ${activePhrase % 2 === 0 ? 'phrase-emerald' : 'phrase-white'}`}>{phrases[activePhrase]}</span></span>
    <span className="sr-only">I like building Full-Stack Web Apps, Serverless Utilities, AI-Powered Tools, and Clean Interfaces.</span>
  </p>
}
