import { createSignal } from 'solid-js'
import { customElement } from 'solid-element'
import type { CVStyle } from '../types/index'

interface Props {
  style: CVStyle
}

const PREVIEWS: Record<CVStyle, string> = {
  classic: `<svg viewBox="0 0 60 75" xmlns="http://www.w3.org/2000/svg">
    <rect width="60" height="75" fill="#fff" stroke="#e5e7eb" stroke-width="1"/>
    <rect x="10" y="8" width="40" height="4" rx="1" fill="#1a1a1a"/>
    <rect x="15" y="14" width="30" height="2" rx="1" fill="#6b7280"/>
    <rect x="5" y="22" width="50" height="1" fill="#1a1a1a"/>
    <rect x="5" y="26" width="20" height="2" rx="1" fill="#374151"/>
    <rect x="5" y="31" width="45" height="1.5" rx="1" fill="#d1d5db"/>
    <rect x="5" y="34" width="40" height="1.5" rx="1" fill="#d1d5db"/>
    <rect x="5" y="37" width="42" height="1.5" rx="1" fill="#d1d5db"/>
    <rect x="5" y="43" width="50" height="1" fill="#1a1a1a"/>
    <rect x="5" y="47" width="18" height="2" rx="1" fill="#374151"/>
    <rect x="5" y="51" width="45" height="1.5" rx="1" fill="#d1d5db"/>
    <rect x="5" y="54" width="38" height="1.5" rx="1" fill="#d1d5db"/>
  </svg>`,

  modern: `<svg viewBox="0 0 60 75" xmlns="http://www.w3.org/2000/svg">
    <rect width="60" height="75" fill="#fff" stroke="#e5e7eb" stroke-width="1"/>
    <rect width="60" height="18" fill="#2563eb"/>
    <rect x="10" y="5" width="40" height="4" rx="1" fill="#fff"/>
    <rect x="18" y="11" width="24" height="2" rx="1" fill="#bfdbfe"/>
    <rect x="5" y="22" width="50" height="4" rx="1" fill="#dbeafe"/>
    <rect x="7" y="23" width="18" height="2" rx="1" fill="#2563eb"/>
    <rect x="5" y="30" width="45" height="1.5" rx="1" fill="#d1d5db"/>
    <rect x="5" y="33" width="40" height="1.5" rx="1" fill="#d1d5db"/>
    <rect x="5" y="39" width="50" height="4" rx="1" fill="#dbeafe"/>
    <rect x="7" y="40" width="22" height="2" rx="1" fill="#2563eb"/>
    <rect x="5" y="47" width="45" height="1.5" rx="1" fill="#d1d5db"/>
    <rect x="5" y="50" width="38" height="1.5" rx="1" fill="#d1d5db"/>
    <rect x="5" y="53" width="42" height="1.5" rx="1" fill="#d1d5db"/>
  </svg>`,

  minimal: `<svg viewBox="0 0 60 75" xmlns="http://www.w3.org/2000/svg">
    <rect width="60" height="75" fill="#fff" stroke="#e5e7eb" stroke-width="1"/>
    <rect x="5" y="8" width="35" height="4" rx="1" fill="#111827"/>
    <rect x="5" y="14" width="22" height="2" rx="1" fill="#9ca3af"/>
    <rect x="5" y="20" width="50" height="1.5" rx="1" fill="#d1d5db"/>
    <rect x="5" y="24" width="16" height="2" rx="1" fill="#6b7280"/>
    <rect x="5" y="29" width="45" height="1" rx="1" fill="#e5e7eb"/>
    <rect x="5" y="32" width="40" height="1" rx="1" fill="#e5e7eb"/>
    <rect x="5" y="38" width="50" height="1.5" rx="1" fill="#d1d5db"/>
    <rect x="5" y="42" width="14" height="2" rx="1" fill="#6b7280"/>
    <rect x="5" y="47" width="45" height="1" rx="1" fill="#e5e7eb"/>
    <rect x="5" y="50" width="38" height="1" rx="1" fill="#e5e7eb"/>
    <rect x="5" y="53" width="42" height="1" rx="1" fill="#e5e7eb"/>
  </svg>`,
}

const STYLE_LABELS: Record<CVStyle, string> = {
  classic: 'Classique',
  modern: 'Moderne',
  minimal: 'Minimaliste',
}

customElement(
  'cv-style-picker',
  { style: 'classic' as CVStyle },
  (props: Props, { element }: { element: HTMLElement }) => {
    
    
    const [selected, setSelected] = createSignal<CVStyle>(props.style ?? 'classic')

    const handleSelect = (style: CVStyle) => {
      setSelected(style)
      
      
      
      element.dispatchEvent(
        new CustomEvent('cv-style-change', {
          detail: { style },
          bubbles: true,
          composed: true,
        })
      )
    }

    const styles: CVStyle[] = ['classic', 'modern', 'minimal']

    return (
      <>
        <style>{`
          :host {
            display: block;
            width: 100%;
            font-family: system-ui, -apple-system, sans-serif;
          }
          .picker-label {
            font-size: 12px;
            font-weight: 600;
            color: #374151;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            margin: 0 0 10px 0;
          }
          .options {
            display: flex;
            gap: 10px;
          }
          .option {
            flex: 1;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 6px;
            padding: 8px 4px;
            border: 2px solid #e5e7eb;
            border-radius: 8px;
            cursor: pointer;
            background: #fff;
            transition: border-color 0.15s, box-shadow 0.15s;
          }
          .option:hover {
            border-color: #93c5fd;
          }
          
          .option.active {
            border-color: #2563eb;
            box-shadow: 0 0 0 3px #dbeafe;
          }
          .option svg {
            width: 60px;
            height: 75px;
            display: block;
          }
          .option-name {
            font-size: 11px;
            font-weight: 500;
            color: #374151;
          }
          .option.active .option-name {
            color: #2563eb;
          }
        `}</style>

        <p class="picker-label">Style du CV</p>
        <div class="options">
          {styles.map((s) => (
            <button
              class="option"
              
              classList={{ active: selected() === s }}
              onClick={() => handleSelect(s)}
              aria-pressed={selected() === s}
              aria-label={`Style ${STYLE_LABELS[s]}`}
              type="button"
            >
              {}
              <span innerHTML={PREVIEWS[s]} />
              <span class="option-name">{STYLE_LABELS[s]}</span>
            </button>
          ))}
        </div>
      </>
    )
  }
)
