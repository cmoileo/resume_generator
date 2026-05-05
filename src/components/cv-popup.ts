import { createSignal, createEffect, Show, onMount } from 'solid-js'
import { customElement } from 'solid-element'
import type { UserProfile, ModelStatus, AdaptedCV, PageContext, CVStyle, ExtensionMessage } from '../types/index'

import './cv-progress-bar'
import './cv-style-picker'
import './cv-diff-viewer'
import './cv-profile-summary'

import { buildPdf } from '../lib/pdf-builder'

customElement('cv-popup', {}, () => {
  const [activeTab, setActiveTab] = createSignal<'generate' | 'profile' | 'about'>('generate')
  const [profile, setProfile] = createSignal<UserProfile | null>(null)
  
  const [modelStatus, setModelStatus] = createSignal<ModelStatus>({ state: 'idle' })
  const [adaptedCV, setAdaptedCV] = createSignal<AdaptedCV | null>(null)
  const [selectedStyle, setSelectedStyle] = createSignal<CVStyle>('classic')
  const [pageContext, setPageContext] = createSignal<PageContext | null>(null)

  const [hasWebGPU, setHasWebGPU] = createSignal(true)

  onMount(async () => {
    
    if (!navigator.gpu) {
      setHasWebGPU(false)
    }

    
    chrome.storage.local.get('profile', (data) => {
      if (!data.profile) {
        chrome.tabs.create({ url: chrome.runtime.getURL('src/onboarding/onboarding.html') })
      } else {
        setProfile(data.profile as UserProfile)
      }
    })

    
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
    if (tab && tab.id) {
      const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          
          
          const metaDesc = document.querySelector('meta[name="description"]')?.getAttribute('content') ?? ''
          const headings = Array.from(document.querySelectorAll('h1, h2')).map(el => el.textContent?.trim() ?? '').filter(Boolean).slice(0, 10)
          const mainEl = document.querySelector('main') ?? document.querySelector('article')
          const rawText = (mainEl as HTMLElement | null)?.innerText ?? document.body.innerText
          return {
            url: location.href,
            title: document.title,
            metaDescription: metaDesc,
            headings,
            mainText: rawText.replace(/\\s+/g, ' ').trim().slice(0, 2000)
          }
        }
      })
      if (results && results[0] && results[0].result) {
        setPageContext(results[0].result as PageContext)
      }
    }
  })

  
  createEffect(() => {
    const listener = (msg: ExtensionMessage) => {
      if (msg.type === 'MODEL_PROGRESS') {
        setModelStatus({ state: 'loading', progress: msg.payload.progress, text: msg.payload.text })
      } else if (msg.type === 'CV_RESULT') {
        setAdaptedCV(msg.payload)
        setModelStatus({ state: 'ready' })
      } else if (msg.type === 'CV_ERROR') {
        setModelStatus({ state: 'error', message: msg.payload })
      }
    }
    chrome.runtime.onMessage.addListener(listener as any)
    return () => chrome.runtime.onMessage.removeListener(listener as any)
  })

  const adaptCVAction = () => {
    const p = profile()
    const ctx = pageContext()
    if (!p || !ctx) return

    setModelStatus({ state: 'generating' })
    chrome.runtime.sendMessage({
      type: 'ADAPT_CV',
      payload: { profile: p, pageContext: ctx, style: selectedStyle() }
    })
  }

  const downloadPdf = async () => {
    const p = profile()
    const a = adaptedCV()
    if (!p || !a) return
    const pdfGenerator = buildPdf(p, a, selectedStyle())
    
    pdfGenerator.getBlob((blob: Blob) => {
      const url = URL.createObjectURL(blob)
      chrome.downloads.download({
        url,
        filename: `CV_${p.identity.firstName}_${p.identity.lastName}.pdf`
      })
    })
  }

  return (
    <>
      <style>{`
        :host {
          display: flex;
          flex-direction: column;
          height: 100vh;
          max-height: 600px;
          background: #f9fafb;
          font-family: system-ui, -apple-system, sans-serif;
          color: #111827;
        }
        nav {
          display: flex;
          background: white;
          border-bottom: 1px solid #e5e7eb;
        }
        button.tab {
          flex: 1;
          padding: 12px;
          background: none;
          border: none;
          border-bottom: 2px solid transparent;
          font-size: 13px;
          font-weight: 600;
          color: #6b7280;
          cursor: pointer;
        }
        button.tab.active {
          color: #2563eb;
          border-bottom-color: #2563eb;
        }
        .content {
          flex: 1;
          overflow-y: auto;
          padding: 16px;
        }
        .btn-main {
          display: block;
          width: 100%;
          padding: 10px;
          background: #2563eb;
          color: white;
          border: none;
          border-radius: 6px;
          font-weight: 600;
          cursor: pointer;
          margin-top: 16px;
        }
        .btn-main:disabled {
          background: #9ca3af;
          cursor: not-allowed;
        }
        .error-box {
          background: #fee2e2;
          color: #b91c1c;
          padding: 12px;
          border-radius: 6px;
          font-size: 13px;
          margin-bottom: 16px;
        }
        .section-title { font-size: 12px; font-weight: 700; text-transform: uppercase; color: #6b7280; margin-bottom: 8px;}
      `}</style>
      
      <nav>
        <button class="tab" classList={{active: activeTab() === 'generate'}} onClick={() => setActiveTab('generate')}>Générer</button>
        <button class="tab" classList={{active: activeTab() === 'profile'}} onClick={() => setActiveTab('profile')}>Mon profil</button>
        <button class="tab" classList={{active: activeTab() === 'about'}} onClick={() => setActiveTab('about')}>À propos</button>
      </nav>

      <div class="content">
        
        {}
        <Show when={activeTab() === 'generate'}>
          <Show when={!hasWebGPU()}>
            <div class="error-box">
              ⚠️ WebGPU non détecté. Assurez-vous d'utiliser Chrome 113+ et activez <code>chrome://flags/#enable-unsafe-webgpu</code> si nécessaire.
            </div>
          </Show>

          <div style="margin-bottom: 24px;">
            <cv-style-picker 
              style={selectedStyle()} 
              on:cv-style-change={(e: any) => setSelectedStyle(e.detail.style)} 
            />
          </div>

          <Show when={modelStatus().state === 'loading'}>
            
            <cv-progress-bar progress={(modelStatus() as any).progress} label={(modelStatus() as any).text} />
          </Show>

          <Show when={modelStatus().state === 'error'}>
            <div class="error-box">{(modelStatus() as any).message}</div>
          </Show>

          <Show when={!adaptedCV() && modelStatus().state !== 'generating' && modelStatus().state !== 'loading'}>
            <button class="btn-main" onClick={adaptCVAction} disabled={!pageContext() || !profile()}>Adapter mon CV</button>
          </Show>

          <Show when={modelStatus().state === 'generating'}>
            <p style="text-align:center;font-size:13px;color:#6b7280;">Le LLM réfléchit... Cela peut prendre quelques dizaines de secondes.</p>
          </Show>

          <Show when={adaptedCV()}>
            <div style="font-size: 13px; margin-bottom: 8px;">
              <strong>Mots clés ATS extraits : </strong>
              {adaptedCV()!.keywords.join(', ')}
            </div>

            <p class="section-title">Résumé adapté</p>
            <cv-diff-viewer original={profile()?.summary} adapted={adaptedCV()?.summary} />

            <button class="btn-main" onClick={downloadPdf}>Télécharger (.pdf)</button>
          </Show>
        </Show>

        {}
        <Show when={activeTab() === 'profile'}>
          <cv-profile-summary />
          <button class="btn-main" style="background: white; color: #2563eb; border: 1px solid #2563eb;" onClick={() => chrome.tabs.create({ url: chrome.runtime.getURL('src/onboarding/onboarding.html?mode=edit') })}>
            Modifier le profil
          </button>
        </Show>

        {}
        <Show when={activeTab() === 'about'}>
          <h2 style="font-size:16px;">CV Generator WASM</h2>
          <p style="font-size:13px;color:#4b5563;">
            Version 1.0.0<br/>
            Cette extension utilise WebGPU et WebLLM pour faire tourner le modèle <strong>Phi-3.5-mini-instruct</strong> entièrement hors ligne dans votre navigateur.
          </p>
        </Show>
      </div>
    </>
  )
})
