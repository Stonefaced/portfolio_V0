import type { Metadata } from 'next'
import { ToolboxPage } from '@/components/toolbox-page'

export const metadata: Metadata = { title: 'Toolbox — Asish Kumar Patro', description: 'Daily tools and technologies in Asish Kumar Patro’s developer setup.' }

export default function Page() {
  return <ToolboxPage />
}
