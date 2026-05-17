import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-geist-sans',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'LearnInk — Turn AI Conversations Into Study Notes',
    template: '%s | LearnInk',
  },
  description:
    'Convert ChatGPT, Claude, and Gemini conversations into organized study notes, flashcards, quizzes, and beautiful PDFs in one click.',
  keywords: [
    'AI study notes',
    'ChatGPT notes',
    'Claude study notes',
    'flashcards generator',
    'AI learning tool',
    'study assistant',
    'note taking extension',
  ],
  authors: [{ name: 'LearnInk' }],
  creator: 'LearnInk',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://learnink.app',
    title: 'LearnInk — Turn AI Conversations Into Study Notes',
    description:
      'Convert ChatGPT, Claude, and Gemini conversations into organized study notes, flashcards, and beautiful PDFs in one click.',
    siteName: 'LearnInk',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LearnInk — Turn AI Conversations Into Study Notes',
    description:
      'Convert ChatGPT, Claude, and Gemini conversations into organized study notes in one click.',
    creator: '@learninkapp',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export const viewport: Viewport = {
  themeColor: '#080810',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans min-h-screen antialiased`}>
        {children}
      </body>
    </html>
  )
}
