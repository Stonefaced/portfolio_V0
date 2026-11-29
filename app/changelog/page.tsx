import type { Metadata } from 'next'
import { ChangelogPage } from '@/components/changelog-page'

export const metadata: Metadata = { title: 'Changelog — Asish Kumar Patro', description: 'A dated log of updates to Asish Kumar Patro’s developer portfolio.' }

export default function Page() {
  return <ChangelogPage />
}
