import type {
  UserProfile,
  PageContext,
  AdaptedCV,
  ExtensionMessage,
} from "../types/index";

interface AISettings {
  provider: "openai" | "anthropic" | "gemini" | "openrouter";
  apiKey: string;
  model: string;
}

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
`.trim();

function getSettings(): Promise<AISettings> {
  return new Promise((resolve, reject) => {
    chrome.storage.sync.get(["provider", "apiKey", "model"], (data) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      if (!data.apiKey) {
        reject(
          new Error(
            "Clé API non configurée. Ouvrez les options de l'extension pour la renseigner.",
          ),
        );
        return;
      }
      resolve({
        provider: (data.provider as AISettings["provider"]) || "openrouter",
        apiKey: data.apiKey as string,
        model: (data.model as string) || "openai/gpt-4o-mini",
      });
    });
  });
}

async function callOpenAI(
  settings: AISettings,
  userPrompt: string,
): Promise<string> {
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${settings.apiKey}`,
    },
    body: JSON.stringify({
      model: settings.model,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.3,
      max_tokens: 1500,
    }),
  });
  if (!response.ok) {
    const err = await response
      .json()
      .catch(() => ({ error: { message: response.statusText } }));
    throw new Error(
      `OpenAI (${response.status}): ${(err as any).error?.message ?? response.statusText}`,
    );
  }
  const data = await response.json();
  return data.choices[0].message.content ?? "";
}

async function callAnthropic(
  settings: AISettings,
  userPrompt: string,
): Promise<string> {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": settings.apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: settings.model,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: userPrompt }],
      max_tokens: 1500,
    }),
  });
  if (!response.ok) {
    const err = await response
      .json()
      .catch(() => ({ error: { message: response.statusText } }));
    throw new Error(
      `Anthropic (${response.status}): ${(err as any).error?.message ?? response.statusText}`,
    );
  }
  const data = await response.json();
  return data.content[0].text ?? "";
}

async function callGemini(
  settings: AISettings,
  userPrompt: string,
): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${settings.model}:generateContent?key=${encodeURIComponent(settings.apiKey)}`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      generationConfig: { temperature: 0.3, maxOutputTokens: 1500 },
    }),
  });
  if (!response.ok) {
    const err = await response
      .json()
      .catch(() => ({ error: { message: response.statusText } }));
    throw new Error(
      `Gemini (${response.status}): ${(err as any).error?.message ?? response.statusText}`,
    );
  }
  const data = await response.json();
  return data.candidates[0].content.parts[0].text ?? "";
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeoutMs: number,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (e: any) {
    if (e?.name === "AbortError")
      throw new Error(
        `Délai dépassé (${timeoutMs / 1000}s) — le modèle ne répond pas. Essayez un autre modèle.`,
      );
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

async function callOpenRouter(
  settings: AISettings,
  userPrompt: string,
): Promise<string> {
  const MAX_RETRIES = 2;
  const RETRY_DELAYS = [5000, 12000];
  const FETCH_TIMEOUT = 45_000;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    broadcastMessage({
      type: "MODEL_PROGRESS",
      payload: {
        progress: 35 + attempt * 20,
        text:
          attempt === 0
            ? `Appel ${settings.model}…`
            : `Tentative ${attempt + 1}/${MAX_RETRIES + 1}…`,
      },
    });

    const response = await fetchWithTimeout(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${settings.apiKey}`,
          "HTTP-Referer": "https://github.com/cv-generator-ai",
          "X-Title": "CV Generator AI",
        },
        body: JSON.stringify({
          model: settings.model,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: userPrompt },
          ],
          temperature: 0.3,
          max_tokens: 1500,
        }),
      },
      FETCH_TIMEOUT,
    );

    if (response.status === 429 && attempt < MAX_RETRIES) {
      const delay = RETRY_DELAYS[attempt];
      broadcastMessage({
        type: "MODEL_PROGRESS",
        payload: {
          progress: 50 + attempt * 15,
          text: `Modèle surchargé, nouvelle tentative dans ${delay / 1000}s…`,
        },
      });
      await new Promise((r) => setTimeout(r, delay));
      continue;
    }

    if (!response.ok) {
      const err = await response
        .json()
        .catch(() => ({ error: { message: response.statusText } }));
      const msg = (err as any).error?.message ?? response.statusText;
      if (response.status === 429) {
        throw new Error(
          `Modèle "${settings.model}" saturé. Changez de modèle dans les options (⚙️).`,
        );
      }
      throw new Error(`OpenRouter (${response.status}): ${msg}`);
    }

    const data = await response.json();
    return data.choices[0].message.content ?? "";
  }

  throw new Error(
    `Modèle "${settings.model}" indisponible. Changez de modèle dans les options (⚙️).`,
  );
}

