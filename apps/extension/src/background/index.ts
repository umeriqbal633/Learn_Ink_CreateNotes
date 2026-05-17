import { createSupabaseClient } from '../lib/supabase'
import { detectPlatform } from '@learnink/shared'
import type { ConversationMessage } from '@learnink/shared'

const API_URL = import.meta.env.VITE_API_URL as string ?? 'https://learnink.app'

// ─── On install: open welcome page ────────────────────────────────────────────

chrome.runtime.onInstalled.addListener(({ reason }) => {
  if (reason === chrome.runtime.OnInstalledReason.INSTALL) {
    chrome.tabs.create({ url: `${API_URL}/signup` })
  }
})

// ─── Message router ───────────────────────────────────────────────────────────

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  switch (message.type) {
    case 'CHECK_AUTH':
      handleCheckAuth().then(sendResponse)
      return true

    case 'LOGIN':
      handleLogin(message.email as string, message.password as string).then(sendResponse)
      return true

    case 'LOGOUT':
      handleLogout().then(sendResponse)
      return true

    case 'START_GENERATE':
      handleGenerate(message.tabId as number, message.platform as string).then(sendResponse)
      return true

    case 'GENERATE': // from content script floating button
      handleGenerateFromContent(
        message.conversationText as string,
        message.platform as string
      ).then(sendResponse)
      return true
  }
})

// ─── Auth handlers ────────────────────────────────────────────────────────────

async function handleCheckAuth(): Promise<{ user: { id: string; email: string } | null }> {
  const supabase = createSupabaseClient()
  const { data: { session } } = await supabase.auth.getSession()
  if (!session?.user) return { user: null }
  return { user: { id: session.user.id, email: session.user.email! } }
}

async function handleLogin(
  email: string,
  password: string
): Promise<{ user: { id: string; email: string } } | { error: string }> {
  const supabase = createSupabaseClient()
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) return { error: error.message }
  return { user: { id: data.user.id, email: data.user.email! } }
}

async function handleLogout(): Promise<{ success: boolean }> {
  const supabase = createSupabaseClient()
  await supabase.auth.signOut()
  return { success: true }
}

// ─── Generate handler (from popup) ───────────────────────────────────────────

async function handleGenerate(
  tabId: number,
  platform: string
): Promise<{ projectId: string } | { error: string }> {
  // 1. Verify auth
  const supabase = createSupabaseClient()
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) {
    return { error: 'Please sign in to generate notes.' }
  }

  // 2. Ask content script to extract conversation
  let messages: ConversationMessage[]
  try {
    const response = await chrome.tabs.sendMessage(tabId, { type: 'EXTRACT_CONVERSATION' }) as
      | { messages: ConversationMessage[] }
      | { error: string }

    if ('error' in response) return { error: response.error }
    messages = response.messages
  } catch {
    return {
      error: 'Cannot access page. Try refreshing and re-opening LearnInk.',
    }
  }

  if (!messages || messages.length === 0) {
    return {
      error: 'No conversation found. Make sure you have an active chat open.',
    }
  }

  // 3. Convert messages to plain text
  const conversationText = messages
    .map((m) => `${m.role === 'user' ? 'User' : 'AI'}: ${m.content}`)
    .join('\n\n')

  return callGenerateAPI(conversationText, platform, session.access_token)
}

// ─── Generate handler (from content script floating button) ──────────────────

async function handleGenerateFromContent(
  conversationText: string,
  platform: string
): Promise<{ projectId: string } | { error: string }> {
  const supabase = createSupabaseClient()
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) {
    return { error: 'Please sign in via the LearnInk popup first.' }
  }
  return callGenerateAPI(conversationText, platform, session.access_token)
}

// ─── Shared API call ──────────────────────────────────────────────────────────

async function callGenerateAPI(
  conversationText: string,
  platform: string,
  accessToken: string
): Promise<{ projectId: string } | { error: string }> {
  try {
    const res = await fetch(`${API_URL}/api/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ conversationText, platform }),
    })

    const data = await res.json()
    if (!res.ok) {
      return { error: data.error ?? `Server error (${res.status})` }
    }

    return { projectId: data.projectId }
  } catch (err) {
    return { error: 'Network error. Check your connection and try again.' }
  }
}

export {}
