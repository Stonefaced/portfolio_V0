'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createPortal } from 'react-dom'
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react'
import { Code2, CornerDownLeft, X } from 'lucide-react'
import { projects, skillGroups } from '@/lib/portfolio-data'

const commandList = [
  { name: 'help', description: 'List available commands' },
  { name: 'whoami', description: 'Show Asish’s profile' },
  { name: 'ls', description: 'List projects (try: ls projects)' },
  { name: 'open', description: 'Open a project or portfolio page' },
  { name: 'skills', description: 'Show Core, Active, and Learning stacks' },
  { name: 'github', description: 'Open the GitHub profile' },
  { name: 'cv', description: 'Open the printable CV' },
  { name: 'clear', description: 'Clear terminal output' },
]

type OutputEntry = { id: number; command: string; content: ReactNode }

export function TerminalLauncher({ onOpen }: { onOpen?: () => void }) {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const returnFocusRef = useRef<HTMLElement | null>(null)

  function openTerminal() {
    returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    setIsOpen(true)
    onOpen?.()
  }

  function closeTerminal() {
    setIsOpen(false)
    window.requestAnimationFrame(() => returnFocusRef.current?.focus())
  }

  useEffect(() => {
    function handleGlobalKeyDown(event: globalThis.KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        if (isOpen) closeTerminal()
        else openTerminal()
      } else if (event.key === 'Escape' && isOpen) {
        event.preventDefault()
        closeTerminal()
      }
    }

    const handleDockOpen = () => {
      if (!isOpen) openTerminal()
    }
    const handleMenuToggle = () => {
      if (isOpen) closeTerminal()
      else openTerminal()
    }
    window.addEventListener('keydown', handleGlobalKeyDown)
    window.addEventListener('portfolio:open-terminal', handleDockOpen)
    window.addEventListener('portfolio:toggle-terminal', handleMenuToggle)
    return () => {
      window.removeEventListener('keydown', handleGlobalKeyDown)
      window.removeEventListener('portfolio:open-terminal', handleDockOpen)
      window.removeEventListener('portfolio:toggle-terminal', handleMenuToggle)
    }
  }, [isOpen])

  function navigateTo(path: string) {
    router.push(path)
    closeTerminal()
  }

  function renderCommand(command: string, args: string[]): ReactNode | 'clear' | { navigate: string } | { github: true } {
    switch (command) {
      case 'help':
        return <div className="terminal-help-list">{commandList.map((item) => <div className="terminal-help-row" key={item.name}><code>{item.name}</code><span>{item.description}</span></div>)}</div>
      case 'whoami':
        return <div className="terminal-profile"><strong>Asish Kumar Patro</strong><span>B.Tech CSE · 2nd Year @ KIIT</span><span>Bhubaneswar, India</span><a href="https://github.com/Stonefaced" target="_blank" rel="noreferrer">GitHub @Stonefaced ↗</a></div>
      case 'ls':
        if (args[0] !== 'projects') return <p className="terminal-error">Usage: ls projects</p>
        return <div className="terminal-project-list">{projects.map((project) => <Link href={`/projects/${project.slug}`} key={project.slug} onClick={() => closeTerminal()}><span>{project.name}</span><span>{project.status}</span></Link>)}</div>
      case 'open': {
        const target = args.join(' ').replace(/^\/+|\/+$/g, '').toLowerCase()
        const pageRoutes: Record<string, string> = { projects: '/projects', skills: '/skills', experience: '/experience', notes: '/notes', contact: '/contact', cv: '/experience#cv', home: '/' }
        const projectSlug = target.startsWith('projects/') ? target.slice('projects/'.length) : target
        const project = projects.find((item) => item.slug === projectSlug)
        if (project) return { navigate: `/projects/${project.slug}` }
        if (pageRoutes[target]) return { navigate: pageRoutes[target] }
        if (!target) return <p className="terminal-error">Usage: open &lt;project-slug | projects | skills | experience | notes | contact&gt;</p>
        return <p className="terminal-error">No project or page found for “{target}”. Type <code>help</code> to see options.</p>
      }
      case 'skills':
        return <div className="terminal-skills">{skillGroups.map((group) => <div key={group.category}><strong>{group.category}</strong><span>{group.items.map(([name]) => name).join(' · ')}</span></div>)}</div>
      case 'github':
        return { github: true }
      case 'cv':
        return { navigate: '/experience#cv' }
      case 'clear':
        return 'clear'
      default:
        return <p className="terminal-error">Command not found: <code>{command}</code>. Type <code>help</code> to see available commands.</p>
    }
  }

  return <>
    <button className="terminal-nav-button" type="button" aria-haspopup="dialog" aria-expanded={isOpen} onClick={openTerminal}><span className="terminal-nav-mark">&gt;_</span> Terminal <kbd>Ctrl/⌘ K</kbd></button>
    <TerminalModal open={isOpen} onClose={closeTerminal} onNavigate={navigateTo} renderCommand={renderCommand} />
  </>
}

