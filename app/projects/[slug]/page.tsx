import { notFound } from 'next/navigation'
import { ProjectDetail } from '@/components/portfolio'
import { projects } from '@/lib/portfolio-data'
export function generateStaticParams(){return projects.map(project=>({slug:project.slug}))}
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const project=projects.find(item=>item.slug===slug);if(!project)notFound();return <ProjectDetail project={project}/>}
