'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Code2, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { LinkedInIcon } from '@/components/linkedin-icon'
import { TerminalLauncher } from '@/components/terminal-launcher'
import { TopMenuBar } from '@/components/top-menu-bar'
import { GITHUB_URL, LINKEDIN_URL } from '@/lib/portfolio-data'

const links = [['Projects','/projects'],['Skills','/skills'],['Experience','/experience'],['Notes','/notes'],['Contact','/contact']] as const

export function SiteNav() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  return <header className="topbar"><div className="nav-inner wrap"><div className="brand-group"><Link href="/" className="wordmark"><span className="prompt-mark">&gt;_</span> Asish Kumar Patro</Link><TopMenuBar/></div><button className="mobile-menu" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button><nav className={open ? 'nav-links nav-open' : 'nav-links'} aria-label="Main navigation">{links.map(([label, href]) => <Link key={href} href={href} className={pathname.startsWith(href) ? 'nav-link active' : 'nav-link'} onClick={() => setOpen(false)}>{label}</Link>)}<TerminalLauncher onOpen={() => setOpen(false)}/><Link className="nav-cv" href="/experience#cv">CV <span>↗</span></Link><a className="github-nav" href={GITHUB_URL} target="_blank" rel="noreferrer" aria-label="GitHub profile"><Code2 size={17} /></a><a className="github-nav" href={LINKEDIN_URL} target="_blank" rel="noreferrer" aria-label="LinkedIn profile"><LinkedInIcon size={17} /></a></nav></div></header>
}
