import { notFound } from 'next/navigation'
import { NoteDetail } from '@/components/portfolio'
import { notes } from '@/lib/portfolio-data'
export function generateStaticParams(){return notes.map(note=>({slug:note.slug}))}
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;if(!notes.some(note=>note.slug===slug))notFound();return <NoteDetail slug={slug}/>}
