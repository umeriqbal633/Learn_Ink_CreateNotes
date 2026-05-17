// ─── Platform ────────────────────────────────────────────────────────────────

export type Platform =
  | 'chatgpt'
  | 'claude'
  | 'gemini'
  | 'perplexity'
  | 'grok'
  | 'other'

export const PLATFORM_LABELS: Record<Platform, string> = {
  chatgpt: 'ChatGPT',
  claude: 'Claude',
  gemini: 'Gemini',
  perplexity: 'Perplexity',
  grok: 'Grok',
  other: 'Other',
}

export const PLATFORM_URLS: Record<Platform, string> = {
  chatgpt: 'chatgpt.com',
  claude: 'claude.ai',
  gemini: 'gemini.google.com',
  perplexity: 'perplexity.ai',
  grok: 'grok.com',
  other: '',
}

// ─── Plan ─────────────────────────────────────────────────────────────────────

export type Plan = 'free' | 'pro'

export const PLAN_LIMITS: Record<Plan, number> = {
  free: 5,
  pro: Infinity,
}

// ─── Content types ───────────────────────────────────────────────────────────

export interface ConversationMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface Flashcard {
  id: string
  front: string
  back: string
  topic?: string
}

export interface QuizQuestion {
  id: string
  question: string
  options: string[]
  correct: number
  explanation?: string
}

export interface RevisionSheet {
  title: string
  summary: string
  keyPoints: string[]
  formulas?: string[]
  definitions?: Record<string, string>
}

// ─── Project ──────────────────────────────────────────────────────────────────

export interface Project {
  id: string
  userId: string
  title: string
  sourcePlatform: Platform
  originalChat: string
  markdownNotes: string
  revisionSheet: RevisionSheet | null
  flashcards: Flashcard[]
  quiz: QuizQuestion[]
  pdfUrl: string | null
  createdAt: string
}

// ─── API payloads ─────────────────────────────────────────────────────────────

export interface GenerateNotesRequest {
  conversation: ConversationMessage[]
  platform: Platform
  title?: string
}

export interface GenerateNotesResponse {
  projectId: string
  markdownNotes: string
  revisionSheet: RevisionSheet
  flashcards: Flashcard[]
  quiz: QuizQuestion[]
  pdfUrl: string | null
}

export interface ApiError {
  error: string
  code?: string
}

// ─── Subscription ─────────────────────────────────────────────────────────────

export interface Subscription {
  id: string
  userId: string
  stripeCustomerId: string
  stripeSubscriptionId: string
  status: 'active' | 'canceled' | 'past_due' | 'trialing'
  plan: Plan
  currentPeriodEnd: string
}

// ─── User profile ─────────────────────────────────────────────────────────────

export interface UserProfile {
  id: string
  email: string
  fullName: string | null
  createdAt: string
}
