'use client'

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import {
  playClickSound,
  playSnakeNodeSound,
  playTickSound,
  unlockAudioContext,
} from '@/lib/sound-engine'

const STORAGE_KEY = 'asish_portfolio_sfx'

type SoundContextValue = {
  enabled: boolean
  toggle: () => void
  playTick: () => void
  playClick: () => void
  playSnakeNode: (mode: 'eat' | 'restore') => void
}

const SoundContext = createContext<SoundContextValue>({
  enabled: false,
  toggle: () => {},
  playTick: () => {},
  playClick: () => {},
  playSnakeNode: () => {},
})

export function SoundProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved === 'true' || saved === '1') {
        setEnabled(true)
      }
    } catch {
      // Ignore storage access errors.
    }
  }, [])

  useEffect(() => {
    if (!enabled) return
    function handleFirstGesture() {
      unlockAudioContext()
    }
    window.addEventListener('pointerdown', handleFirstGesture, { once: true })
    window.addEventListener('keydown', handleFirstGesture, { once: true })
    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture)
      window.removeEventListener('keydown', handleFirstGesture)
    }
  }, [enabled])

  const toggle = useCallback(() => {
    setEnabled((current) => {
      const next = !current
      try {
        window.localStorage.setItem(STORAGE_KEY, next ? 'true' : 'false')
      } catch {
        // Ignore storage access errors.
      }
      if (next) {
        unlockAudioContext()
        window.setTimeout(() => playClickSound(), 0)
      }
      return next
    })
  }, [])

  const playTick = useCallback(() => {
    if (enabled) playTickSound()
  }, [enabled])

  const playClick = useCallback(() => {
    if (enabled) playClickSound()
  }, [enabled])

  const playSnakeNode = useCallback(
    (mode: 'eat' | 'restore') => {
      if (enabled) playSnakeNodeSound(mode)
    },
    [enabled],
  )

  return (
    <SoundContext.Provider value={{ enabled, toggle, playTick, playClick, playSnakeNode }}>
      {children}
    </SoundContext.Provider>
  )
}

export function useSound() {
  return useContext(SoundContext)
}
