import OpenAI from 'openai'

function getOpenAI() {
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY! })
}

export interface GeneratedNotes {
  title: string
  summary: string
  keyConcepts: string[]
  markdownNotes: string
  flashcards: Array<{
    id: string
    front: string
    back: string
    topic?: string
  }>
  quiz: Array<{
    id: string
    question: string
    options: string[]
    correct: number
    explanation: string
  }>
}

export async function generateStructuredNotes(
  conversationText: string,
  platform: string,
  title?: string
): Promise<{ data: GeneratedNotes; tokensUsed: number }> {
  const response = await getOpenAI().chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content:
          'You are an expert study notes creator. Convert AI conversations into structured, comprehensive study notes. Respond only with valid JSON matching the exact schema provided.',
      },
      {
        role: 'user',
        content: `Convert this ${platform} conversation into structured study notes.

${title ? `Suggested title: "${title}"\n` : ''}Conversation:
${conversationText}

Return JSON with this exact structure:
{
  "title": "concise descriptive title (max 60 chars)",
  "summary": "2–3 sentence overview of what was covered",
  "keyConcepts": ["concept 1", "concept 2", "..."],
  "markdownNotes": "# Title\\n\\nFull detailed notes in Markdown with headers, bullet points, **bold key terms**, and code blocks where relevant",
  "flashcards": [
    { "id": "1", "front": "term or question", "back": "definition or answer", "topic": "topic name" }
  ],
  "quiz": [
    {
      "id": "1",
      "question": "question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correct": 0,
      "explanation": "why this answer is correct"
    }
  ]
}

Requirements:
- Generate 6–10 flashcards covering key terms and concepts
- Generate 5 multiple-choice quiz questions with 4 options each
- markdownNotes must be detailed (500–1000 words) with proper Markdown formatting
- keyConcepts should list 5–10 short phrases`,
      },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.3,
    max_tokens: 4096,
  })

  const content = response.choices[0].message.content
  if (!content) throw new Error('Empty response from OpenAI')

  return {
    data: JSON.parse(content) as GeneratedNotes,
    tokensUsed: response.usage?.total_tokens ?? 0,
  }
}
