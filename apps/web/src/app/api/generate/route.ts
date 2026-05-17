import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { generateStructuredNotes } from '@/lib/openai'

export async function POST(request: Request) {
  // 1. Authenticate — Bearer token (extension) takes priority over session cookie (web app)
  const authHeader = request.headers.get('authorization')
  let userId: string

  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7)
    const admin = createAdminClient()
    const { data: { user }, error } = await admin.auth.getUser(token)
    if (error || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    userId = user.id
  } else {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    userId = user.id
  }

  const supabase = await createClient()

  // 2. Parse and validate body
  let body: { conversationText?: string; platform?: string; title?: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  const { conversationText, platform = 'other', title } = body

  if (!conversationText || conversationText.trim().length < 50) {
    return NextResponse.json(
      { error: 'Conversation text must be at least 50 characters.' },
      { status: 400 }
    )
  }

  if (conversationText.length > 50000) {
    return NextResponse.json(
      { error: 'Conversation text is too long (max 50,000 characters).' },
      { status: 400 }
    )
  }

  // 3. Generate notes via OpenAI
  let generated: Awaited<ReturnType<typeof generateStructuredNotes>>
  try {
    generated = await generateStructuredNotes(conversationText, platform, title)
  } catch (err) {
    console.error('OpenAI error:', err)
    return NextResponse.json(
      { error: 'Failed to generate notes. Please try again.' },
      { status: 502 }
    )
  }

  const { data: notes, tokensUsed } = generated

  // 4. Save project to database
  const { data: project, error: dbError } = await supabase
    .from('projects')
    .insert({
      user_id: userId,
      title: notes.title,
      source_platform: platform,
      original_chat: conversationText,
      markdown_notes: notes.markdownNotes,
      revision_sheet: {
        title: notes.title,
        summary: notes.summary,
        keyPoints: notes.keyConcepts,
      },
      flashcards_json: notes.flashcards,
      quiz_json: notes.quiz,
    })
    .select('id')
    .single()

  if (dbError || !project) {
    console.error('DB error:', dbError)
    return NextResponse.json({ error: 'Failed to save notes.' }, { status: 500 })
  }

  // 5. Log usage for analytics (service-role bypasses RLS)
  const admin = createAdminClient()
  await admin.from('usage_logs').insert({
    user_id: userId,
    tokens_used: tokensUsed,
    notes_generated: 1,
  })

  return NextResponse.json({
    projectId: project.id,
    title: notes.title,
    summary: notes.summary,
    keyConcepts: notes.keyConcepts,
    markdownNotes: notes.markdownNotes,
    flashcards: notes.flashcards,
    quiz: notes.quiz,
  })
}
