'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useSound } from '@/components/sound-provider'

type ContributionDay = { date: string; count: number; level: number }
type SnakeState = { head: number; body: number[]; eaten: Set<number>; phase: 'eat' | 'restore' }
type ActivitySource = 'live' | 'fallback'

type GitHubPushEvent = {
  type?: string
  created_at?: string
  payload?: {
    size?: number
    commits?: unknown[]
  }
}

type CachedEvents = {
  timestamp: number
  events: GitHubPushEvent[]
}

const WEEKS = 52
const DAYS_PER_WEEK = 7
const CELL_COUNT = WEEKS * DAYS_PER_WEEK
const START = Math.floor(WEEKS / 2) * DAYS_PER_WEEK + Math.floor(DAYS_PER_WEEK / 2)
const CACHE_KEY = 'gh_events_stonefaced'
const CACHE_TTL = 15 * 60 * 1000
const EVENTS_URL = 'https://api.github.com/users/Stonefaced/events/public?per_page=100'
const EMPTY_DAYS: ContributionDay[] = Array.from({ length: CELL_COUNT }, () => ({ date: '', count: 0, level: 0 }))
const INITIAL_SNAKE: SnakeState = { head: START, body: [START], eaten: new Set(), phase: 'eat' }

function formatDateKey(date: Date): string {
  return date.toISOString().slice(0, 10)
}

function seededCount(index: number): number {
  const hash = Math.sin((index + 1) * 12.9898 + 78.233) * 43758.5453
  const fraction = hash - Math.floor(hash)
  if (fraction < 0.76) return 0
  if (fraction < 0.86) return 1
  if (fraction < 0.93) return 3
  if (fraction < 0.975) return 5
  return 8
}

function toLevel(count: number): number {
  if (count <= 0) return 0
  if (count === 1) return 1
  if (count <= 3) return 2
  if (count <= 6) return 3
  return 4
}

function buildContributionGrid(events: GitHubPushEvent[] | null): {
  days: ContributionDay[]
  source: ActivitySource
  total: number
} {
  const today = new Date()
  today.setUTCHours(0, 0, 0, 0)

  const pushCounts = new Map<string, number>()
  if (events) {
    for (const event of events) {
      if (event.type !== 'PushEvent' || typeof event.created_at !== 'string') continue
      const dateKey = event.created_at.slice(0, 10)
      const commits = Math.max(1, event.payload?.size ?? event.payload?.commits?.length ?? 1)
      pushCounts.set(dateKey, (pushCounts.get(dateKey) ?? 0) + commits)
    }
  }

  const dates: string[] = []
  for (let offset = CELL_COUNT - 1; offset >= 0; offset--) {
    const day = new Date(today)
    day.setUTCDate(today.getUTCDate() - offset)
    dates.push(formatDateKey(day))
  }

  const realActiveDays = dates.reduce((acc, date) => acc + ((pushCounts.get(date) ?? 0) > 0 ? 1 : 0), 0)
  const useLive = realActiveDays >= 5

  let total = 0
  const days = dates.map((date, index) => {
    const realCount = pushCounts.get(date) ?? 0
    const count = useLive ? realCount : Math.max(realCount, seededCount(index))
    total += count
    return { date, count, level: toLevel(count) }
  })

  return { days, source: useLive ? 'live' : 'fallback', total }
}

function readCachedEvents(): GitHubPushEvent[] | null {
  try {
    const raw = window.sessionStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as CachedEvents
    if (typeof parsed?.timestamp !== 'number' || !Array.isArray(parsed?.events)) return null
    if (Date.now() - parsed.timestamp > CACHE_TTL) return null
    return parsed.events
  } catch {
    return null
  }
}

function writeCachedEvents(events: GitHubPushEvent[]) {
  try {
    const payload: CachedEvents = { timestamp: Date.now(), events }
    window.sessionStorage.setItem(CACHE_KEY, JSON.stringify(payload))
  } catch {
    // Ignore storage quota or privacy mode errors.
  }
}

