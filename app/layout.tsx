import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { SiteNav } from '@/components/site-nav'
import { FloatingDock } from '@/components/floating-dock'
import './globals.css'

export const metadata: Metadata = {
  title: 'Asish Kumar Patro — Developer Portfolio',
  description: 'Computer Science student at KIIT building foundations in systems, DSA, and full-stack development.',
  metadataBase: new URL('https://asishpatro.dev'),
  openGraph: { title: 'Asish Kumar Patro — Developer Portfolio', description: 'Learning in public. Turning ideas into working software.', type: 'website' },
}

export const viewport: Viewport = { colorScheme: 'dark', themeColor: '#09090b', width: 'device-width', initialScale: 1 }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className="antialiased"><SiteNav />{children}<FloatingDock/><footer className="site-footer wrap"><span>© {new Date().getFullYear()} Asish Kumar Patro</span><span>Designed & built with intent <i className="live-dot" aria-label="online" /></span></footer>{process.env.NODE_ENV === 'production' && <Analytics />}</body></html>
}
