import { projects, type Project } from '@/lib/portfolio-data'

export type GitHubRepository = {
  name: string
  html_url: string
  description: string | null
  stargazers_count: number
  language: string | null
  updated_at: string
  pushed_at?: string | null
}

export function isGitHubRepository(value: unknown): value is GitHubRepository {
  if (typeof value !== 'object' || value === null) return false
  if (!('name' in value) || typeof value.name !== 'string') return false
  if (!('html_url' in value) || typeof value.html_url !== 'string' || !value.html_url.startsWith('https://github.com/')) return false
  if (!('stargazers_count' in value) || typeof value.stargazers_count !== 'number') return false
  if (!('updated_at' in value) || typeof value.updated_at !== 'string') return false
  return (!('description' in value) || value.description === null || typeof value.description === 'string') &&
    (!('language' in value) || value.language === null || typeof value.language === 'string') &&
    (!('pushed_at' in value) || value.pushed_at === null || typeof value.pushed_at === 'string')
}

function slugifyRepositoryName(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

function withFallbackMetadata(project: Project): Project {
  return {
    ...project,
    stars: null,
    primaryLanguage: project.stack[0] ?? null,
    updatedAt: null,
    githubDescription: null,
  }
}

function mergeRepositories(repositories: GitHubRepository[]): Project[] {
  const matchedProjects = new Set<string>()
  const liveProjects = repositories.map((repository, index) => {
    const project = projects.find((candidate) =>
      candidate.repoUrl.split('/').at(-1)?.toLowerCase() === repository.name.toLowerCase(),
    )

    if (project) {
      matchedProjects.add(project.slug)
      return {
        ...project,
        repoUrl: repository.html_url,
        stars: repository.stargazers_count,
        primaryLanguage: repository.language,
        updatedAt: repository.pushed_at || repository.updated_at,
        githubDescription: repository.description,
      }
    }

    const language = repository.language || null
    const description = repository.description?.trim() || 'Public repository by @Stonefaced.'
    return {
      slug: slugifyRepositoryName(repository.name) || `repository-${index}`,
      name: repository.name,
      eyebrow: `GITHUB / PUBLIC REPOSITORY ${String(index + 1).padStart(2, '0')}`,
      description,
      category: 'Web & Full-Stack' as const,
      status: 'PUBLIC' as const,
      stack: language ? [language] : ['GitHub'],
      repoUrl: repository.html_url,
      preview: [`language: ${language || 'not specified'}`, 'source: github.com/Stonefaced'],
      stars: repository.stargazers_count,
      primaryLanguage: language,
      updatedAt: repository.pushed_at || repository.updated_at,
      githubDescription: repository.description,
    }
  })

  const missingFallbacks = projects
    .filter((project) => !matchedProjects.has(project.slug))
    .map(withFallbackMetadata)

  return [...liveProjects, ...missingFallbacks]
}

export function hydrateProjectsFromRepos(baseProjects: Project[], repositories: GitHubRepository[]): Project[] {
  const byName = new Map(repositories.map((repo) => [repo.name.toLowerCase(), repo]))
  return baseProjects.map((project) => {
    const repoKey = project.repoUrl.split('/').at(-1)?.toLowerCase() ?? project.name.toLowerCase()
    const match = byName.get(repoKey)
    if (!match) return project
    return {
      ...project,
      repoUrl: match.html_url,
      stars: match.stargazers_count,
      primaryLanguage: match.language ?? project.primaryLanguage ?? project.stack[0] ?? null,
      updatedAt: match.pushed_at || match.updated_at,
      githubDescription: match.description ?? project.githubDescription ?? null,
    }
  })
}

export async function getGitHubProjects(): Promise<Project[]> {
  try {
    const response = await fetch('https://api.github.com/users/Stonefaced/repos?sort=updated', {
      headers: { Accept: 'application/vnd.github+json' },
      next: { revalidate: 3600 },
    })
    if (!response.ok) return projects.map(withFallbackMetadata)

    const payload: unknown = await response.json()
    if (!Array.isArray(payload)) return projects.map(withFallbackMetadata)
    const repositories = payload.filter(isGitHubRepository)
    return mergeRepositories(repositories)
  } catch {
    return projects.map(withFallbackMetadata)
  }
}
