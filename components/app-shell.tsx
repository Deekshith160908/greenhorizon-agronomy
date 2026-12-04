'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Sprout, ArrowUpRight, Menu, X } from 'lucide-react'

const links = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/fields', label: 'Fields' },
  { href: '/advisory', label: 'New advisory' },
  { href: '/npk', label: 'NPK calculator' },
  { href: '/weather', label: 'Weather' },
]

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border/80 bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 md:px-8">
          <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="GreenHorizon home" onClick={() => setMobileOpen(false)}>
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground"><Sprout size={20} /></span>
            <span className="text-[15px] font-semibold tracking-tight">GreenHorizon<span className="hidden text-muted-foreground sm:inline"> Agronomy</span></span>
          </Link>
          <nav aria-label="Main navigation" className="hidden items-center gap-1 text-sm md:flex">
            {links.map((link) => <Link key={link.href} href={link.href} className="whitespace-nowrap rounded-lg px-3 py-2 text-muted-foreground transition hover:bg-secondary hover:text-foreground">{link.label}</Link>)}
          </nav>
          <Link href="/advisory" className="hidden items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90 sm:flex">Get advice <ArrowUpRight size={15} /></Link>
          <button type="button" className="inline-flex size-10 items-center justify-center rounded-lg border border-border text-foreground md:hidden" aria-label={mobileOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileOpen} aria-controls="mobile-navigation" onClick={() => setMobileOpen((open) => !open)}>
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        {mobileOpen && <nav id="mobile-navigation" aria-label="Mobile navigation" className="grid gap-1 border-t border-border px-4 py-3 md:hidden" onKeyDown={(event) => { if (event.key === 'Escape') setMobileOpen(false) }}>
          {links.map((link) => <Link key={link.href} href={link.href} className="rounded-lg px-3 py-3 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground" onClick={() => setMobileOpen(false)}>{link.label}</Link>)}
          <Link href="/advisory" className="mt-1 flex items-center justify-between rounded-lg bg-primary px-3 py-3 text-sm font-medium text-primary-foreground" onClick={() => setMobileOpen(false)}>Get advice <ArrowUpRight size={16} /></Link>
        </nav>}
      </header>
      {children}
      <footer className="border-t border-border bg-card">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between md:px-8">
          <span>Built for Farmers of Karnataka <span aria-hidden="true">·</span> GreenHorizon</span>
          <span>AI guidance supports—not replaces—local agronomic advice.</span>
        </div>
      </footer>
    </div>
  )
}

export function PageHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <div className="mb-8"><p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary">{eyebrow}</p><h1 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1><p className="mt-2 max-w-2xl text-pretty leading-relaxed text-muted-foreground">{description}</p></div>
}
