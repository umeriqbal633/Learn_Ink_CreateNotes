import Link from 'next/link'
import { ArrowRight, Brain, CreditCard, FileText } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { PLATFORM_LABELS } from '@learnink/shared'
import type { Platform } from '@learnink/shared'

interface NoteCardProps {
  id: string
  title: string
  summary: string
  platform: Platform
  flashcardCount: number
  quizCount: number
  createdAt: string
}

const platformColors: Record<Platform, string> = {
  chatgpt: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
  claude: 'border-orange-500/30 bg-orange-500/10 text-orange-400',
  gemini: 'border-blue-500/30 bg-blue-500/10 text-blue-400',
  perplexity: 'border-violet-500/30 bg-violet-500/10 text-violet-400',
  grok: 'border-slate-500/30 bg-slate-500/10 text-slate-400',
  other: 'border-pink-500/30 bg-pink-500/10 text-pink-400',
}

export function NoteCard({
  id,
  title,
  summary,
  platform,
  flashcardCount,
  quizCount,
  createdAt,
}: NoteCardProps) {
  const date = new Date(createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

  return (
    <Link
      href={`/dashboard/notes/${id}`}
      className="group flex flex-col gap-4 rounded-xl border border-white/[0.06] bg-white/[0.02] p-5 transition-all hover:border-violet-500/30 hover:bg-white/[0.04]"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="line-clamp-2 text-sm font-semibold text-white group-hover:text-violet-300 transition-colors">
          {title}
        </h3>
        <Badge className={`shrink-0 text-xs border ${platformColors[platform]}`}>
          {PLATFORM_LABELS[platform]}
        </Badge>
      </div>

      <p className="line-clamp-2 text-xs text-slate-500 leading-relaxed">{summary}</p>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 text-xs text-slate-600">
          <span className="flex items-center gap-1">
            <CreditCard className="h-3 w-3" />
            {flashcardCount} cards
          </span>
          <span className="flex items-center gap-1">
            <Brain className="h-3 w-3" />
            {quizCount} questions
          </span>
          <span className="flex items-center gap-1">
            <FileText className="h-3 w-3" />
            {date}
          </span>
        </div>
        <ArrowRight className="h-3.5 w-3.5 text-slate-700 transition-transform group-hover:translate-x-0.5 group-hover:text-violet-400" />
      </div>
    </Link>
  )
}
