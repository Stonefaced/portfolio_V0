import { ProjectsPage } from '@/components/portfolio'
import { getGitHubProjects } from '@/lib/github-repositories'

export default async function Page() {
  const projectData = await getGitHubProjects()
  return <ProjectsPage projectData={projectData} />
}
