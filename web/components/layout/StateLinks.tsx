'use client'

import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import { ChevronDown, MapPin } from 'lucide-react'
import type { StateSectionRef } from '@/utils/state-content-shared'

export const StateSites = createContext<StateSectionRef[]>([])

export function StateLink({state, label = 'Visit America Works of'}: {state?: string | null; label?: string}) {
  const site = useContext(StateSites).find(s => s.name === state || s.code === state)
  return site ? <Link href={`/${site.slug}`} className="inline-block text-aw-blue underline font-semibold py-3">{label} {site.name} →</Link> : null
}

export function Locations({mobile = false, close}: {mobile?: boolean; close?: () => void}) {
  const sites = useContext(StateSites)
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    function outside(e: Event) {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [open])
  const style = mobile ? 'text-white font-display text-3xl' : 'location-trigger font-semibold text-[15px]'
  if (!sites.length) return <Link href="/contact" onClick={close} className={style}>Locations</Link>
  return <div className="relative" ref={root} onKeyDown={e => {
    if (e.key === 'Escape' && open) { e.stopPropagation(); setOpen(false); button.current?.focus() }
  }}>
    <button type="button" ref={button} className={`${style} flex items-center gap-2 min-h-11 mx-auto`} aria-expanded={open} onClick={() => setOpen(!open)}>
      {mobile && <MapPin size={19} aria-hidden />}Locations <ChevronDown size={16} aria-hidden />
    </button>
    {open && <div className={`location-list rounded-lg shadow-xl bg-white p-2 overflow-auto max-h-[50vh] ${mobile ? 'mt-2 w-64' : 'absolute top-full right-0 w-64'}`} onClick={() => { setOpen(false); close?.() }}>
      {sites.map(s => <Link href={`/${s.slug}`} key={s.slug}>{s.name}</Link>)}
      <Link className="border-t border-gray-200" href="/contact">All offices</Link>
    </div>}
  </div>
}

// Scope the last visited site to this browser tab. Never trust a stored
// slug as a URL: resolve it against the currently published sites below.
let lastInTab = ''
function readLast() {
  try { return sessionStorage.getItem('aw:last-state') || lastInTab } catch { return lastInTab }
}
const subscribe = () => () => {}
export function StateReturn({current}: {current: StateSectionRef | null}) {
  const sites = useContext(StateSites)
  const last = useSyncExternalStore(subscribe, readLast, () => '')
  useEffect(() => {
    if (!current) return
    lastInTab = current.slug
    try { sessionStorage.setItem('aw:last-state', current.slug) } catch { /* Storage disabled */ }
  }, [current])
  const previous = sites.find(s => s.slug === last)
  if (!previous || current) return null
  return <div className="state-return bg-[#242e78] text-white">
    <div className="max-w-container mx-auto px-4 sm:px-8 flex items-center justify-between text-sm gap-2">
      <Link href={`/${previous.slug}`} className="font-semibold py-3 hover:underline">← Back to {previous.name}</Link>
      <Link className="whitespace-nowrap py-3 hover:underline" href="/contact">All locations ›</Link>
    </div>
  </div>
}