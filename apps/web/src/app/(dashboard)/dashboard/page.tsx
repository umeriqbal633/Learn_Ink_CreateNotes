import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { BookOpen, Brain, Layers, Sparkles } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { NoteCard } from '@/components/dashboard/note-card'
import { GenerateForm } from '@/components/dashboard/generate-form'
import type { Platform } from '@learnink/shared'

export const metadata: Metadata = { title: 'Dashboard' }

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: profile }, { data: projectsRaw }] = await Promise.all([
    supabase.from('profiles').select('full_name').eq('id', user.id).single(),
    supabase
      .from('projects')
      .select('id, title, source_platform, markdown_notes, revision_sheet, flashcards_json, quiz_json, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(5),
  ])

  const totalNotes = projectsRaw?.length ?? 0

  const totalFlashcards =
    projectsRaw?.reduce((sum, p) => {
      const cards = Array.isArray(p.flashcards_json) ? p.flashcards_json : []
      return sum + cards.length
    }, 0) ?? 0

  const totalQuizQuestions =
    projectsRaw?.reduce((sum, p) => {
      const qs = Array.isArray(p.quiz_json) ? p.quiz_json : []
      return sum + qs.length
    }, 0) ?? 0

  const firstName = (profile?.full_name ?? user.email ?? '').split(' ')[0] || 'there'

  return (
    <div className="mx-auto max-w-5xl px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Good to see you, {firstName}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Generate unlimited study notes from any AI conversation
          </p>
        </div>
        <Link href="/dashboard/library">
          <Button variant="outline" size="sm">
            <BookOpen className="h-3.5 w-3.5" />
            View Library
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          {
            label: 'Total Notes',
            value: totalNotes,
            sub: 'in your library',
            icon: Sparkles,
            color: 'text-violet-400',
          },
          {
            label: 'Flashcards',
            value: totalFlashcards,
            sub: 'generated',
            icon: Layers,
            color: 'text-indigo-400',
          },
          {
            label: 'Quiz Questions',
            value: totalQuizQuestions,
            sub: 'to practise',
            icon: Brain,
            color: 'text-blue-400',
          },
        ].map(({ label, value, sub, icon: Icon, color }) => (
          <div
            key={label}
            className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-5"
          >
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs text-slate-500">{label}</p>
              <Icon className={`h-4 w-4 ${color}`} />
            </div>
            <p className="text-3xl font-bold text-white">{value}</p>
            <p className="text-xs text-slate-600 mt-1">{sub}</p>
          </div>
        ))}
      </div>

      {/* Generate form */}
      <div className="rounded-xl border border-violet-500/20 bg-violet-500/[0.04] p-6">
        <div className="mb-5 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-violet-400" />
          <h2 className="text-sm font-semibold text-white">Generate Notes</h2>
          <span className="text-xs text-slate-500">— paste any AI conversation below</span>
        </div>
        <GenerateForm />
      </div>

      {/* Recent notes */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">Recent Notes</h2>
          <Link
            href="/dashboard/library"
            className="text-xs text-violet-400 hover:text-violet-300 transition-colors"
          >
            View all
          </Link>
        </div>

        {!projectsRaw || projectsRaw.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-white/[0.08] py-14 text-center">
            <Brain className="h-8 w-8 text-slate-700" />
            <p className="text-sm text-slate-500">No notes yet — generate your first one above</p>
          </div>
        ) : (
          <div className="space-y-3">
            {projectsRaw.map((p) => {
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
    </div>
  )
}
