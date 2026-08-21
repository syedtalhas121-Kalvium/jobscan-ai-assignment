import fetch from 'node-fetch'
import { buildPrompt } from '../utils/promptBuilder.js'

const MODEL = 'openai/gpt-4o-mini'
const TIMEOUT_MS = 15000

export function validateEnv() {
  if (!process.env.OPENROUTER_API_KEY) {
    throw new Error('OPENROUTER_API_KEY is required. Add it to .env locally and to Render Environment in production.')
  }
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is required. Add it to .env locally and to Render Environment in production.')
  }
}

export async function callAI(userInput, userId) {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS)

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.APP_URL || 'https://jobscan-ai.onrender.com',
        'X-Title': 'JobScan AI'
      },
      body: JSON.stringify({
        model: MODEL,
        messages: buildPrompt(userInput),
        max_tokens: 600,
        temperature: 0.2
      }),
      signal: controller.signal
    })

    const data = await response.json()
    clearTimeout(timeoutId)

    if (data.usage) {
      console.log('[AI_USAGE]', JSON.stringify({
        timestamp: new Date().toISOString(),
        userId,
        model: MODEL,
        promptTokens: data.usage.prompt_tokens,
        completionTokens: data.usage.completion_tokens,
        totalTokens: data.usage.total_tokens,
        endpoint: 'analyze_job_description'
      }))
    }

    if (!response.ok || !data.choices?.[0]?.message?.content) {
      throw new Error(`OpenRouter API error: ${response.status} ${data.error?.message || ''}`.trim())
    }

    try {
      return JSON.parse(data.choices[0].message.content)
    } catch {
      throw new Error('Failed to parse JSON response from LLM')
    }
  } catch (error) {
    clearTimeout(timeoutId)
    if (error.name === 'AbortError') {
      console.error('[AI_TIMEOUT_ERROR]', JSON.stringify({
        timestamp: new Date().toISOString(),
        userId,
        endpoint: 'analyze_job_description',
        timeoutMs: TIMEOUT_MS
      }))
    } else {
      console.error('[AI_SERVICE_ERROR]', JSON.stringify({
        timestamp: new Date().toISOString(),
        userId,
        endpoint: 'analyze_job_description',
        error: error.message
      }))
    }
    return { success: false, fallback: true, message: 'Analysis unavailable. Please try again shortly.' }
  }
}

export { MODEL }
