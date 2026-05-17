import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'

const faqs = [
  {
    q: 'Which AI platforms does LearnInk support?',
    a: 'LearnInk currently supports ChatGPT (chatgpt.com), Claude (claude.ai), Google Gemini (gemini.google.com), Perplexity AI (perplexity.ai), and Grok (grok.com). We are continuously adding new platforms.',
  },
  {
    q: 'How does the browser extension work?',
    a: 'After installing the extension, a floating "Generate Notes" button appears on any supported AI chat page. Click it to extract the conversation — LearnInk sends it to our AI pipeline and returns structured notes, flashcards, a quiz, and a revision sheet within seconds.',
  },
  {
    q: 'Is my conversation data private?',
    a: 'Yes. Conversation data is sent securely to our servers for processing and is not stored permanently unless you are logged in and choose to save notes to your library. We never sell or share your data.',
  },
  {
    q: 'Can I use the flashcards in Anki?',
    a: 'Absolutely. Flashcards are exportable as a CSV file that you can import directly into Anki using the standard "Basic" card format — front and back fields with optional tags.',
  },
  {
    q: 'What does the handwritten PDF look like?',
    a: 'The handwritten PDF uses a lined notebook background, a handwriting-style font, and is formatted with clear headings, bullet points, code blocks with syntax highlighting, and KaTeX-rendered mathematical formulas.',
  },
  {
    q: 'Do I need an OpenAI API key?',
    a: 'No. LearnInk handles all AI processing on our backend. You do not need any API keys — just install the extension and sign up.',
  },
  {
    q: 'Is LearnInk really free?',
    a: 'Yes, completely free during early access. No credit card, no usage limits. We want students to fall in love with the product before we think about pricing.',
  },
]

export function FAQ() {
  return (
    <section id="faq" className="bg-[#09090f] py-28">
      <div className="container">
        <div className="mx-auto max-w-2xl text-center mb-16">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-violet-400">
            FAQ
          </p>
          <h2 className="text-4xl font-bold text-white sm:text-5xl">
            Frequently asked{' '}
            <span className="gradient-text">questions</span>
          </h2>
        </div>

        <div className="mx-auto max-w-3xl">
          <Accordion type="single" collapsible className="space-y-0">
            {faqs.map((faq, i) => (
              <AccordionItem key={i} value={`item-${i}`}>
                <AccordionTrigger className="text-white hover:text-violet-400">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-slate-400 leading-relaxed">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  )
}
