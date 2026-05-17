import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Brain } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { NoteCard } from '@/components/dashboard/note-card'
import type { Platform } from '@learnink/shared'

export const metadata: Metadata = { title: 'Library' }

interface Props {
  searchParams: Promise<{ platform?: string }>
}

export default async function LibraryPage({ searchParams }: Props) {
  const { platform: filterPlatform } = await searchParams
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  let query = supabase
    .from('projects')
    .select(
      'id, title, source_platform, revision_sheet, flashcards_json, quiz_json, markdown_notes, created_at'
    )
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (filterPlatform && filterPlatform !== 'all') {
    query = query.eq('source_platform', filterPlatform)
  }

  const { data: projects } = await query

  const platforms = ['all', 'chatgpt', 'claude', 'gemini', 'perplexity', 'grok', 'other'] as const
  const platformLabels: Record<string, string> = {
    all: 'All',
    chatgpt: 'ChatGPT',
    claude: 'Claude',
    gemini: 'Gemini',
    perplexity: 'Perplexity',
    grok: 'Grok',
    other: 'Other',
  }
  const active = filterPlatform ?? 'all'

  return (
    <div className="mx-auto max-w-5xl px-6 py-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Library</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          {projects?.length ?? 0} notes saved
        </p>
      </div>

      {/* Platform filter */}
      <div className="flex flex-wrap gap-2">
        {platforms.map((p) => (
          <a
            key={p}
            href={p === 'all' ? '/dashboard/library' : `/dashboard/library?platform=${p}`}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition-all ${
              active === p
                ? 'border-violet-500/50 bg-violet-500/15 text-violet-300'
                : 'border-white/[0.08] text-slate-500 hover:border-white/20 hover:text-slate-300'
            }`}
          >
            {platformLabels[p]}
          </a>
        ))}
      </div>

      {/* Notes grid */}
      {!projects || projects.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-white/[0.08] py-20 text-center">
          <Brain className="h-8 w-8 text-slate-700" />
          <p className="text-sm text-slate-500">
            {active === 'all'
              ? 'No notes yet — generate your first one from the dashboard'
              : `No notes from ${platformLabels[active]} yet`}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {projects.map((p) => {
            const rs = p.revision_sheet as { summary?: string } | null
            const fc = Array.isArray(p.flashcards_json) ? p.flashcards_json : []
            const qz = Array.isArray(p.quiz_json) ? p.quiz_json : []
            return (
              <NoteCard
                key={p.id}
                id={p.id}
                title={p.title}
                summary={rs?.summary ?? p.markdown_notes.slice(0, 140)}
                platform={p.source_platform as Platform}
                flashcardCount={fc.length}
                quizCount={qz.length}
                createdAt={p.created_at}
              />
            )
          })}
        </div>
      )}
    </div>
  )
}
