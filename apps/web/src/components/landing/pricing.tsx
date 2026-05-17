import Link from 'next/link'
import { Check, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'

const features = [
  'Unlimited note generations',
  'ChatGPT, Claude, Gemini, Perplexity & Grok',
  'Structured markdown notes',
  'Flashcards with flip interaction',
  'Multiple-choice practice quiz',
  'PDF & DOCX export',
  'Chrome & Edge extension',
  'Notes library & dashboard',
]

export function Pricing() {
  return (
    <section id="pricing" className="bg-[#080810] py-28">
      <div className="container">
        <div className="mx-auto max-w-2xl text-center mb-16">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-violet-400">
            Pricing
          </p>
          <h2 className="text-4xl font-bold text-white sm:text-5xl">
            Free during{' '}
            <span className="gradient-text">early access</span>
          </h2>
          <p className="mt-4 text-lg text-slate-400">
            No credit card. No limits. Just install the extension and start learning.
          </p>
        </div>

        <div className="mx-auto max-w-md">
          <div className="relative rounded-2xl border border-violet-500/50 bg-gradient-to-b from-violet-500/10 to-transparent p-8 shadow-lg shadow-violet-500/10">
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/40 bg-violet-500/20 px-4 py-1 text-xs font-semibold text-violet-300">
                <Zap className="h-3 w-3" />
                Free Early Access
              </span>
            </div>

            <div className="mb-6 text-center">
              <div className="flex items-end justify-center gap-1 mb-2">
                <span className="text-5xl font-extrabold text-white">$0</span>
                <span className="text-slate-400 mb-2">/ forever</span>
              </div>
              <p className="text-sm text-slate-400">Everything included, nothing held back.</p>
            </div>

            <Button variant="gradient" size="lg" className="w-full mb-8" asChild>
              <Link href="/signup">
                <Zap className="h-4 w-4" />
                Get Started Free
              </Link>
            </Button>

            <ul className="space-y-3">
              {features.map((feature) => (
                <li key={feature} className="flex items-center gap-3 text-sm text-slate-300">
                  <Check className="h-4 w-4 shrink-0 text-green-400" />
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="mt-10 text-center text-sm text-slate-500">
          No credit card required. Cancel anytime — though you won&apos;t want to.
        </p>
      </div>
    </section>
  )
}