async function callAI(
  settings: AISettings,
  userPrompt: string,
): Promise<string> {
  switch (settings.provider) {
    case "openai":
      return callOpenAI(settings, userPrompt);
    case "anthropic":
      return callAnthropic(settings, userPrompt);
    case "gemini":
      return callGemini(settings, userPrompt);
    case "openrouter":
      return callOpenRouter(settings, userPrompt);
    default:
      throw new Error(`Fournisseur inconnu : ${settings.provider}`);
  }
}

async function adaptCV(
  profile: UserProfile,
  pageContext: PageContext,
): Promise<AdaptedCV> {
  const settings = await getSettings();

  const experienceArray = Array.isArray(profile.experience)
    ? profile.experience
    : Object.values(profile.experience || {});

  const profileSlim = {
    summary: profile.summary,
    skills: profile.skills,
    experience: experienceArray.map((e: any) => ({
      company: e.company,
      role: e.role,
      bullets: Array.isArray(e.bullets)
        ? e.bullets
        : Object.values(e.bullets || {}),
    })),
    projects: profile.projects ?? [],
  };

  const userPrompt = `
Here is the user profile:
${JSON.stringify(profileSlim, null, 2)}

Here is the page context:
URL: ${pageContext.url}
Title: ${pageContext.title}
Description: ${pageContext.metaDescription}
Key headings: ${pageContext.headings.join(" | ")}
Content: ${pageContext.mainText}

Return a JSON object with EXACTLY this structure and no other text:
{
  "summary": "string",
  "skills": { "hard": ["string"], "soft": ["string"] },
  "experience": [{ "company": "string", "role": "string", "bullets": ["string"] }],
  "keywords": ["string"]
}
`.trim();

  broadcastMessage({
    type: "MODEL_PROGRESS",
    payload: { progress: 10, text: `Préparation de la requête…` },
  });

  const raw = await callAI(settings, userPrompt);

  broadcastMessage({
    type: "MODEL_PROGRESS",
    payload: { progress: 90, text: "Analyse de la réponse…" },
  });

  return parseAdaptedCV(raw);
}

function parseAdaptedCV(raw: string): AdaptedCV {
  const startIdx = raw.indexOf("{");
  const endIdx = raw.lastIndexOf("}");

  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    throw new Error("No JSON object found in response");
  }

  const cleaned = raw.substring(startIdx, endIdx + 1);
  const parsed = JSON.parse(cleaned) as AdaptedCV;

  if (typeof parsed.summary !== "string") throw new Error("summary manquant");
  if (!Array.isArray(parsed.keywords)) throw new Error("keywords manquant");

  return parsed;
}

function withTimeout<T>(
  promise: Promise<T>,
  ms: number,
  message: string,
): Promise<T> {
  const timeout = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error(message)), ms),
  );
  return Promise.race([promise, timeout]);
}

function broadcastMessage(msg: ExtensionMessage): void {
  chrome.runtime.sendMessage(msg).catch(() => {});
}

chrome.runtime.onMessage.addListener(
  (msg: ExtensionMessage, _sender, _sendResponse) => {
    if (msg.type !== "ADAPT_CV") return false;

    const { profile, pageContext } = msg.payload;

    withTimeout(
      adaptCV(profile, pageContext),
      120_000,
      "Délai global dépassé (120s). Le modèle ne répond pas, essayez un autre modèle dans les options (⚙️).",
    )
      .then((result) => {
        broadcastMessage({ type: "CV_RESULT", payload: result });
      })
      .catch((err: Error) => {
        broadcastMessage({
          type: "CV_ERROR",
          payload: err.message ?? String(err),
        });
      });

    return false;
  },
);
