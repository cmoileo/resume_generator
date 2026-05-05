import { customElement } from 'solid-element'

interface Props {
  progress: number
  label: string
}

customElement(
  'cv-progress-bar',
  
  { progress: 0, label: '' },
  (props: Props) => {
    
    
    
    return (
      <>
        <style>{`
          
          :host {
            display: block;
            width: 100%;
            font-family: system-ui, -apple-system, sans-serif;
          }
          .label {
            font-size: 12px;
            color: #6b7280;
            margin: 0 0 6px 0;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
          .bar-track {
            background: #e5e7eb;
            border-radius: 9999px;
            height: 6px;
            overflow: hidden;
          }
          .bar-fill {
            background: #2563eb;
            height: 6px;
            border-radius: 9999px;
            
            transition: width 0.3s ease;
          }
          .percent {
            font-size: 11px;
            color: #9ca3af;
            text-align: right;
            margin: 4px 0 0 0;
          }
        `}</style>

        <p class="label">{props.label}</p>
        <div class="bar-track">
          {}
          <div class="bar-fill" style={{ width: `${props.progress}%` }} />
        </div>
        <p class="percent">{props.progress}%</p>
      </>
    )
  }
)
