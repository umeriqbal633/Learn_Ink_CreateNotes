import { Chrome, Zap, Download } from 'lucide-react'

const steps = [
  {
    step: '01',
    icon: Chrome,
    title: 'Install the Extension',
    description:
      'Add LearnInk to Chrome or Edge in seconds. It works invisibly in the background on all supported AI platforms.',
    color: 'text-violet-400',
    bg: 'bg-violet-500/10 border-violet-500/20',
  },
  {
    step: '02',
    icon: Zap,
    title: 'Click "Generate Notes"',
    description:
      'While on any AI chat, click the floating LearnInk button. Our AI extracts and structures the conversation intelligently.',
    color: 'text-indigo-400',
    bg: 'bg-indigo-500/10 border-indigo-500/20',
  },
  {
    step: '03',
    icon: Download,
    title: 'Download & Study',
    description:
      'Get structured notes, flashcards, a quiz, and a revision sheet — all ready to download as PDF or export to Anki.',
    color: 'text-blue-400',
    bg: 'bg-blue-500/10 border-blue-500/20',
  },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-[#080810] py-28">
      <div className="container">
        <div className="mx-auto max-w-2xl text-center mb-16">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-violet-400">
            How It Works
          </p>
          <h2 className="text-4xl font-bold text-white sm:text-5xl">
            Three steps to{' '}
            <span className="gradient-text">smarter studying</span>
          </h2>
          <p className="mt-4 text-lg text-slate-400">
            No copy-pasting. No reformatting. Just one click from raw conversation to polished study materials.
          </p>
        </div>

        <div className="relative mx-auto max-w-5xl">
          {/* Connector line */}
          <div className="absolute left-1/2 top-24 hidden h-[calc(100%-6rem)] w-px -translate-x-1/2 bg-gradient-to-b from-violet-500/50 via-indigo-500/50 to-blue-500/50 lg:block" />

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {steps.map((step) => (
              <div key={step.step} className="relative flex flex-col items-center text-center">
                <div
                  className={`relative z-10 mb-6 flex h-20 w-20 items-center justify-center rounded-2xl border ${step.bg}`}
                >
                  <step.icon className={`h-8 w-8 ${step.color}`} />
                  <span
                    className={`absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#080810] border border-white/10 text-xs font-bold ${step.color}`}
                  >
                    {step.step}
                  </span>
                </div>
                <h3 className="mb-3 text-xl font-bold text-white">{step.title}</h3>
                <p className="text-slate-400 leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