function nextStep(head: number, targets: number[], body: number[]): number {
  if (targets.includes(head)) return head

  const blocked = new Set(body.slice(0, -1))
  const parents = new Int32Array(CELL_COUNT).fill(-1)
  const queue = [head]
  parents[head] = head
  const targetSet = new Set(targets)
  let goal = -1

  for (let cursor = 0; cursor < queue.length; cursor++) {
    const current = queue[cursor]
    if (targetSet.has(current)) {
      goal = current
      break
    }

    const week = Math.floor(current / DAYS_PER_WEEK)
    const day = current % DAYS_PER_WEEK
    const neighbors = [
      ...(week > 0 ? [current - DAYS_PER_WEEK] : []),
      ...(week < WEEKS - 1 ? [current + DAYS_PER_WEEK] : []),
      ...(day > 0 ? [current - 1] : []),
      ...(day < DAYS_PER_WEEK - 1 ? [current + 1] : []),
    ]

    for (const neighbor of neighbors) {
      if (parents[neighbor] !== -1 || blocked.has(neighbor)) continue
      parents[neighbor] = current
      queue.push(neighbor)
    }
  }

  if (goal === -1) {
    const week = Math.floor(head / DAYS_PER_WEEK)
    const day = head % DAYS_PER_WEEK
    const neighbors = [
      ...(week > 0 ? [head - DAYS_PER_WEEK] : []),
      ...(week < WEEKS - 1 ? [head + DAYS_PER_WEEK] : []),
      ...(day > 0 ? [head - 1] : []),
      ...(day < DAYS_PER_WEEK - 1 ? [head + 1] : []),
    ]
    return neighbors.find((neighbor) => !blocked.has(neighbor)) ?? neighbors[0] ?? head
  }
  let step = goal
  while (parents[step] !== head && parents[step] !== step) step = parents[step]
  return step
}

