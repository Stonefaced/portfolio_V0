'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { CHATGPT_PROFILE_URL } from '@/lib/profile-actions'
import { ReplayIntroButton } from '@/components/intro-gate'

const githubUrl = 'https://github.com/Stonefaced'
type MenuName = 'File' | 'Edit' | 'View'
const menuNames: MenuName[] = ['File', 'Edit', 'View']

export function TopMenuBar() {
  const rootRef = useRef<HTMLElement>(null)
  const triggerRefs = useRef<Record<MenuName, HTMLButtonElement | null>>({ File: null, Edit: null, View: null })
  const toastTimer = useRef<number | null>(null)
  const [openMenu, setOpenMenu] = useState<MenuName | null>(null)
  const [toast, setToast] = useState('')

  useEffect(() => {
    function dismissOutside(event: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpenMenu(null)
    }
    function dismissEscape(event: globalThis.KeyboardEvent) {
      if (event.key !== 'Escape' || !openMenu) return
      event.preventDefault()
      triggerRefs.current[openMenu]?.focus()
      setOpenMenu(null)
    }
    document.addEventListener('pointerdown', dismissOutside)
    window.addEventListener('keydown', dismissEscape)
    return () => {
      document.removeEventListener('pointerdown', dismissOutside)
      window.removeEventListener('keydown', dismissEscape)
      if (toastTimer.current) window.clearTimeout(toastTimer.current)
    }
  }, [openMenu])

  function announce(message: string) {
    setToast(message)
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(''), 2400)
  }

  function toggleMenu(name: MenuName) {
    const next = openMenu === name ? null : name
    setOpenMenu(next)
    if (next) window.requestAnimationFrame(() => rootRef.current?.querySelector<HTMLElement>(`#menu-${next.toLowerCase()} [role="menuitem"]`)?.focus())
  }

  function handleMenuKeyDown(event: KeyboardEvent<HTMLDivElement>, name: MenuName) {
    const menu = event.currentTarget
    const items = Array.from(menu.querySelectorAll<HTMLElement>('[role="menuitem"]'))
    const currentIndex = items.indexOf(document.activeElement as HTMLElement)
    if (event.key === 'Escape') {
      event.preventDefault()
      triggerRefs.current[name]?.focus()
      setOpenMenu(null)
      return
    }
    if (!items.length || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
    event.preventDefault()
    const nextIndex = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : (currentIndex + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length
    items[nextIndex]?.focus()
  }

  async function copyGitHubUrl() {
    setOpenMenu(null)
    try {
      await navigator.clipboard.writeText(githubUrl)
      announce('GitHub URL copied')
    } catch {
      announce('Clipboard access was unavailable')
    }
  }

  function saveContact() {
    const vCard = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      'N:Patro;Asish Kumar;;;',
      'FN:Asish Kumar Patro',
      'ORG:Kalinga Institute of Industrial Technology',
      'TITLE:B.Tech CSE Student',
      'ADR;TYPE=HOME:;;Bhubaneswar;;;India',
      `URL:${githubUrl}`,
      'END:VCARD',
    ].join('\r\n')
    const url = URL.createObjectURL(new Blob([vCard], { type: 'text/vcard;charset=utf-8' }))
    const download = document.createElement('a')
    download.href = url
    download.download = 'Asish_Kumar_Patro.vcf'
    download.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setOpenMenu(null)
    announce('Contact saved as Asish_Kumar_Patro.vcf')
  }

  function toggleDock() {
    window.dispatchEvent(new Event('portfolio:toggle-dock'))
    setOpenMenu(null)
    announce('Floating dock visibility toggled')
  }

  function toggleTerminal() {
    window.dispatchEvent(new Event('portfolio:toggle-terminal'))
    setOpenMenu(null)
  }

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setOpenMenu(null)
  }

  return <nav className="top-menu-bar" aria-label="Portfolio menus" ref={rootRef}>
    {menuNames.map((name) => <div className="top-menu-item" key={name}>
      <button className={`top-menu-trigger${openMenu === name ? ' is-open' : ''}`} type="button" aria-haspopup="menu" aria-expanded={openMenu === name} aria-controls={`menu-${name.toLowerCase()}`} ref={(element) => { triggerRefs.current[name] = element }} onClick={() => toggleMenu(name)}>{name}</button>
      {openMenu === name && <div className="top-menu-dropdown" id={`menu-${name.toLowerCase()}`} role="menu" aria-label={`${name} menu`} onKeyDown={(event) => handleMenuKeyDown(event, name)}>
        {name === 'File' && <>
          <a role="menuitem" tabIndex={-1} href={CHATGPT_PROFILE_URL} target="_blank" rel="noreferrer" onClick={() => setOpenMenu(null)}>Ask ChatGPT About Me</a>
          <a role="menuitem" tabIndex={-1} href={githubUrl} target="_blank" rel="noreferrer" onClick={() => setOpenMenu(null)}>Verify GitHub Streak</a>
          <Link role="menuitem" tabIndex={-1} href="/experience#cv" onClick={() => setOpenMenu(null)}>Download CV</Link>
          <button role="menuitem" tabIndex={-1} type="button" onClick={saveContact}>Save My Contact</button>
        </>}
        {name === 'Edit' && <>
          <button role="menuitem" tabIndex={-1} type="button" onClick={copyGitHubUrl}>Copy GitHub URL</button>
          <button role="menuitem" tabIndex={-1} type="button" onClick={scrollToTop}>Scroll to Top</button>
          <button role="menuitem" tabIndex={-1} type="button" onClick={toggleDock}>Toggle Floating Dock</button>
          <button role="menuitem" tabIndex={-1} type="button" onClick={toggleTerminal}>Toggle Terminal <span className="menu-shortcut">Ctrl+K</span></button>
        </>}
        {name === 'View' && <>
          {([['Projects','/projects'],['Skills','/skills'],['Toolbox','/toolbox'],['Experience','/experience'],['Notes','/notes'],['Changelog','/changelog'],['Contact','/contact']] as const).map(([label, href]) => <Link role="menuitem" tabIndex={-1} href={href} key={href} onClick={() => setOpenMenu(null)}>{label}</Link>)}<ReplayIntroButton role="menuitem" tabIndex={-1} className="top-menu-replay" onReplay={() => setOpenMenu(null)}/>
        </>}
      </div>}
    </div>)}
    {toast && <div className="menu-toast" role="status" aria-live="polite">{toast}</div>}
  </nav>
}
