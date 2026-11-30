'use client'

import { useEffect, useMemo, useState, useRef } from 'react'
import useSWR from 'swr'
import { Pause, Play, RotateCcw, Terminal } from 'lucide-react'

type ContributionDay = { date: string; count: number; level: number }
type ContributionResponse = { available: boolean; total: number | null; contributions: ContributionDay[] }
type SnakeState = { head: number; body: number[]; eaten: Set<number> }

const WEEKS = 52
const DAYS_PER_WEEK = 7
const CELL_COUNT = WEEKS * DAYS_PER_WEEK
const START = Math.floor(WEEKS / 2) * DAYS_PER_WEEK + Math.floor(DAYS_PER_WEEK / 2)
const EMPTY_DAYS: ContributionDay[] = Array.from({ length: CELL_COUNT }, () => ({ date: '', count: 0, level: 0 }))
const INITIAL_SNAKE: SnakeState = { head: START, body: [START], eaten: new Set() }

async function fetchContributions(url: string): Promise<ContributionResponse> {
  const response = await fetch(url)
  if (!response.ok) throw new Error('Contribution data could not be loaded')
  return response.json()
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

  if (goal === -1) return head
  let step = goal
  while (parents[step] !== head && parents[step] !== step) step = parents[step]
  return step
}

export function Activity() {
  const { data, error, isLoading } = useSWR<ContributionResponse>('/api/github-activity', fetchContributions, {
    revalidateOnFocus: false,
    refreshInterval: 60 * 60 * 1000,
    errorRetryCount: 3,
  })
  const live = data?.available === true && Array.isArray(data.contributions)
  const days = useMemo(() => live ? data.contributions.slice(-CELL_COUNT) : EMPTY_DAYS, [data, live])
  const targets = useMemo(() => days.flatMap((day, index) => day.count > 0 ? [index] : []), [days])
  const [playing, setPlaying] = useState(true);
  const cycleTimeoutRef = useRef<number | null>(null);

  const [snake, setSnake] = useState<SnakeState>(INITIAL_SNAKE)
  const bodyCells = useMemo(() => new Set(snake.body), [snake.body])
  const statusText = live && data.total !== null
    ? `● live sync · ${data.total} contributions`
    : isLoading
      ? '● syncing contribution data'
      : error || data?.available === false
        ? '● sync unavailable · retrying'
        : '● contribution data unavailable'

  useEffect(() => {
    if (!playing || !live || targets.length === 0) return
    const timer = window.setInterval(() => {
      setSnake((current) => {
        const remaining = targets.filter((target) => !current.eaten.has(target))
        if (remaining.length === 0) {
            // All commit nodes eaten – schedule a reset after 1 s for infinite looping
            if (cycleTimeoutRef.current) clearTimeout(cycleTimeoutRef.current);
            cycleTimeoutRef.current = window.setTimeout(() => {
              setSnake({ ...INITIAL_SNAKE, eaten: new Set() });
            }, 1000);
            return current;
          return current.eaten.size > 0 ? INITIAL_SNAKE : current
        }

        const destination = nextStep(current.head, remaining, current.body)
        const ateCommit = remaining.includes(destination)
        const eaten = ateCommit ? new Set(current.eaten).add(destination) : current.eaten
        const body = destination === current.head
          ? current.body
          : [destination, ...current.body].slice(0, Math.min(8, current.body.length + (ateCommit ? 1 : 0)))
        return { head: destination, body, eaten }
      })
    }, 180)
    return () => window.clearInterval(timer)
  }, [live, playing, targets])

  function restart() {
    setSnake({ ...INITIAL_SNAKE, eaten: new Set() })
    setPlaying(true)
  }

  return <section aria-labelledby="engineering-activity-title">
    <div className="section-head activity-section-head"><div><div className="kicker">Consistency over intensity</div><h2 id="engineering-activity-title">Engineering activity</h2></div><div className="activity-heading-actions"><span className="activity-live" role="status">{statusText}</span><a className="activity-user-badge" href="https://github.com/Stonefaced" target="_blank" rel="noreferrer">@Stonefaced</a></div></div>
    <div className="panel">
      <div className="activity-head"><strong>Last year · 52 weeks</strong><span>{live ? `${targets.length} commit days` : 'GitHub contribution calendar'}</span></div>
      <div className="heatmap-wrap" aria-label="GitHub contributions for the last 52 weeks">
        <div className="heatmap" role="grid" aria-label="GitHub contribution calendar, 52 weeks by 7 days">
          {days.map((day, index) => {
            const eaten = snake.eaten.has(index)
            const isSnake = bodyCells.has(index)
            const title = live ? `${day.count} contributions on ${day.date}` : 'Contribution data unavailable'
            return <span
              key={live ? day.date : `fallback-${index}`}
              className={`heat-cell${isSnake ? ' snake' : ''}${snake.head === index && isSnake ? ' snake-head' : ''}${eaten ? ' consumed' : ''}`}
              data-level={live && !eaten ? day.level : 0}
              title={title}
              aria-label={title}
              role="gridcell"
            />
          })}
        </div>
      </div>
      <div className="heat-controls"><span>{live ? targets.length ? `${snake.eaten.size} / ${targets.length} commit nodes eaten` : 'No commit nodes to chase' : 'Live contribution data will appear when available.'}</span><div className="button-row"><button className="small-button" onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause snake' : 'Play snake'}>{playing ? <Pause size={12}/> : <Play size={12}/>} {playing ? 'Pause' : 'Play'}</button><button className="small-button" onClick={restart}><RotateCcw size={12}/> Restart</button></div></div>
      {error && <p className="activity-error">Contribution sync is temporarily unavailable; the widget will retry automatically.</p>}
    </div>
  </section>
}
