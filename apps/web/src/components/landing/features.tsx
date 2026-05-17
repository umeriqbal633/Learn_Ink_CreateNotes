import {
  FileText,
  CreditCard,
  Brain,
  FileCode,
  Download,
  Sparkles,
  BookOpen,
  BarChart2,
} from 'lucide-react'

const features = [
  {
    icon: Brain,
    title: 'Smart Extraction',
    description:
      'AI automatically identifies key concepts, definitions, formulas, and code snippets from any conversation.',
    color: 'text-violet-400',
    bg: 'bg-violet-500/10',
  },
  {
    icon: FileText,
    title: 'Structured Notes',
    description:
      'Get hierarchically organized Markdown notes with headings, bullet points, and syntax-highlighted code blocks.',
    color: 'text-indigo-400',
    bg: 'bg-indigo-500/10',
  },
  {
    icon: CreditCard,
    title: 'Flashcards',
    description:
      'Auto-generated question/answer cards exported to CSV for seamless import into Anki or any SRS tool.',
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
  },
  {
    icon: BookOpen,
    title: 'Multiple-Choice Quiz',
    description:
      'Test your knowledge with AI-crafted MCQ quizzes complete with explanations for each answer.',
    color: 'text-cyan-400',
    bg: 'bg-cyan-500/10',
  },
  {
    icon: FileCode,
    title: 'Handwritten-Style PDFs',
    description:
      'Beautiful PDFs with notebook backgrounds, handwriting fonts, KaTeX formulas, and syntax highlighting.',
    color: 'text-green-400',
    bg: 'bg-green-500/10',
  },
  {
    icon: Sparkles,
    title: 'One-Page Revision Sheet',
    description:
      'Condensed summary of the entire conversation — perfect for last-minute exam prep.',
    color: 'text-amber-400',
    bg: 'bg-amber-500/10',
  },
  {
    icon: BarChart2,
    title: 'Multi-Platform Support',
    description:
      'Works with ChatGPT, Claude, Gemini, Perplexity, and Grok — wherever you learn.',
    color: 'text-pink-400',
    bg: 'bg-pink-500/10',
  },
  {
    icon: Download,
    title: 'Instant Download',
    description:
      'Download notes as PDF, export flashcards to CSV, or copy Markdown — all in seconds.',
    color: 'text-rose-400',
    bg: 'bg-rose-500/10',
  },
]

export function Features() {
  return (
    <section id="features" className="bg-[#09090f] py-28">
      <div className="container">
        <div className="mx-auto max-w-2xl text-center mb-16">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-violet-400">
            Features
          </p>
          <h2 className="text-4xl font-bold text-white sm:text-5xl">
            Everything you need to{' '}
            <span className="gradient-text">study smarter</span>
          </h2>
          <p className="mt-4 text-lg text-slate-400">
            LearnInk doesn't just copy your chat — it understands it and transforms it into multiple formats optimized for long-term retention.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="group rounded-2xl border border-white/8 bg-white/[0.02] p-6 transition-all hover:border-white/15 hover:bg-white/[0.04] hover:-translate-y-1"
            >
              <div className={`mb-4 inline-flex rounded-xl p-3 ${feature.bg}`}>
                <feature.icon className={`h-6 w-6 ${feature.color}`} />
              </div>
              <h3 className="mb-2 font-semibold text-white">{feature.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
