import { createSignal, createEffect, For, Show } from 'solid-js'
import { customElement } from 'solid-element'
import type { UserProfile } from '../types/index'

customElement('cv-profile-summary', {}, () => {
  const [profile, setProfile] = createSignal<UserProfile | null>(null)

  
  
  createEffect(() => {
    chrome.storage.local.get('profile', (data) => {
      if (data.profile) setProfile(data.profile as UserProfile)
    })
  })

  return (
    <>
      <style>{`
        :host {
          display: block;
          font-family: system-ui, -apple-system, sans-serif;
          color: #111827;
        }
        .empty {
          text-align: center;
          color: #9ca3af;
          padding: 24px;
          font-size: 14px;
        }
        .name {
          font-size: 20px;
          font-weight: 700;
          margin: 0 0 4px 0;
        }
        .contact {
          font-size: 13px;
          color: #6b7280;
          margin: 0 0 16px 0;
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .contact a {
          color: #2563eb;
          text-decoration: none;
        }
        .section {
          margin-bottom: 16px;
        }
        .section-title {
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: #2563eb;
          margin: 0 0 8px 0;
          padding-bottom: 4px;
          border-bottom: 1px solid #dbeafe;
        }
        .summary-text {
          font-size: 13px;
          line-height: 1.6;
          color: #374151;
          margin: 0;
        }
        .exp-item, .edu-item {
          margin-bottom: 10px;
        }
        .exp-title {
          font-size: 13px;
          font-weight: 600;
          margin: 0 0 2px 0;
        }
        .exp-dates {
          font-size: 11px;
          color: #9ca3af;
          margin: 0 0 4px 0;
        }
        .exp-bullets {
          margin: 0;
          padding-left: 16px;
        }
        .exp-bullets li {
          font-size: 12px;
          color: #6b7280;
          margin-bottom: 2px;
        }
        .skills-list {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin: 0;
          padding: 0;
          list-style: none;
        }
        .skill-tag {
          background: #f3f4f6;
          color: #374151;
          font-size: 11px;
          padding: 2px 8px;
          border-radius: 9999px;
          border: 1px solid #e5e7eb;
        }
        .lang-list {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .lang-item {
          font-size: 12px;
          color: #6b7280;
        }
        .lang-item strong {
          color: #374151;
        }
      `}</style>

      <Show when={!profile()}>
        <p class="empty">Aucun profil enregistré.</p>
      </Show>

      <Show when={profile()}>
        {(p) => (
          <>
            {}
            <h2 class="name">
              {p().identity.firstName} {p().identity.lastName}
            </h2>
            <div class="contact">
              <span>{p().identity.email}</span>
              <span>{p().identity.phone}</span>
              <span>{p().identity.location}</span>
              <Show when={p().identity.linkedin}>
                <a href={p().identity.linkedin} target="_blank" rel="noopener">
                  LinkedIn
                </a>
              </Show>
              <Show when={p().identity.github}>
                <a href={p().identity.github} target="_blank" rel="noopener">
                  GitHub
                </a>
              </Show>
            </div>

            {}
            <Show when={p().summary}>
              <div class="section">
                <p class="section-title">Résumé</p>
                <p class="summary-text">{p().summary}</p>
              </div>
            </Show>

            {}
            <Show when={(Array.isArray(p().experience) ? p().experience.length : Object.keys(p().experience || {}).length) > 0}>
              <div class="section">
                <p class="section-title">Expériences</p>
                <For each={Array.isArray(p().experience) ? p().experience : Object.values(p().experience || {})}>
                  {(exp: any) => (
                    <div class="exp-item">
                      <p class="exp-title">
                        {exp.role} — {exp.company}
                      </p>
                      <p class="exp-dates">
                        {exp.startDate} → {exp.endDate}
                      </p>
                      <ul class="exp-bullets">
                        <For each={Array.isArray(exp.bullets) ? exp.bullets : Object.values(exp.bullets || {})}>{(b: string) => <li>{b}</li>}</For>
                      </ul>
                    </div>
                  )}
                </For>
              </div>
            </Show>

            {}
            <Show when={p().skills.hard.length > 0 || p().skills.soft.length > 0}>
              <div class="section">
                <p class="section-title">Compétences</p>
                <ul class="skills-list">
                  <For each={[...p().skills.hard, ...p().skills.soft]}>
                    {(skill) => <li class="skill-tag">{skill}</li>}
                  </For>
                </ul>
              </div>
            </Show>

            {}
            <Show when={(Array.isArray(p().education) ? p().education.length : Object.keys(p().education || {}).length) > 0}>
              <div class="section">
                <p class="section-title">Formation</p>
                <For each={Array.isArray(p().education) ? p().education : Object.values(p().education || {})}>
                  {(edu: any) => (
                    <div class="edu-item">
                      <p class="exp-title">
                        {edu.degree} {edu.field} — {edu.institution}
                      </p>
                      <p class="exp-dates">{edu.year}</p>
                    </div>
                  )}
                </For>
              </div>
            </Show>

            {}
            <Show when={(Array.isArray(p().languages) ? p().languages.length : Object.keys(p().languages || {}).length) > 0}>
              <div class="section">
                <p class="section-title">Langues</p>
                <div class="lang-list">
                  <For each={Array.isArray(p().languages) ? p().languages : Object.values(p().languages || {})}>
                    {(lang: any) => (
                      <span class="lang-item">
                        <strong>{lang.name}</strong> — {lang.level}
                      </span>
                    )}
                  </For>
                </div>
              </div>
            </Show>
          </>
        )}
      </Show>
    </>
  )
})