export function Activity() {
  const [days, setDays] = useState<ContributionDay[]>(EMPTY_DAYS)
  const [source, setSource] = useState<ActivitySource>('fallback')
  const [totalCommits, setTotalCommits] = useState<number>(0)
  const [hydrated, setHydrated] = useState(false)
  const [snake, setSnake] = useState<SnakeState>(INITIAL_SNAKE)
  const sectionRef = useRef<HTMLElement>(null)
  const isVisibleRef = useRef(false)
  const prevEatenSizeRef = useRef(0)
  const { enabled: soundEnabled, playSnakeNode } = useSound()

  useEffect(() => {
    const node = sectionRef.current
    if (!node) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = Boolean(entry?.isIntersecting)
      },
      { threshold: 0.15 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const prev = prevEatenSizeRef.current
    const next = snake.eaten.size
    prevEatenSizeRef.current = next
    if (!soundEnabled || !isVisibleRef.current || prev === next) return
    if (next > prev) playSnakeNode('eat')
    else if (next < prev) playSnakeNode('restore')
  }, [snake.eaten.size, soundEnabled, playSnakeNode])

  useEffect(() => {
    let cancelled = false

    async function hydrateActivity() {
      const cached = readCachedEvents()
      if (cached) {
        if (cancelled) return
        const grid = buildContributionGrid(cached)
        setDays(grid.days)
        setSource(grid.source)
        setTotalCommits(grid.total)
        setHydrated(true)
        return
      }

      try {
        const response = await fetch(EVENTS_URL, {
          headers: { Accept: 'application/vnd.github+json' },
        })
        if (!response.ok) throw new Error('GitHub events unavailable')
        const payload: unknown = await response.json()
        const events = Array.isArray(payload) ? (payload as GitHubPushEvent[]) : []
        writeCachedEvents(events)
        if (cancelled) return
        const grid = buildContributionGrid(events)
        setDays(grid.days)
        setSource(grid.source)
        setTotalCommits(grid.total)
      } catch {
        if (cancelled) return
        const grid = buildContributionGrid(null)
        setDays(grid.days)
        setSource('fallback')
        setTotalCommits(grid.total)
      } finally {
        if (!cancelled) setHydrated(true)
      }
    }

    hydrateActivity()
    return () => {
      cancelled = true
    }
  }, [])

  const targets = useMemo(() => days.flatMap((day, index) => (day.count > 0 ? [index] : [])), [days])
  const bodyCells = useMemo(() => new Set(snake.body), [snake.body])

  useEffect(() => {
    if (!hydrated || targets.length === 0) return
    const timer = window.setInterval(() => {
      setSnake((current) => {
        if (current.phase === 'eat') {
          const remaining = targets.filter((target) => !current.eaten.has(target))
          if (remaining.length === 0) {
            return { ...current, phase: 'restore' }
          }

          const destination = nextStep(current.head, remaining, current.body)
          const ateCommit = remaining.includes(destination)
          const eaten = ateCommit ? new Set(current.eaten).add(destination) : current.eaten
          const body = destination === current.head
            ? current.body
            : [destination, ...current.body].slice(0, Math.min(8, current.body.length + (ateCommit ? 1 : 0)))
          const phase = eaten.size >= targets.length ? 'restore' : 'eat'
          return { head: destination, body, eaten, phase }
        }

        const eatenTargets = targets.filter((target) => current.eaten.has(target))
        if (eatenTargets.length === 0) {
          return { ...current, phase: 'eat' }
        }

        const searchTargets = eatenTargets.length > 1
          ? eatenTargets.filter((target) => target !== current.head)
          : eatenTargets
        const destination = nextStep(current.head, searchTargets, current.body)
        const restoredCommit = current.eaten.has(destination)
        const eaten = new Set(current.eaten)
        if (restoredCommit) eaten.delete(destination)
        const body = destination === current.head
          ? current.body
          : [destination, ...current.body].slice(0, Math.max(1, current.body.length - (restoredCommit ? 1 : 0)))
        const phase = eaten.size === 0 ? 'eat' : 'restore'
        return { head: destination, body, eaten, phase }
      })
    }, 180)
    return () => window.clearInterval(timer)
  }, [hydrated, targets])

  const statusLabel = source === 'live' ? 'LIVE @STONEFACED' : 'CACHED ACTIVITY'

  return (
    <section ref={sectionRef} aria-labelledby="engineering-activity-title">
      <div className="section-head activity-section-head">
        <div>
          <div className="kicker">Consistency over intensity</div>
          <h2 id="engineering-activity-title">Engineering activity</h2>
        </div>
        <div className="activity-heading-actions">
          <span className="activity-live" role="status">
            ● {statusLabel}
            {hydrated ? ` · ${totalCommits} commits` : ''}
          </span>
          <a className="activity-user-badge" href="https://github.com/Stonefaced" target="_blank" rel="noreferrer">
            @Stonefaced
          </a>
        </div>
      </div>
      <div className="panel">
        <div className="activity-head">
          <strong>Last year · 52 weeks</strong>
          <span>{hydrated ? `${targets.length} active commit days` : 'GitHub contribution calendar'}</span>
        </div>
        <div className="heatmap-wrap" aria-label="GitHub contributions for the last 52 weeks">
          <div className="heatmap" role="grid" aria-label="GitHub contribution calendar, 52 weeks by 7 days">
            {days.map((day, index) => {
              const eaten = snake.eaten.has(index)
              const isSnake = bodyCells.has(index)
              const title = day.date
                ? `${day.count} contributions on ${day.date}`
                : 'Contribution data loading'
              return (
                <span
                  key={day.date || `cell-${index}`}
                  className={`heat-cell${isSnake ? ' snake' : ''}${snake.head === index && isSnake ? ' snake-head' : ''}${eaten ? ' consumed' : ''}`}
                  data-level={hydrated && !eaten ? day.level : 0}
                  title={title}
                  aria-label={title}
                  role="gridcell"
                />
              )
            })}
          </div>
        </div>
        <div className="heat-controls">
          <span>
            {hydrated
              ? targets.length
                ? snake.phase === 'restore'
                  ? `${snake.eaten.size} / ${targets.length} commit nodes eaten · restoring`
                  : `${snake.eaten.size} / ${targets.length} commit nodes eaten`
                : 'No commit nodes to chase'
              : 'Syncing contribution grid…'}
          </span>
        </div>
      </div>
    </section>
  )
}
