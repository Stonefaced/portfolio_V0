'use client'

import { useEffect, useState } from 'react'
import {
  hydrateProjectsFromRepos,
  isGitHubRepository,
  type GitHubRepository,
} from '@/lib/github-repositories'
import type { Project } from '@/lib/portfolio-data'

const REPOS_CACHE_KEY = 'gh_repos_stonefaced'
const CACHE_TTL = 15 * 60 * 1000
const REPOS_URL = 'https://api.github.com/users/Stonefaced/repos?per_page=100'

type CachedRepos = {
  timestamp: number
  repositories: GitHubRepository[]
}

function readCachedRepos(): GitHubRepository[] | null {
  try {
    const raw = window.sessionStorage.getItem(REPOS_CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as CachedRepos
    if (typeof parsed?.timestamp !== 'number' || !Array.isArray(parsed?.repositories)) return null
    if (Date.now() - parsed.timestamp > CACHE_TTL) return null
    return parsed.repositories.filter(isGitHubRepository)
  } catch {
    return null
  }
}

function writeCachedRepos(repositories: GitHubRepository[]) {
  try {
    const payload: CachedRepos = { timestamp: Date.now(), repositories }
    window.sessionStorage.setItem(REPOS_CACHE_KEY, JSON.stringify(payload))
  } catch {
    // Ignore storage quota or privacy mode errors.
  }
}

export function useGitHubRepos(initialProjects: Project[]) {
  const [projects, setProjects] = useState<Project[]>(initialProjects)
  const [publicRepoCount, setPublicRepoCount] = useState<number | null>(null)

  useEffect(() => {
    let cancelled = false

    async function hydrateRepos() {
      const cached = readCachedRepos()
      if (cached) {
        if (cancelled) return
        setProjects(hydrateProjectsFromRepos(initialProjects, cached))
        setPublicRepoCount(cached.length)
        return
      }

      try {
        const response = await fetch(REPOS_URL, {
          headers: { Accept: 'application/vnd.github+json' },
        })
        if (!response.ok) return
        const payload: unknown = await response.json()
        if (!Array.isArray(payload)) return
        const repositories = payload.filter(isGitHubRepository)
        writeCachedRepos(repositories)
        if (cancelled) return
        setProjects(hydrateProjectsFromRepos(initialProjects, repositories))
        setPublicRepoCount(repositories.length)
      } catch {
        // Keep static SSR/export fallback values on failure.
      }
    }

    hydrateRepos()
    return () => {
      cancelled = true
    }
  }, [initialProjects])

  return { projects, publicRepoCount }
}
