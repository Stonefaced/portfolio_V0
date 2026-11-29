import { Analytics } from '@vercel/analytics/next'
import Link from 'next/link'
import Script from 'next/script'
import { AmbientFxProvider, AmbientFxToggle } from '@/components/ambient-fx'
import { IntroGate, ReplayIntroButton } from '@/components/intro-gate'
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
  return <html lang="en"><head><Script id="intro-session-state" strategy="beforeInteractive">{`try { if (sessionStorage.getItem('asish-portfolio-intro-seen') === '1') document.documentElement.classList.add('intro-already-seen') } catch {}`}</Script></head><body className="antialiased"><AmbientFxProvider><IntroGate/><div className="ambient-site-content"><SiteNav />{children}<FloatingDock/><footer className="site-footer wrap"><div className="footer-signoff"><div><p className="footer-primary">Designed in India. Assembled by Asish.</p><p className="footer-secondary">That&apos;s a wrap. Thanks for scrolling — ready for the next build?</p></div><div className="footer-location"><span>Bhubaneswar, India <span aria-hidden="true">🇮🇳</span></span><AmbientFxToggle/></div></div><nav className="footer-links" aria-label="Footer quick links"><Link href="/">Home</Link><Link href="/projects">Projects</Link><Link href="/skills">Skills</Link><Link href="/toolbox">Toolbox</Link><Link href="/experience">Experience</Link><Link href="/notes">Notes</Link><Link href="/changelog">Changelog</Link><Link href="/contact">Contact</Link><ReplayIntroButton className="footer-replay-button"/><a href="https://github.com/Stonefaced" target="_blank" rel="noreferrer">GitHub ↗</a><span>© {new Date().getFullYear()} Asish Kumar Patro</span></nav></footer>{process.env.NODE_ENV === 'production' && <Analytics />}</div></AmbientFxProvider></body></html>
}
