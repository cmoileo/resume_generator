import { createMemo } from 'solid-js'
import { customElement } from 'solid-element'
import DiffMatchPatch from 'diff-match-patch'

interface Props {
  original: string
  adapted: string
}

const DIFF_DELETE = -1
const DIFF_INSERT = 1
const DIFF_EQUAL = 0

function diffWords(text1: string, text2: string): [number, string][] {
  const dmp = new DiffMatchPatch()

  
  
  const t1 = text1.split(' ').join('\n')
  const t2 = text2.split(' ').join('\n')

  
  
  const { chars1, chars2, lineArray } = dmp.diff_linesToChars_(t1, t2)

  
  const diffs = dmp.diff_main(chars1, chars2, false)

  
  dmp.diff_charsToLines_(diffs, lineArray)

  
  dmp.diff_cleanupSemantic(diffs)

  
  return diffs.map(([op, text]) => [op, text.split('\n').join(' ')])
}

function renderDiff(diffs: [number, string][]): HTMLElement[] {
  return diffs.map(([op, text]) => {
    const span = document.createElement('span')
    span.textContent = text

    if (op === DIFF_INSERT) {
      span.className = 'diff-added'
    } else if (op === DIFF_DELETE) {
      span.className = 'diff-removed'
    } else {
      
      span.className = 'diff-equal'
    }

    return span
  })
}

customElement(
  'cv-diff-viewer',
  { original: '', adapted: '' },
  (props: Props) => {
    
    const diffs = createMemo(() => {
      if (!props.original || !props.adapted) return []
      return diffWords(props.original, props.adapted)
    })

    
    const stats = createMemo(() => {
      const d = diffs()
      return {
        added: d.filter(([op]) => op === DIFF_INSERT).length,
        removed: d.filter(([op]) => op === DIFF_DELETE).length,
      }
    })

    return (
      <>
        <style>{`
          :host {
            display: block;
            font-family: system-ui, -apple-system, sans-serif;
            font-size: 13px;
          }
          .diff-container {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 12px;
            margin-bottom: 8px;
          }
          .diff-panel {
            border: 1px solid #e5e7eb;
            border-radius: 8px;
            padding: 12px;
            line-height: 1.7;
            background: #fafafa;
          }
          .diff-panel-label {
            font-size: 10px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.08em;
            color: #9ca3af;
            margin: 0 0 8px 0;
          }
          
          .diff-added {
            background: #dcfce7;
            color: #15803d;
            border-radius: 2px;
            padding: 0 2px;
          }
          
          .diff-removed {
            background: #fee2e2;
            color: #b91c1c;
            text-decoration: line-through;
            border-radius: 2px;
            padding: 0 2px;
          }
          
          .diff-equal {
            color: #374151;
          }
          
          .diff-legend {
            display: flex;
            gap: 16px;
            font-size: 11px;
            color: #6b7280;
            padding: 6px 0 0;
          }
          .legend-item {
            display: flex;
            align-items: center;
            gap: 4px;
          }
          .legend-dot {
            width: 10px;
            height: 10px;
            border-radius: 2px;
            flex-shrink: 0;
          }
          .legend-dot.added   { background: #dcfce7; border: 1px solid #86efac; }
          .legend-dot.removed { background: #fee2e2; border: 1px solid #fca5a5; }
          .stats {
            font-size: 11px;
            color: #9ca3af;
            text-align: right;
          }
        `}</style>

        <div class="diff-container">
          {}
          <div class="diff-panel">
            <p class="diff-panel-label">Original</p>
            <div>
              {}
              {props.original}
            </div>
          </div>

          {}
          <div class="diff-panel">
            <p class="diff-panel-label">Adapté par le LLM</p>
            {}
            <div
              ref={(el) => {
                
                
                const update = () => {
                  el.innerHTML = ''
                  renderDiff(diffs()).forEach((node) => el.appendChild(node))
                }
                update()
                
                
                
                
                
              }}
            />
          </div>
        </div>

        {}
        <div class="diff-legend">
          <span class="legend-item">
            <span class="legend-dot added" />
            Ajouté ({stats().added})
          </span>
          <span class="legend-item">
            <span class="legend-dot removed" />
            Supprimé ({stats().removed})
          </span>
        </div>
      </>
    )
  }
)
