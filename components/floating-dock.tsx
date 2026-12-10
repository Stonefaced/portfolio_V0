'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookOpen, BriefcaseBusiness, Code2, FileText, Home, Send, Terminal, Wrench } from 'lucide-react'
import { useEffect, useState } from 'react'
import { LinkedInIcon } from '@/components/linkedin-icon'
import { useSound } from '@/components/sound-provider'
import { GITHUB_URL, LINKEDIN_URL } from '@/lib/portfolio-data'

const dockItems = [
  { label: 'Home', href: '/', icon: Home },
  { label: 'Terminal', terminal: true, icon: Terminal },
  { label: 'Projects', href: '/projects', icon: BriefcaseBusiness },
  { label: 'Skills', href: '/skills', icon: Wrench },
  { label: 'Experience', href: '/experience', icon: FileText },
  { label: 'CV', href: '/Asish_Kumar_Patro_CV.pdf', external: true, pdf: true, icon: FileText },
  { label: 'Notes', href: '/notes', icon: BookOpen },
  { label: 'Contact', href: '/contact', icon: Send },
  { label: 'GitHub', href: GITHUB_URL, external: true, icon: Code2 },
  { label: 'LinkedIn', href: LINKEDIN_URL, external: true, icon: LinkedInIcon },
] as const

export function FloatingDock() {
  const pathname = usePathname()
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const [visible, setVisible] = useState(true)
  const { playTick, playClick } = useSound()

  useEffect(() => {
    const toggle = () => setVisible((current) => !current)
    window.addEventListener('portfolio:toggle-dock', toggle)
    return () => window.removeEventListener('portfolio:toggle-dock', toggle)
  }, [])

  if (!visible) return null

  return <nav className="floating-dock" aria-label="Quick navigation" onMouseLeave={() => setHoveredIndex(null)}>
    {dockItems.map((item, index) => {
      const Icon = item.icon
      const distance = hoveredIndex === null ? Infinity : Math.abs(index - hoveredIndex)
      const scale = distance === 0 ? 1.32 : distance === 1 ? 1.12 : 1
      const external = 'external' in item && item.external
      const active = 'href' in item && !external && (item.href === '/' ? pathname === '/' : pathname.startsWith(item.href))
      const contents = <><Icon className="dock-icon" aria-hidden="true"/><span className="dock-tooltip" role="tooltip">{item.label}</span>{active && <span className="dock-active-dot" aria-hidden="true"/>}</>
      const commonProps = {
        className: `dock-item${active ? ' dock-item-active' : ''}${hoveredIndex === index ? ' dock-item-hovered' : ''}`,
        style: { transform: `translateY(${distance === 0 ? '-3px' : '0'}) scale(${scale})` },
        onMouseEnter: () => {
          setHoveredIndex(index)
          playTick()
        },
        onFocus: () => {
          setHoveredIndex(index)
          playTick()
        },
        onBlur: () => setHoveredIndex(null),
      }

      if ('terminal' in item) {
        return <button {...commonProps} type="button" key={item.label} aria-label="Open terminal command drawer (Ctrl+K)" onClick={() => { playClick(); window.dispatchEvent(new Event('portfolio:open-terminal')) }}>{contents}</button>
      }

      if ('pdf' in item && item.pdf) {
        return <a {...commonProps} key={item.label} href={item.href} aria-label={item.label} target="_blank" rel="noopener noreferrer" onClick={playClick}>{contents}</a>
      }

      return <Link {...commonProps} key={item.label} href={item.href} aria-label={item.label} aria-current={active ? 'page' : undefined} target={external ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined} onClick={playClick}>{contents}</Link>
    })}
  </nav>
}
