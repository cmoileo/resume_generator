import * as webllm from '@mlc-ai/web-llm'
import type { UserProfile, PageContext, AdaptedCV, ExtensionMessage } from '../types/index'

let engine: webllm.MLCEngine | null = null
let engineReady = false

let initPromise: Promise<void> | null = null

const SYSTEM_PROMPT = `
You are a CV adaptation assistant. Return ONLY valid JSON. No markdown, no explanation, no code fences.
Never invent skills or experiences not present in the original profile.
Keep the same number of bullet points per experience (±1 maximum).
Reorder hard skills to put the most relevant ones first for this specific job.
Rephrase soft skills using vocabulary matching the company's culture and values.
Rewrite bullet points to highlight impact using keywords from the job description.
Keep bullet points concise: max 15 words each.
The summary must be 2-3 sentences, tailored to the company and role.
Extract 5 to 10 ATS keywords from the page context (skills, tools, methodologies mentioned).
Output language must match the page context language (French page → French output, English page → English output).
`.trim()

async function ensureEngine(): Promise<void> {
  if (engineReady) return
  if (initPromise) return initPromise

  initPromise = (async () => {
    engine = await webllm.CreateMLCEngine('Phi-3.5-mini-instruct-q4f16_1-MLC', {
      initProgressCallback: (report) => {
        broadcastMessage({
          type: 'MODEL_PROGRESS',
          payload: {
            progress: Math.round(report.progress * 100),
            text: report.text,
          },
        })
      },
    })
    engineReady = true
    initPromise = null
  })()

  return initPromise
}

async function adaptCV(profile: UserProfile, pageContext: PageContext): Promise<AdaptedCV> {
  if (!engine) throw new Error('Moteur non initialisé')

  const experienceArray = Array.isArray(profile.experience) 
    ? profile.experience 
    : Object.values(profile.experience || {});

  const profileSlim = {
    summary: profile.summary,
    skills: profile.skills,
    experience: experienceArray.map((e: any) => ({
      company: e.company,
      role: e.role,
      bullets: Array.isArray(e.bullets) ? e.bullets : Object.values(e.bullets || {}),
    })),
    projects: profile.projects ?? [],
  }

  const userPrompt = `
Here is the user profile:
${JSON.stringify(profileSlim, null, 2)}

Here is the page context:
URL: ${pageContext.url}
Title: ${pageContext.title}
Description: ${pageContext.metaDescription}
Key headings: ${pageContext.headings.join(' | ')}
Content: ${pageContext.mainText}

Return a JSON object with EXACTLY this structure and no other text:
{
  "summary": "string",
  "skills": { "hard": ["string"], "soft": ["string"] },
  "experience": [{ "company": "string", "role": "string", "bullets": ["string"] }],
  "keywords": ["string"]
}
`.trim()

  const messages: webllm.ChatCompletionMessageParam[] = [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: userPrompt },
  ]

  
  const response = await engine.chat.completions.create({
    messages,
    temperature: 0.3, 
    max_tokens: 1024,
  })

  const raw = response.choices[0].message.content ?? ''

  try {
    return parseAdaptedCV(raw)
  } catch {
    
    broadcastMessage({
      type: 'MODEL_PROGRESS',
      payload: { progress: 95, text: 'Correction du format JSON…' },
    })

    const retry = await engine.chat.completions.create({
      messages: [
        ...messages,
        { role: 'assistant', content: raw },
        {
          role: 'user',
          content:
            'Your response was not valid JSON. Return ONLY the JSON object, no markdown, no code fences, no explanation.',
        },
      ],
      temperature: 0.1, 
      max_tokens: 1024,
    })

    const retryRaw = retry.choices[0].message.content ?? '{}'
    
    return parseAdaptedCV(retryRaw)
  }
}

function parseAdaptedCV(raw: string): AdaptedCV {
  const startIdx = raw.indexOf('{')
  const endIdx = raw.lastIndexOf('}')
  
  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    throw new Error('No JSON object found in response')
  }
  
  const cleaned = raw.substring(startIdx, endIdx + 1)
  const parsed = JSON.parse(cleaned) as AdaptedCV

  if (typeof parsed.summary !== 'string') throw new Error('summary manquant')
  if (!Array.isArray(parsed.keywords)) throw new Error('keywords manquant')

  return parsed
}

function withTimeout<T>(promise: Promise<T>, ms: number, message: string): Promise<T> {
  const timeout = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error(message)), ms)
  )
  return Promise.race([promise, timeout])
}

function broadcastMessage(msg: ExtensionMessage): void {
  chrome.runtime.sendMessage(msg).catch(() => {
    
  })
}

chrome.runtime.onMessage.addListener(
  (msg: ExtensionMessage, _sender, _sendResponse) => {
    if (msg.type !== 'ADAPT_CV') return false

    const { profile, pageContext } = msg.payload

    
    
    ensureEngine()
      .then(() =>
        withTimeout(
          adaptCV(profile, pageContext),
          120_000,
          'Génération expirée après 120 secondes. Veuillez réessayer.'
        )
      )
      .then((result) => {
        broadcastMessage({ type: 'CV_RESULT', payload: result })
      })
      .catch((err: Error) => {
        broadcastMessage({ type: 'CV_ERROR', payload: err.message ?? String(err) })
      })

    return false
  }
)
