'use client'

import Link from 'next/link'
import { ArrowRight, Chrome, Star, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

export function Hero() {
  return (
    <section className="relative min-h-screen overflow-hidden bg-[#080810] pt-24 pb-20">
      {/* Background gradients */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[600px] w-[600px] rounded-full bg-violet-600/20 blur-[120px]" />
        <div className="absolute top-1/2 left-1/4 h-[400px] w-[400px] rounded-full bg-indigo-600/15 blur-[100px]" />
        <div className="absolute bottom-0 right-1/4 h-[300px] w-[300px] rounded-full bg-purple-600/10 blur-[80px]" />
        {/* Grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)',
            backgroundSize: '50px 50px',
          }}
        />
      </div>

      <div className="container relative z-10">
        <div className="mx-auto max-w-4xl text-center">
          {/* Beta badge */}
          <div className="mb-6 flex justify-center">
            <Badge variant="subtle" className="gap-1.5 px-3 py-1 text-xs">
              <Star className="h-3 w-3 fill-current" />
              Now in Beta — Free for Early Adopters
            </Badge>
          </div>

          {/* Headline */}
          <h1 className="mb-6 text-5xl font-extrabold leading-tight tracking-tight text-white sm:text-6xl lg:text-7xl">
            Turn AI Conversations{' '}
            <span className="gradient-text block sm:inline">Into Study Notes</span>{' '}
            in One Click
          </h1>

          {/* Subheading */}
          <p className="mx-auto mb-10 max-w-2xl text-lg text-slate-400 sm:text-xl leading-relaxed">
            LearnInk extracts key concepts, definitions, formulas, and code from your ChatGPT,
            Claude, and Gemini chats — generating beautiful notes, flashcards, quizzes, and
            revision sheets instantly.
          </p>

          {/* CTA buttons */}
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button variant="gradient" size="xl" asChild className="w-full sm:w-auto">
              <Link href="/signup">
                <Zap className="h-5 w-5" />
                Get Started Free
                <ArrowRight className="h-5 w-5" />
              </Link>
            </Button>
            <Button
              variant="gradient-outline"
              size="xl"
              asChild
              className="w-full sm:w-auto"
            >
              <Link href="#demo">
                <Chrome className="h-5 w-5" />
                Install Extension
              </Link>
            </Button>
          </div>

          {/* Social proof */}
          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <div className="flex -space-x-2">
              {['#7c3aed', '#6366f1', '#3b82f6', '#8b5cf6', '#a78bfa'].map((color, i) => (
                <div
                  key={i}
                  className="h-8 w-8 rounded-full border-2 border-[#080810]"
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
            <p className="text-sm text-slate-400">
              <span className="font-semibold text-white">2,400+ students</span> already using LearnInk
            </p>
          </div>
        </div>

        {/* Browser mockup */}
        <div className="relative mx-auto mt-20 max-w-5xl">
          <div className="relative rounded-2xl border border-white/10 bg-[#0f0f1a] shadow-2xl shadow-violet-500/10">
            {/* Browser chrome */}
            <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
              <div className="flex gap-1.5">
                <div className="h-3 w-3 rounded-full bg-red-500/70" />
                <div className="h-3 w-3 rounded-full bg-yellow-500/70" />
                <div className="h-3 w-3 rounded-full bg-green-500/70" />
              </div>
              <div className="mx-auto flex h-6 w-72 items-center rounded-md bg-white/5 px-3">
                <span className="text-xs text-slate-500">chatgpt.com/c/study-session</span>
              </div>
            </div>

            {/* Mock chat content */}
            <div className="p-6">
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {/* Left: Chat */}
                <div className="space-y-4">
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    Original Conversation
                  </p>
                  <div className="space-y-3">
                    <MockMessage
                      role="user"
                      text="Explain how the Krebs cycle works and its importance in cellular respiration."
                    />
                    <MockMessage
                      role="ai"
                      text="The Krebs cycle (citric acid cycle) is a series of 8 chemical reactions that occurs in the mitochondrial matrix. It completes the breakdown of glucose that began in glycolysis, producing CO₂, NADH, FADH₂, and ATP. These electron carriers are then used in the electron transport chain to generate the majority of ATP in cellular respiration..."
                    />
                  </div>
                </div>

                {/* Right: Generated notes */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                      Generated Notes
                    </p>
                    <Badge variant="gradient" className="text-xs">
                      <Zap className="h-3 w-3" /> Generated
                    </Badge>
                  </div>
                  <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 p-4 space-y-3">
                    <h3 className="font-semibold text-white text-sm">The Krebs Cycle</h3>
                    <div className="space-y-1.5 text-xs text-slate-400">
                      <p className="font-medium text-violet-400">Key Concepts</p>
                      <p>• Occurs in mitochondrial matrix</p>
                      <p>• 8-step reaction cycle</p>
                      <p>• Produces: CO₂, NADH, FADH₂, ATP</p>
                    </div>
                    <div className="space-y-1.5 text-xs text-slate-400">
                      <p className="font-medium text-violet-400">Key Formula</p>
                      <code className="block rounded bg-white/5 px-2 py-1 font-mono text-green-400">
                        Acetyl-CoA + Oxaloacetate → Citrate
                      </code>
                    </div>
                    <div className="flex gap-2 pt-1">
                      {['Notes', 'Flashcards', 'Quiz', 'PDF'].map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-xs text-slate-400"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Floating extension button mockup */}
          <div className="absolute -right-4 top-1/2 -translate-y-1/2 hidden lg:block animate-float">
            <div className="flex items-center gap-2 rounded-xl border border-violet-500/30 bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-3 shadow-lg shadow-violet-500/25">
              <Zap className="h-4 w-4 text-white" />
              <span className="text-sm font-semibold text-white">Generate Notes</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function MockMessage({ role, text }: { role: 'user' | 'ai'; text: string }) {
  return (
    <div className={`flex gap-2 ${role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
      <div
        className={`h-6 w-6 shrink-0 rounded-full flex items-center justify-center text-xs font-bold ${
          role === 'user'
            ? 'bg-violet-600 text-white'
            : 'bg-green-600/20 text-green-400 border border-green-600/30'
        }`}
      >
        {role === 'user' ? 'U' : 'AI'}
      </div>
      <div
        className={`max-w-[85%] rounded-xl px-3 py-2 text-xs leading-relaxed ${
          role === 'user'
            ? 'bg-violet-600/20 text-violet-200 border border-violet-500/20'
            : 'bg-white/5 text-slate-300 border border-white/10'
        }`}
      >
        {text}
      </div>
    </div>
  )
}
