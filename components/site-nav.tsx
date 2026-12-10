'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Code2, Menu, Volume2, VolumeX, X } from 'lucide-react'
import { useState } from 'react'
import { LinkedInIcon } from '@/components/linkedin-icon'
import { useSound } from '@/components/sound-provider'
import { TerminalLauncher } from '@/components/terminal-launcher'
import { TopMenuBar } from '@/components/top-menu-bar'
import { GITHUB_URL, LINKEDIN_URL } from '@/lib/portfolio-data'

const links = [['Projects','/projects'],['Skills','/skills'],['Experience','/experience'],['Notes','/notes'],['Contact','/contact']] as const

export function SiteNav() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const { enabled: soundEnabled, toggle: toggleSound, playTick, playClick } = useSound()
  return <header className="topbar"><div className="nav-inner wrap"><div className="brand-group"><Link href="/" className="wordmark" onMouseEnter={playTick} onFocus={playTick}><span className="prompt-mark">&gt;_</span> Asish Kumar Patro</Link><TopMenuBar/></div><button className="mobile-menu" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button><nav className={open ? 'nav-links nav-open' : 'nav-links'} aria-label="Main navigation">{links.map(([label, href]) => <Link key={href} href={href} className={pathname.startsWith(href) ? 'nav-link active' : 'nav-link'} onMouseEnter={playTick} onFocus={playTick} onClick={() => { playClick(); setOpen(false) }}>{label}</Link>)}<TerminalLauncher onOpen={() => { playTick(); setOpen(false) }}/><a className="nav-cv" href="/Asish_Kumar_Patro_CV.pdf" target="_blank" rel="noopener noreferrer" onMouseEnter={playTick} onFocus={playTick} onClick={playClick}>CV <span>↗</span></a><a className="github-nav" href={GITHUB_URL} target="_blank" rel="noreferrer" aria-label="GitHub profile" onMouseEnter={playTick} onFocus={playTick}><Code2 size={17} /></a><a className="github-nav" href={LINKEDIN_URL} target="_blank" rel="noreferrer" aria-label="LinkedIn profile" onMouseEnter={playTick} onFocus={playTick}><LinkedInIcon size={17} /></a><button type="button" onClick={toggleSound} aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'} aria-pressed={soundEnabled} className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-[10px] transition-colors ${soundEnabled ? 'border-[#10b981]/50 bg-[#10b981]/10 text-[#10b981]' : 'border-[#2b2b34] bg-[#111115] text-[#92929d] hover:border-[#3c3c47] hover:text-[#e7e7eb]'}`}>{soundEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />}<span>SFX</span></button></nav></div></header>
}
