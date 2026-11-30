'use client'

import { useEffect, useRef, useState } from 'react'
import useSWR from 'swr'

type ContributionResponse = { available: boolean; total: number | null }

async function fetchContributions(url: string): Promise<ContributionResponse> {
  const response = await fetch(url)
  if (!response.ok) throw new Error('Contribution count unavailable')
  return response.json()
}

function AnimatedMetric({ label, value, suffix = '', detail }: { label: string; value: number; suffix?: string; detail: string }) {
  const metricRef = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(false)
  const [displayValue, setDisplayValue] = useState(0)

  useEffect(() => {
    const element = metricRef.current
    if (!element) return
    if (!('IntersectionObserver' in window)) {
      setIsVisible(true)
      return
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true)
        observer.disconnect()
      }
    }, { threshold: 0.35 })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!isVisible) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplayValue(value)
      return
    }

    let frame = 0
    let startTime = 0
    const duration = 1050
    setDisplayValue(0)
    const animate = (time: number) => {
      if (!startTime) startTime = time
      const progress = Math.min(1, (time - startTime) / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplayValue(Math.round(value * eased))
      if (progress < 1) frame = window.requestAnimationFrame(animate)
    }
    frame = window.requestAnimationFrame(animate)
    return () => window.cancelAnimationFrame(frame)
  }, [isVisible, value])

  return <div className="home-stat-card" ref={metricRef}>
    <span className="home-stat-label">{label}</span>
    <strong className="home-stat-value" aria-label={`${value}${suffix} ${label}`}>{displayValue}<span>{suffix}</span></strong>
    <span className="home-stat-detail">{detail}</span>
  </div>
}

export function HomeStatStrip({ publicRepoCount }: { publicRepoCount: number | null }) {
  const { data } = useSWR<ContributionResponse>('/api/github-activity', fetchContributions, {
    revalidateOnFocus: false,
    refreshInterval: 60 * 60 * 1000,
    errorRetryCount: 2,
  })
  const contributionCount = data?.available && typeof data.total === 'number' ? data.total : 11
  const contributionSuffix = data?.available && typeof data.total === 'number' ? '' : '+'

  return <section className="home-stat-strip" aria-label="Portfolio stats">
    <div className="home-stat-heading"><span className="kicker">Small numbers, steady progress</span><span className="stat-live"><i/>Live project signals</span></div>
    <div className="home-stat-grid">
      <AnimatedMetric label="Public repositories" value={publicRepoCount ?? 5} detail="on @Stonefaced"/>
      <AnimatedMetric label="Year contributions" value={contributionCount} suffix={contributionSuffix} detail="last 12 months"/>
      <AnimatedMetric label="Core languages" value={5} suffix="+" detail="C++ · Java · Python · TS · JS"/>
      <AnimatedMetric label="B.Tech CSE" value={2} suffix="nd" detail="Year @ KIIT"/>
    </div>
  </section>
}
