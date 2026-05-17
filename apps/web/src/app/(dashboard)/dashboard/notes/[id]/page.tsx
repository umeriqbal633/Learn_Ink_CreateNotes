import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { ArrowLeft, Calendar, Tag } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { Badge } from '@/components/ui/badge'
import { NoteViewer } from '@/components/dashboard/note-viewer'
import { ExportButtons } from '@/components/dashboard/export-buttons'
import { PLATFORM_LABELS } from '@learnink/shared'
import type { Flashcard, Platform, QuizQuestion } from '@learnink/shared'

interface Props {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const supabase = await createClient()
  const { data } = await supabase.from('projects').select('title').eq('id', id).single()
  return { title: data?.title ?? 'Note' }
}

export default async function NoteDetailPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: project, error } = await supabase
    .from('projects')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (error || !project) notFound()

  const flashcards = (
    Array.isArray(project.flashcards_json) ? project.flashcards_json : []
  ) as Flashcard[]
  const quiz = (Array.isArray(project.quiz_json) ? project.quiz_json : []) as QuizQuestion[]
  const rs = project.revision_sheet as { summary?: string; keyPoints?: string[] } | null

  const createdAt = new Date(project.created_at).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className="mx-auto max-w-4xl px-6 py-8 space-y-6">
      {/* Back link */}
      <Link
        href="/dashboard/library"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-white transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Library
      </Link>

      {/* Note header */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="border-violet-500/30 bg-violet-500/10 text-violet-400">
            <Tag className="h-3 w-3 mr-1" />
            {PLATFORM_LABELS[project.source_platform as Platform]}
          </Badge>
          <span className="flex items-center gap-1 text-xs text-slate-600">
            <Calendar className="h-3 w-3" />
            {createdAt}
          </span>
        </div>

        <div className="flex items-start justify-between gap-4 flex-wrap">
          <h1 className="text-2xl font-bold text-white leading-tight">{project.title}</h1>
          <ExportButtons title={project.title} markdownNotes={project.markdown_notes} />
        </div>

        {rs?.summary && (
          <p className="text-sm text-slate-400 leading-relaxed max-w-2xl">{rs.summary}</p>
        )}

        {rs?.keyPoints && rs.keyPoints.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {rs.keyPoints.slice(0, 8).map((kp: string) => (
              <span
                key={kp}
                className="rounded-full border border-white/[0.06] bg-white/[0.03] px-2.5 py-0.5 text-xs text-slate-400"
              >
                {kp}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Tabs: Notes / Flashcards / Quiz */}
      <NoteViewer
        markdownNotes={project.markdown_notes}
        flashcards={flashcards}
        quiz={quiz}
      />
    </div>
  )
}
