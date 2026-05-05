type Provider = 'openrouter' | 'openai' | 'anthropic' | 'gemini'

const MODELS: Record<Provider, { value: string; label: string }[]> = {
  openrouter: [
    { value: 'openai/gpt-4o-mini', label: 'GPT-4o mini (payant, rapide)' },
    { value: 'openai/gpt-4o', label: 'GPT-4o (payant, puissant)' },
    { value: 'anthropic/claude-3.5-haiku', label: 'Claude 3.5 Haiku (payant)' },
    { value: 'anthropic/claude-3.5-sonnet', label: 'Claude 3.5 Sonnet (payant)' },
    { value: 'openai/gpt-oss-120b:free', label: 'OpenAI OSS 120B (gratuit)' },
    { value: 'openai/gpt-oss-20b:free', label: 'OpenAI OSS 20B (gratuit, rapide)' },
    { value: 'google/gemma-4-31b-it:free', label: 'Gemma 4 31B (gratuit)' },
    { value: 'nvidia/nemotron-3-super-120b-a12b:free', label: 'NVIDIA Nemotron Super 120B (gratuit)' },
    { value: 'minimax/minimax-m2.5:free', label: 'MiniMax M2.5 (gratuit)' },
    { value: 'z-ai/glm-4.5-air:free', label: 'GLM 4.5 Air (gratuit)' },
  ],
  openai: [
    { value: 'gpt-4o-mini', label: 'GPT-4o mini (rapide, économique)' },
    { value: 'gpt-4o', label: 'GPT-4o (puissant)' },
    { value: 'gpt-4-turbo', label: 'GPT-4 Turbo' },
  ],
  anthropic: [
    { value: 'claude-3-5-haiku-20241022', label: 'Claude 3.5 Haiku (rapide, économique)' },
    { value: 'claude-3-5-sonnet-20241022', label: 'Claude 3.5 Sonnet (puissant)' },
    { value: 'claude-3-opus-20240229', label: 'Claude 3 Opus (très puissant)' },
  ],
  gemini: [
    { value: 'gemini-1.5-flash', label: 'Gemini 1.5 Flash (rapide, économique)' },
    { value: 'gemini-1.5-pro', label: 'Gemini 1.5 Pro (puissant)' },
    { value: 'gemini-2.0-flash', label: 'Gemini 2.0 Flash' },
  ],
}

const KEY_LINKS: Record<Provider, string> = {
  openrouter: 'https://openrouter.ai/keys',
  openai: 'https://platform.openai.com/api-keys',
  anthropic: 'https://console.anthropic.com/settings/keys',
  gemini: 'https://aistudio.google.com/app/apikey',
}

const providerSelect = document.getElementById('provider') as HTMLSelectElement
const modelSelect = document.getElementById('model') as HTMLSelectElement
const apiKeyInput = document.getElementById('api-key') as HTMLInputElement
const saveBtn = document.getElementById('save-btn') as HTMLButtonElement
const statusEl = document.getElementById('status') as HTMLSpanElement
const keyLink = document.getElementById('key-link') as HTMLAnchorElement

function populateModels(provider: Provider, selectedModel?: string): void {
  modelSelect.innerHTML = ''
  for (const m of MODELS[provider]) {
    const opt = document.createElement('option')
    opt.value = m.value
    opt.textContent = m.label
    if (selectedModel && m.value === selectedModel) opt.selected = true
    modelSelect.appendChild(opt)
  }
}

function updateKeyLink(provider: Provider): void {
  keyLink.href = KEY_LINKS[provider]
  keyLink.textContent = KEY_LINKS[provider].replace('https://', '').split('/')[0]
}

providerSelect.addEventListener('change', () => {
  const p = providerSelect.value as Provider
  populateModels(p)
  updateKeyLink(p)
})

// Load saved settings
chrome.storage.sync.get(['provider', 'apiKey', 'model'], (data) => {
  const provider = (data.provider as Provider) || 'openrouter'
  providerSelect.value = provider
  populateModels(provider, data.model as string | undefined)
  updateKeyLink(provider)
  if (data.apiKey) {
    apiKeyInput.value = data.apiKey as string
  }
})

saveBtn.addEventListener('click', () => {
  const provider = providerSelect.value as Provider
  const apiKey = apiKeyInput.value.trim()
  const model = modelSelect.value

  if (!apiKey) {
    statusEl.textContent = 'Veuillez entrer une clé API.'
    statusEl.className = 'status-err'
    return
  }

  chrome.storage.sync.set({ provider, apiKey, model }, () => {
    if (chrome.runtime.lastError) {
      statusEl.textContent = `Erreur : ${chrome.runtime.lastError.message}`
      statusEl.className = 'status-err'
    } else {
      statusEl.textContent = 'Paramètres sauvegardés !'
      statusEl.className = 'status-ok'
      setTimeout(() => { statusEl.textContent = '' }, 3000)
    }
  })
})
