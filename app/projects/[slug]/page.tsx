import { notFound } from 'next/navigation'
import { ProjectDetail } from '@/components/portfolio'
import { getGitHubProjects } from '@/lib/github-repositories'
import { projects } from '@/lib/portfolio-data'

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }))
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const [{ slug }, projectData] = await Promise.all([params, getGitHubProjects()])
  const project = projectData.find((item) => item.slug === slug)
  if (!project) notFound()
  return <ProjectDetail project={project} />
}
