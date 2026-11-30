import { NextResponse } from 'next/server'

export const revalidate = 3600

const unavailable = { available: false, total: null, contributions: [] }

export async function GET() {
  try {
    const response = await fetch('https://github-contributions-api.jogruber.de/v4/Stonefaced?y=last', {
      headers: { Accept: 'application/json' },
      next: { revalidate: 3600 },
    })
    if (!response.ok) return NextResponse.json(unavailable)

    const payload: unknown = await response.json()
    if (typeof payload !== 'object' || payload === null || !('contributions' in payload) || !('total' in payload)) {
      return NextResponse.json(unavailable)
    }

    const contributionData = payload.contributions
    const totalData = payload.total
    if (!Array.isArray(contributionData) || typeof totalData !== 'object' || totalData === null || !('lastYear' in totalData)) {
      return NextResponse.json(unavailable)
    }

    const contributions = contributionData.filter((day): day is { date: string; count: number; level: number } =>
      typeof day === 'object' && day !== null &&
      'date' in day && typeof day.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day.date) &&
      'count' in day && typeof day.count === 'number' && Number.isFinite(day.count) && day.count >= 0 &&
      'level' in day && typeof day.level === 'number' && Number.isInteger(day.level) && day.level >= 0 && day.level <= 4,
    )
    const total = typeof totalData.lastYear === 'number' && Number.isFinite(totalData.lastYear)
      ? totalData.lastYear
      : null

    if (contributions.length < 364 || total === null) return NextResponse.json(unavailable)
    return NextResponse.json({ available: true, total, contributions })
  } catch {
    return NextResponse.json(unavailable)
  }
}
