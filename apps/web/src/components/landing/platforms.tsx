export function Platforms() {
  const platforms = [
    { name: 'ChatGPT', logo: '🤖', color: 'from-green-500/20 to-green-600/10' },
    { name: 'Claude', logo: '🧠', color: 'from-orange-500/20 to-orange-600/10' },
    { name: 'Gemini', logo: '✨', color: 'from-blue-500/20 to-blue-600/10' },
    { name: 'Perplexity', logo: '🔍', color: 'from-cyan-500/20 to-cyan-600/10' },
    { name: 'Grok', logo: '⚡', color: 'from-slate-500/20 to-slate-600/10' },
  ]

  return (
    <section className="border-y border-white/5 bg-[#080810] py-14">
      <div className="container">
        <p className="mb-10 text-center text-sm font-medium uppercase tracking-widest text-slate-500">
          Works with every major AI platform
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          {platforms.map((p) => (
            <div
              key={p.name}
              className={`flex items-center gap-3 rounded-xl border border-white/10 bg-gradient-to-br ${p.color} px-5 py-3 transition-all hover:border-white/20 hover:scale-105`}
            >
              <span className="text-2xl">{p.logo}</span>
              <span className="font-semibold text-white">{p.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
