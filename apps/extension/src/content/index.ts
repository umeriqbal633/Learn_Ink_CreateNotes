import { detectPlatform } from '@learnink/shared'
import type { ConversationMessage, Platform } from '@learnink/shared'

const API_URL = import.meta.env.VITE_API_URL ?? 'https://learnink.app'

// ─── Platform-specific extractors ─────────────────────────────────────────────

const EXTRACTORS: Record<Platform, () => ConversationMessage[]> = {
  chatgpt: extractChatGPT,
  claude: extractClaude,
  gemini: extractGemini,
  perplexity: extractPerplexity,
  grok: extractGrok,
  other: () => [],
}

function extractChatGPT(): ConversationMessage[] {
  const messages: ConversationMessage[] = []
  const articles = document.querySelectorAll('[data-message-author-role]')
  articles.forEach((el) => {
    const role = el.getAttribute('data-message-author-role')
    const content = el.textContent?.trim() ?? ''
    if (content && (role === 'user' || role === 'assistant')) {
      messages.push({ role, content })
    }
  })
  return messages
}

function extractClaude(): ConversationMessage[] {
  const allEls = Array.from(
    document.querySelectorAll('[data-testid="human-turn-content"], [data-testid="ai-turn-content"]')
  ).sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))

  return allEls.reduce<ConversationMessage[]>((acc, el) => {
    const isHuman = el.getAttribute('data-testid') === 'human-turn-content'
    const content = el.textContent?.trim() ?? ''
    if (content) acc.push({ role: isHuman ? 'user' : 'assistant', content })
    return acc
  }, [])
}

function extractGemini(): ConversationMessage[] {
  const messages: ConversationMessage[] = []
  document.querySelectorAll('user-query, model-response').forEach((el) => {
    const isUser = el.tagName.toLowerCase() === 'user-query'
    const content = el.textContent?.trim() ?? ''
    if (content) messages.push({ role: isUser ? 'user' : 'assistant', content })
  })
  return messages
}

function extractPerplexity(): ConversationMessage[] {
  const messages: ConversationMessage[] = []
  document.querySelectorAll('[class*="query"]').forEach((el) => {
    const content = el.textContent?.trim() ?? ''
    if (content) messages.push({ role: 'user', content })
  })
  document.querySelectorAll('[class*="prose"]').forEach((el) => {
    const content = el.textContent?.trim() ?? ''
    if (content) messages.push({ role: 'assistant', content })
  })
  return messages
}

function extractGrok(): ConversationMessage[] {
  const messages: ConversationMessage[] = []
  document.querySelectorAll('[class*="message-bubble"]').forEach((el) => {
    const isUser = el.classList.toString().includes('user')
    const content = el.textContent?.trim() ?? ''
    if (content) messages.push({ role: isUser ? 'user' : 'assistant', content })
  })
  return messages
}

// ─── Message listener (from background) ───────────────────────────────────────

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'EXTRACT_CONVERSATION') {
    const platform = detectPlatform(window.location.href)
    const extractor = EXTRACTORS[platform]
    const messages = extractor()

    if (messages.length === 0) {
      sendResponse({ error: 'No conversation found. Open a chat first.' })
    } else {
      sendResponse({ messages })
    }
    return true
  }
})

// ─── Floating button UI ───────────────────────────────────────────────────────

function createFloatingButton(): HTMLElement {
  const btn = document.createElement('button')
  btn.id = 'learnink-btn'
  btn.innerHTML = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>
    </svg>
    <span>Generate Notes</span>
  `
  Object.assign(btn.style, {
    position: 'fixed', bottom: '24px', right: '24px', zIndex: '2147483647',
    display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 18px',
    background: 'linear-gradient(135deg, #7c3aed, #4f46e5)', color: '#ffffff',
    border: 'none', borderRadius: '12px', fontSize: '14px', fontWeight: '600',
    fontFamily: 'system-ui, sans-serif', cursor: 'pointer',
    boxShadow: '0 4px 24px rgba(124, 58, 237, 0.4)', transition: 'all 0.2s ease',
  })
  btn.addEventListener('mouseenter', () => {
    btn.style.transform = 'translateY(-2px)'
    btn.style.boxShadow = '0 8px 32px rgba(124, 58, 237, 0.5)'
  })
  btn.addEventListener('mouseleave', () => {
    btn.style.transform = 'translateY(0)'
    btn.style.boxShadow = '0 4px 24px rgba(124, 58, 237, 0.4)'
  })
  return btn
}

type StatusType = 'info' | 'loading' | 'success' | 'error'

function showStatus(msg: string, type: StatusType = 'info', autoDismiss = true) {
  const existing = document.getElementById('learnink-status')
  if (existing) existing.remove()

  const colors: Record<StatusType, { bg: string; border: string }> = {
    info:    { bg: '#1e1b4b', border: 'rgba(124,58,237,0.3)' },
    loading: { bg: '#1e1b4b', border: 'rgba(124,58,237,0.4)' },
    success: { bg: '#052e16', border: 'rgba(34,197,94,0.4)' },
    error:   { bg: '#450a0a', border: 'rgba(239,68,68,0.4)' },
  }

  const status = document.createElement('div')
  status.id = 'learnink-status'
  Object.assign(status.style, {
    position: 'fixed', bottom: '80px', right: '24px', zIndex: '2147483647',
    padding: '12px 16px', background: colors[type].bg, color: '#ffffff',
    borderRadius: '10px', fontSize: '13px', fontFamily: 'system-ui, sans-serif',
    boxShadow: '0 4px 16px rgba(0,0,0,0.4)', maxWidth: '280px',
    border: `1px solid ${colors[type].border}`, lineHeight: '1.4',
  })
  status.textContent = msg
  document.body.appendChild(status)

  if (autoDismiss) setTimeout(() => status.remove(), 5000)
}

// ─── Floating button click handler ────────────────────────────────────────────

async function handleFloatingButtonClick() {
  const platform = detectPlatform(window.location.href)
  const extractor = EXTRACTORS[platform]
  const messages = extractor()

  if (messages.length === 0) {
    showStatus('No conversation found. Open a chat first.', 'error')
    return
  }

  const conversationText = messages
    .map((m) => `${m.role === 'user' ? 'User' : 'AI'}: ${m.content}`)
    .join('\n\n')

  showStatus('⏳ Sending to LearnInk…', 'loading', false)

  const response = await chrome.runtime.sendMessage({
    type: 'GENERATE',
    conversationText,
    platform,
  }) as { projectId: string } | { error: string }

  if ('error' in response) {
    const existing = document.getElementById('learnink-status')
    if (existing) existing.remove()

    if (response.error.includes('sign in')) {
      showStatus('Please sign in via the LearnInk extension popup first.', 'error')
    } else {
      showStatus(`❌ ${response.error}`, 'error')
    }
    return
  }

  const existing = document.getElementById('learnink-status')
  if (existing) existing.remove()

  showStatus('✅ Notes generated! Opening…', 'success')
  setTimeout(() => {
    window.open(`${API_URL}/dashboard/notes/${response.projectId}`, '_blank')
  }, 1200)
}

// ─── Init ─────────────────────────────────────────────────────────────────────

function init() {
  if (document.getElementById('learnink-btn')) return
  const btn = createFloatingButton()
  btn.addEventListener('click', handleFloatingButtonClick)
  document.body.appendChild(btn)
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init)
} else {
  init()
}

let lastUrl = location.href
new MutationObserver(() => {
  if (location.href !== lastUrl) {
    lastUrl = location.href
    setTimeout(init, 1000)
  }
}).observe(document.body, { subtree: true, childList: true })
