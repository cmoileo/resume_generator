import { createSignal, createEffect, onMount, For, Show } from 'solid-js'
import { createStore, produce, unwrap } from 'solid-js/store'
import { customElement } from 'solid-element'
import type { UserProfile } from '../types/index'

const DEFAULT_PROFILE: UserProfile = {
  identity: { firstName: '', lastName: '', email: '', phone: '', location: '' },
  summary: '',
  experience: [],
  education: [],
  skills: { hard: [], soft: [] },
  languages: [],
}

customElement('cv-onboarding', {}, (props, { element }) => {
  
  const [profile, setProfile] = createStore<UserProfile>(DEFAULT_PROFILE)
  const [currentStep, setCurrentStep] = createSignal(1)
  const totalSteps = 7

  
  const isEditMode = new URLSearchParams(window.location.search).get('mode') === 'edit'

  onMount(() => {
    chrome.storage.local.get('profile', (data) => {
      if (data.profile) {
        const p = data.profile as any;
        p.experience = Array.isArray(p.experience) ? p.experience : Object.values(p.experience || {});
        p.education = Array.isArray(p.education) ? p.education : Object.values(p.education || {});
        if (p.skills) {
          p.skills.hard = Array.isArray(p.skills.hard) ? p.skills.hard : Object.values(p.skills.hard || {});
          p.skills.soft = Array.isArray(p.skills.soft) ? p.skills.soft : Object.values(p.skills.soft || {});
        }
        for (let i = 0; i < p.experience.length; i++) {
            p.experience[i].bullets = Array.isArray(p.experience[i].bullets) ? p.experience[i].bullets : Object.values(p.experience[i].bullets || {});
        }
        setProfile(p as UserProfile)
      }
    })
  })

  const nextStep = () => setCurrentStep((s) => Math.min(s + 1, totalSteps))
  const prevStep = () => setCurrentStep((s) => Math.max(s - 1, 1))

  const handleSave = () => {
    chrome.storage.local.set({ profile: unwrap(profile) }, () => {
      element.dispatchEvent(new CustomEvent('cv-profile-saved', { bubbles: true, composed: true }))
      alert('Profil enregistré avec succès ! Vous pouvez fermer cet onglet.')
    })
  }

  

  const addExperience = () => {
    setProfile('experience', profile.experience.length, {
      company: '', role: '', startDate: '', endDate: '', bullets: ['']
    })
  }
  const updateExperience = (idx: number, field: keyof UserProfile['experience'][0], val: any) => {
    
    setProfile('experience', idx, field, val)
  }
  const addBullet = (idx: number) => {
    setProfile(produce((p) => { p.experience[idx].bullets.push('') }))
  }
  const updateBullet = (expIdx: number, bulletIdx: number, val: string) => {
    setProfile('experience', expIdx, 'bullets', bulletIdx, val)
  }

  const addEducation = () => {
    setProfile('education', profile.education.length, {
      institution: '', degree: '', field: '', year: ''
    })
  }

  return (
    <>
      <style>{`
        :host {
          display: block;
          font-family: system-ui, -apple-system, sans-serif;
          color: #111827;
        }
        .card {
          background: white;
          border-radius: 12px;
          padding: 32px;
          box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);
        }
        h1 { margin-top: 0; font-size: 24px; }
        .step-indicator { font-size: 14px; color: #6b7280; margin-bottom: 24px; }
        .field { display: flex; flex-direction: column; gap: 8px; margin-bottom: 16px; }
        label { font-size: 14px; font-weight: 600; color: #374151; }
        input, textarea {
          padding: 10px;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          font-family: inherit;
          font-size: 14px;
        }
        button {
          padding: 10px 16px;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          border: none;
        }
        .btn-primary { background: #2563eb; color: white; }
        .btn-primary:hover { background: #1d4ed8; }
        .btn-secondary { background: #f3f4f6; color: #374151; }
        .btn-secondary:hover { background: #e5e7eb; }
        .actions { display: flex; justify-content: space-between; margin-top: 32px; }
        .repeater-block {
          border: 1px solid #e5e7eb; padding: 16px; border-radius: 8px; margin-bottom: 16px;
        }
        .bullet-row { display: flex; gap: 8px; margin-bottom: 8px; }
        .bullet-row input { flex: 1; }
      `}</style>

      <div class="card">
        <h1>{isEditMode ? 'Modifier mon profil' : 'Créer mon profil'}</h1>
        <p class="step-indicator">Étape {currentStep()} sur {totalSteps}</p>

        {}
        <Show when={currentStep() === 1}>
          <div>
            <h2>Identité</h2>
            <div class="field">
              <label>Prénom</label>
              <input type="text" value={profile.identity.firstName} onInput={(e) => setProfile('identity', 'firstName', e.currentTarget.value)} />
            </div>
            <div class="field">
              <label>Nom</label>
              <input type="text" value={profile.identity.lastName} onInput={(e) => setProfile('identity', 'lastName', e.currentTarget.value)} />
            </div>
            <div class="field">
              <label>Email</label>
              <input type="email" value={profile.identity.email} onInput={(e) => setProfile('identity', 'email', e.currentTarget.value)} />
            </div>
            <div class="field">
              <label>Téléphone</label>
              <input type="text" value={profile.identity.phone} onInput={(e) => setProfile('identity', 'phone', e.currentTarget.value)} />
            </div>
            <div class="field">
              <label>Localisation</label>
              <input type="text" value={profile.identity.location} onInput={(e) => setProfile('identity', 'location', e.currentTarget.value)} />
            </div>
          </div>
        </Show>

        {}
        <Show when={currentStep() === 2}>
          <div>
            <h2>Résumé professionnel</h2>
            <div class="field">
              <label>Un court paragraphe de présentation (sera adapté pour chaque offre)</label>
              <textarea rows={6} value={profile.summary} onInput={(e) => setProfile('summary', e.currentTarget.value)} />
            </div>
          </div>
        </Show>

        {}
        <Show when={currentStep() === 3}>
          <div>
            <h2>Expériences</h2>
            <For each={profile.experience}>
              {(exp, idx) => (
                <div class="repeater-block">
                  <div class="field"><label>Entreprise</label><input type="text" value={exp.company} onInput={(e) => updateExperience(idx(), 'company', e.currentTarget.value)} /></div>
                  <div class="field"><label>Rôle</label><input type="text" value={exp.role} onInput={(e) => updateExperience(idx(), 'role', e.currentTarget.value)} /></div>
                  <div style="display:flex;gap:16px;">
                    <div class="field" style="flex:1;"><label>Début</label><input type="text" placeholder="MM/YYYY" value={exp.startDate} onInput={(e) => updateExperience(idx(), 'startDate', e.currentTarget.value)} /></div>
                    <div class="field" style="flex:1;"><label>Fin</label><input type="text" placeholder="MM/YYYY ou present" value={exp.endDate} onInput={(e) => updateExperience(idx(), 'endDate', e.currentTarget.value)} /></div>
                  </div>
                  <div class="field">
                    <label>Impacts (Bullet points)</label>
                    <For each={exp.bullets}>
                      {(b, bIdx) => (
                        <div class="bullet-row">
                          <input type="text" value={b} onInput={(e) => updateBullet(idx(), bIdx(), e.currentTarget.value)} />
                        </div>
                      )}
                    </For>
                    <button class="btn-secondary" style="align-self:flex-start;" onClick={() => addBullet(idx())}>+ Ajouter bullet point</button>
                  </div>
                </div>
              )}
            </For>
            <button class="btn-secondary" onClick={addExperience}>+ Ajouter une expérience</button>
          </div>
        </Show>

        {}
        <Show when={currentStep() === 4}>
          <div>
            <h2>Formation</h2>
            <For each={profile.education}>
              {(edu, idx) => (
                <div class="repeater-block">
                  <div class="field"><label>Institution</label><input type="text" value={edu.institution} onInput={(e) => setProfile('education', idx(), 'institution', e.currentTarget.value)} /></div>
                  <div class="field"><label>Diplôme</label><input type="text" value={edu.degree} onInput={(e) => setProfile('education', idx(), 'degree', e.currentTarget.value)} /></div>
                  <div class="field"><label>Domaine</label><input type="text" value={edu.field} onInput={(e) => setProfile('education', idx(), 'field', e.currentTarget.value)} /></div>
                  <div class="field"><label>Année</label><input type="text" value={edu.year} onInput={(e) => setProfile('education', idx(), 'year', e.currentTarget.value)} /></div>
                </div>
              )}
            </For>
            <button class="btn-secondary" onClick={addEducation}>+ Ajouter une formation</button>
          </div>
        </Show>

        {}
        <Show when={currentStep() === 5}>
          <div>
            <h2>Compétences</h2>
            <div class="field">
              <label>Hard skills (séparées par une virgule)</label>
              <input type="text" value={profile.skills.hard.join(', ')} onInput={(e) => setProfile('skills', 'hard', e.currentTarget.value.split(',').map(s=>s.trim()).filter(Boolean))} />
            </div>
            <div class="field">
              <label>Soft skills (séparées par une virgule)</label>
              <input type="text" value={profile.skills.soft.join(', ')} onInput={(e) => setProfile('skills', 'soft', e.currentTarget.value.split(',').map(s=>s.trim()).filter(Boolean))} />
            </div>
          </div>
        </Show>

        {}
        <Show when={currentStep() === 6}>
          <div>
            <h2>Langues</h2>
            <p style="color:#6b7280; font-size:13px;">(À implémenter si besoin)</p>
          </div>
        </Show>

        {}
        <Show when={currentStep() === 7}>
          <div>
            <h2>Récapitulatif</h2>
            <p><strong>Identité :</strong> {profile.identity.firstName} {profile.identity.lastName}</p>
            <p><strong>Expériences :</strong> {profile.experience.length}</p>
            <p><strong>Formations :</strong> {profile.education.length}</p>
          </div>
        </Show>

        {}
        <div class="actions">
          <button class="btn-secondary" onClick={prevStep} disabled={currentStep() === 1} style={{visibility: currentStep() === 1 ? 'hidden' : 'visible'}}>Retour</button>
          <Show when={currentStep() < totalSteps}>
            <button class="btn-primary" onClick={nextStep}>Suivant</button>
          </Show>
          <Show when={currentStep() === totalSteps}>
            <button class="btn-primary" onClick={handleSave}>Enregistrer</button>
          </Show>
        </div>
      </div>
    </>
  )
})