function TerminalModal({
  open,
  onClose,
  onNavigate,
  renderCommand,
}: {
  open: boolean
  onClose: () => void
  onNavigate: (path: string) => void
  renderCommand: (command: string, args: string[]) => ReactNode | 'clear' | { navigate: string } | { github: true }
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const outputIdRef = useRef(0)
  const [input, setInput] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [historyPosition, setHistoryPosition] = useState<number | null>(null)
  const [autocomplete, setAutocomplete] = useState<string[]>([])
  const [autocompleteIndex, setAutocompleteIndex] = useState(0)
  const [outputs, setOutputs] = useState<OutputEntry[]>([])

  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  useEffect(() => {
    if (open && scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [open, outputs])

  function addOutput(command: string, content: ReactNode) {
    outputIdRef.current += 1
    setOutputs((current) => [...current, { id: outputIdRef.current, command, content }].slice(-40))
  }

  function handleInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter' && (event.nativeEvent.isComposing || event.keyCode === 229)) {
      event.preventDefault()
      return
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (history.length === 0) return
      const position = historyPosition === null ? history.length - 1 : Math.max(0, historyPosition - 1)
      setHistoryPosition(position)
      setInput(history[position])
      setAutocomplete([])
      return
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (historyPosition === null) return
      if (historyPosition >= history.length - 1) {
        setHistoryPosition(null)
        setInput('')
      } else {
        const position = historyPosition + 1
        setHistoryPosition(position)
        setInput(history[position])
      }
      setAutocomplete([])
      return
    }

    if (event.key === 'Tab') {
      if (autocomplete.length > 1 && autocomplete.includes(input.trim())) {
        event.preventDefault()
        const nextIndex = (autocomplete.indexOf(input.trim()) + 1) % autocomplete.length
        setAutocompleteIndex(nextIndex)
        setInput(autocomplete[nextIndex])
        return
      }
      const [commandName, ...args] = input.trimStart().split(/\s+/)
      if (!commandName || args.length > 0) return
      const matches = commandList.map((item) => item.name).filter((name) => name.startsWith(commandName.toLowerCase()))
      if (matches.length === 1) {
        event.preventDefault()
        setInput(matches[0])
        setAutocomplete([])
      } else if (matches.length > 1) {
        event.preventDefault()
        setAutocomplete(matches)
        setAutocompleteIndex(0)
        setInput(matches[0])
      } else {
        setAutocomplete([])
      }
    }
  }

  function handleDialogKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'Tab' || event.defaultPrevented) return
    const focusable = dialogRef.current?.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input:not([disabled])')
    if (!focusable?.length) return
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  function executeCommand(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const raw = input.trim()
    if (!raw) return

    setHistory((current) => [...current, raw].slice(-50))
    setHistoryPosition(null)
    setInput('')
    setAutocomplete([])
    const [commandName, ...args] = raw.split(/\s+/)
    const result = renderCommand(commandName.toLowerCase(), args)

    if (result === 'clear') {
      setOutputs([])
      return
    }
    if (result && typeof result === 'object' && 'navigate' in result) {
      onNavigate(result.navigate)
      return
    }
    if (result && typeof result === 'object' && 'github' in result) {
      window.open('https://github.com/Stonefaced', '_blank', 'noopener,noreferrer')
      addOutput(raw, <p>Opened GitHub in a new tab.</p>)
      return
    }
    addOutput(raw, result as ReactNode)
  }

  if (!open) return null

  return createPortal(<div className="terminal-overlay" onClick={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <div className="terminal-modal" id="portfolio-terminal" role="dialog" aria-modal="true" aria-labelledby="terminal-title" ref={dialogRef} onKeyDown={handleDialogKeyDown} onClick={(event) => event.stopPropagation()}>
      <header className="terminal-modal-header">
        <div className="terminal-window-title"><span className="terminal-window-dots"><i/><i/><i/></span><span id="terminal-title">asish@kiit · portfolio terminal</span></div>
        <button className="terminal-close-button" type="button" onClick={onClose} aria-label="Close terminal"><X size={16}/></button>
      </header>
      <div className="terminal-screen" ref={scrollRef} aria-live="polite" aria-relevant="additions text">
        <p className="terminal-intro">Portfolio shell ready. Type <kbd>help</kbd> to explore commands.</p>
        {outputs.map((entry) => <div className="terminal-entry" key={entry.id}>
          <div className="terminal-command-line"><span>asish@kiit:~$</span><code>{entry.command}</code></div>
          <div className="terminal-result">{entry.content}</div>
        </div>)}
      </div>
      <form className="terminal-prompt-form" onSubmit={executeCommand}>
        <label className="sr-only" htmlFor="terminal-command">Terminal command</label>
        <span className="terminal-prompt-label">asish@kiit:~$</span>
        <input ref={inputRef} id="terminal-command" className="terminal-input" value={input} onChange={(event) => { setInput(event.target.value); setAutocomplete([]) }} onKeyDown={handleInputKeyDown} autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder="type a command…" aria-describedby="terminal-shortcut-hint" />
        <button className="terminal-submit-button" type="submit" aria-label="Run command"><CornerDownLeft size={15}/></button>
      </form>
      {autocomplete.length > 0 && <div className="terminal-autocomplete" role="status"><span>Commands:</span>{autocomplete.map((name, index) => <code className={index === autocompleteIndex ? 'is-active' : undefined} key={name}>{name}</code>)}</div>}
      <footer className="terminal-modal-footer" id="terminal-shortcut-hint"><span><kbd>↑</kbd><kbd>↓</kbd> history</span><span><kbd>Tab</kbd> autocomplete</span><span><kbd>Esc</kbd> close</span></footer>
    </div>
  </div>, document.body)
}
