'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { PLATFORM_LABELS } from '@learnink/shared'
import type { Platform } from '@learnink/shared'

const platforms = Object.entries(PLATFORM_LABELS) as [Platform, string][]

export function GenerateForm() {
  const router = useRouter()
  const [text, setText] = useState('')
  const [platform, setPlatform] = useState<Platform>('chatgpt')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (text.trim().length < 50) {
      setError('Please paste at least 50 characters of conversation text.')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversationText: text, platform }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error ?? 'Something went wrong. Please try again.')
        return
      }

      router.push(`/dashboard/notes/${data.projectId}`)
    } catch {
      setError('Network error. Please check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="platform">Source Platform</Label>
        <select
          id="platform"
          value={platform}
          onChange={(e) => setPlatform(e.target.value as Platform)}
          className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-white ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {platforms.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="conversation">Conversation Text</Label>
        <Textarea
          id="conversation"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste the conversation text here (copy from ChatGPT, Claude, Gemini, etc.)..."
          className="min-h-[180px] font-mono text-xs"
          disabled={loading}
        />
        <p className="text-xs text-slate-600">{text.length} characters</p>
      </div>

      {error && (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-400">
          {error}
        </p>
      )}

      <Button
        type="submit"
        variant="gradient"
        size="lg"
        className="w-full"
        disabled={loading || text.trim().length < 50}
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Generating notes…
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            Generate Study Notes
          </>
        )}
      </Button>
    </form>
  )
}
