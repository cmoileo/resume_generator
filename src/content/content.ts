import type { PageContext } from '../types/index'

export function extractPageContext(): PageContext {
  
  const metaDesc =
    document.querySelector('meta[name="description"]')?.getAttribute('content') ??
    document.querySelector('meta[property="og:description"]')?.getAttribute('content') ??
    ''

  
  
  const headings = Array.from(document.querySelectorAll('h1, h2'))
    .map((el) => el.textContent?.trim() ?? '')
    .filter(Boolean)
    .slice(0, 10)

  // Spécifiquement pour les annonces Indeed
  const indeedPane = document.getElementById('jobsearch-ViewjobPaneWrapper')
  
  const mainEl = indeedPane ?? document.querySelector('main') ?? document.querySelector('article')
  const rawText = (mainEl as HTMLElement | null)?.innerText ?? document.body.innerText

  
  
  const mainText = rawText.replace(/\s+/g, ' ').trim().slice(0, 2000)

  return {
    url: location.href,
    title: document.title,
    metaDescription: metaDesc,
    headings,
    mainText,
  }
}
