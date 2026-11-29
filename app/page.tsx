import { HomePage } from '@/components/portfolio'
import { getGitHubProjects } from '@/lib/github-repositories'

async function getPublicRepoCount(): Promise<number | null> {
  try {
    const response = await fetch('https://api.github.com/users/Stonefaced', {
      headers: { Accept: 'application/vnd.github+json' },
      next: { revalidate: 3600 },
    })
    if (!response.ok) return null
    const profile: unknown = await response.json()
    if (typeof profile !== 'object' || profile === null || !('public_repos' in profile)) return null
    return typeof profile.public_repos === 'number' ? profile.public_repos : null
  } catch {
    return null
  }
}

export default async function Page() {
  const [publicRepoCount, projectData] = await Promise.all([getPublicRepoCount(), getGitHubProjects()])
  return <HomePage publicRepoCount={publicRepoCount} projectData={projectData} />
}
