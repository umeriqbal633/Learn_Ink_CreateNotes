'use client'

import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { CheckCircle, ChevronLeft, ChevronRight, RotateCcw, XCircle } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import type { Flashcard, QuizQuestion } from '@learnink/shared'

interface NoteViewerProps {
  markdownNotes: string
  flashcards: Flashcard[]
  quiz: QuizQuestion[]
}

export function NoteViewer({ markdownNotes, flashcards, quiz }: NoteViewerProps) {
  return (
    <Tabs defaultValue="notes" className="w-full">
      <TabsList className="mb-6 grid w-full grid-cols-3 bg-white/[0.04]">
        <TabsTrigger value="notes">Notes</TabsTrigger>
        <TabsTrigger value="flashcards">Flashcards ({flashcards.length})</TabsTrigger>
        <TabsTrigger value="quiz">Quiz ({quiz.length})</TabsTrigger>
      </TabsList>

      <TabsContent value="notes">
        <div className="prose prose-invert prose-sm max-w-none rounded-xl border border-white/[0.06] bg-white/[0.02] p-6">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{markdownNotes}</ReactMarkdown>
        </div>
      </TabsContent>

      <TabsContent value="flashcards">
        <FlashcardsTab flashcards={flashcards} />
      </TabsContent>

      <TabsContent value="quiz">
        <QuizTab quiz={quiz} />
      </TabsContent>
    </Tabs>
  )
}

function FlashcardsTab({ flashcards }: { flashcards: Flashcard[] }) {
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const card = flashcards[index]

  function prev() {
    setFlipped(false)
    setIndex((i) => (i > 0 ? i - 1 : flashcards.length - 1))
  }
  function next() {
    setFlipped(false)
    setIndex((i) => (i < flashcards.length - 1 ? i + 1 : 0))
  }

  if (!card) return <p className="text-center text-slate-500">No flashcards available.</p>

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Card counter */}
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <span className="font-medium text-white">{index + 1}</span>
        <span>/ {flashcards.length}</span>
        {card.topic && (
          <Badge className="ml-2 border-violet-500/30 bg-violet-500/10 text-violet-400 text-xs">
            {card.topic}
          </Badge>
        )}
      </div>

      {/* Flip card */}
      <button
        onClick={() => setFlipped((f) => !f)}
        className="group relative h-52 w-full max-w-xl cursor-pointer rounded-2xl border border-white/[0.08] bg-white/[0.03] p-8 text-center transition-all hover:border-violet-500/30 hover:bg-white/[0.06] focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label="Click to flip card"
      >
        <div className="flex h-full flex-col items-center justify-center gap-3">
          <p className="text-xs font-medium uppercase tracking-widest text-slate-600">
            {flipped ? 'Answer' : 'Question'}
          </p>
          <p className="text-lg font-medium text-white leading-relaxed">
            {flipped ? card.back : card.front}
          </p>
          <p className="text-xs text-slate-600 group-hover:text-slate-500 transition-colors">
            {flipped ? 'Click to see question' : 'Click to reveal answer'}
          </p>
        </div>
      </button>

      {/* Controls */}
      <div className="flex items-center gap-3">
        <Button variant="outline" size="icon" onClick={prev} aria-label="Previous card">
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => { setFlipped(false); setIndex(0) }}
          className="text-slate-400"
        >
          <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
          Restart
        </Button>
        <Button variant="outline" size="icon" onClick={next} aria-label="Next card">
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}

function QuizTab({ quiz }: { quiz: QuizQuestion[] }) {
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [submitted, setSubmitted] = useState(false)

  const score = quiz.filter((q) => answers[q.id] === q.correct).length

  function select(questionId: string, optionIndex: number) {
    if (submitted) return
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }))
  }

  function reset() {
    setAnswers({})
    setSubmitted(false)
  }

  return (
    <div className="space-y-6">
      {submitted && (
        <div className="flex items-center gap-3 rounded-xl border border-violet-500/30 bg-violet-500/10 px-5 py-4">
          <div className="text-3xl font-bold text-white">
            {score}/{quiz.length}
          </div>
          <div>
            <p className="font-semibold text-white">
              {score === quiz.length ? 'Perfect score!' : score >= quiz.length * 0.7 ? 'Great job!' : 'Keep studying!'}
            </p>
            <p className="text-sm text-slate-400">
              {Math.round((score / quiz.length) * 100)}% correct
            </p>
          </div>
          <Button variant="outline" size="sm" className="ml-auto" onClick={reset}>
            <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
            Retry
          </Button>
        </div>
      )}

      {quiz.map((q, qi) => {
        const chosen = answers[q.id]
        const answered = chosen !== undefined
        const correct = chosen === q.correct

        return (
          <div
            key={q.id}
            className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-5 space-y-4"
          >
            <p className="font-medium text-white">
              <span className="mr-2 text-slate-500">{qi + 1}.</span>
              {q.question}
            </p>

            <div className="space-y-2">
              {q.options.map((option, oi) => {
                const isChosen = chosen === oi
                const isCorrect = oi === q.correct
                let cls =
                  'flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-sm text-left transition-all '

                if (!submitted) {
                  cls += isChosen
                    ? 'border-violet-500/50 bg-violet-500/15 text-white'
                    : 'border-white/[0.06] bg-transparent text-slate-400 hover:border-white/20 hover:text-white cursor-pointer'
                } else {
                  if (isCorrect) {
                    cls += 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300'
                  } else if (isChosen && !correct) {
                    cls += 'border-red-500/50 bg-red-500/10 text-red-400'
                  } else {
                    cls += 'border-white/[0.04] bg-transparent text-slate-600'
                  }
                }

                return (
                  <button
                    key={oi}
                    className={cls}
                    onClick={() => select(q.id, oi)}
                    disabled={submitted}
                  >
                    <span className="shrink-0 flex h-5 w-5 items-center justify-center rounded-full border border-current text-xs font-bold">
                      {String.fromCharCode(65 + oi)}
                    </span>
                    <span className="flex-1">{option}</span>
                    {submitted && isCorrect && <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />}
                    {submitted && isChosen && !correct && <XCircle className="h-4 w-4 text-red-400 shrink-0" />}
                  </button>
                )
              })}
            </div>

            {submitted && q.explanation && (
              <p className="text-xs text-slate-400 border-t border-white/[0.06] pt-3">
                <span className="font-medium text-slate-300">Explanation: </span>
                {q.explanation}
              </p>
            )}
          </div>
        )
      })}

      {!submitted && Object.keys(answers).length === quiz.length && (
        <Button variant="gradient" size="lg" className="w-full" onClick={() => setSubmitted(true)}>
          Submit Answers
        </Button>
      )}
    </div>
  )
}
