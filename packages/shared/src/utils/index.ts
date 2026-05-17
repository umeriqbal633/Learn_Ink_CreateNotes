import type { Platform } from '../types'

// ─── Platform detection ───────────────────────────────────────────────────────

export function detectPlatform(url: string): Platform {
  if (url.includes('chatgpt.com')) return 'chatgpt'
  if (url.includes('claude.ai')) return 'claude'
  if (url.includes('gemini.google.com')) return 'gemini'
  if (url.includes('perplexity.ai')) return 'perplexity'
  if (url.includes('grok.com')) return 'grok'
  return 'other'
}

// ─── Formatting ───────────────────────────────────────────────────────────────

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(iso))
}

export function formatRelativeDate(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60_000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 7) return `${days}d ago`
  return formatDate(iso)
}

export function truncate(str: string, max: number): string {
  if (str.length <= max) return str
  return str.slice(0, max - 3) + '...'
}

// ─── Flashcard CSV export ─────────────────────────────────────────────────────

export function flashcardsToCSV(
  cards: Array<{ front: string; back: string; topic?: string }>
): string {
  const header = 'Front,Back,Tags'
  const rows = cards.map(
    (c) =>
      `"${c.front.replace(/"/g, '""')}","${c.back.replace(/"/g, '""')}","${c.topic ?? ''}"`
  )
  return [header, ...rows].join('\n')
}

// ─── Token estimation ─────────────────────────────────────────────────────────

export function estimateTokens(text: string): number {
  return Math.ceil(text.split(/\s+/).length * 1.3)
}
