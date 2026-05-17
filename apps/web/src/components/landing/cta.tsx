import Link from 'next/link'
import { ArrowRight, Chrome } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function CTA() {
  return (
    <section className="relative overflow-hidden bg-[#080810] py-28">
      {/* Gradient orb */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="h-[500px] w-[500px] rounded-full bg-violet-600/20 blur-[120px]" />
      </div>

      <div className="container relative z-10">
        <div className="mx-auto max-w-3xl rounded-3xl border border-violet-500/20 bg-gradient-to-b from-violet-500/10 to-transparent p-12 text-center shadow-2xl shadow-violet-500/10">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-violet-400">
            Get Started Today
          </p>
          <h2 className="mb-4 text-4xl font-extrabold text-white sm:text-5xl">
            Stop rereading. Start{' '}
            <span className="gradient-text">remembering.</span>
          </h2>
          <p className="mb-10 text-lg text-slate-400">
            Join thousands of students who transform their AI study sessions into lasting knowledge — in one click.
          </p>

          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button variant="gradient" size="xl" asChild>
              <Link href="/signup">
                Start for Free
                <ArrowRight className="h-5 w-5" />
              </Link>
            </Button>
            <Button variant="gradient-outline" size="xl" asChild>
              <Link href="/extension">
                <Chrome className="h-5 w-5" />
                Install Chrome Extension
              </Link>
            </Button>
          </div>

          <p className="mt-6 text-sm text-slate-500">
            Free forever • No credit card required • 2-minute setup
          </p>
        </div>
      </div>
    </section>
  )
}
