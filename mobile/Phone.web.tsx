import type { ReactNode } from 'react'
import { useWindowDimensions } from 'react-native'
import './phone.css'

function StatusBar() {
  return (
    <div className="status" aria-hidden="true">
      <span>9:41</span>
      <i />
      <svg viewBox="0 0 80 16" width="80" height="16" fill="currentColor">
        <rect x="0" y="9" width="3.5" height="5" rx="1" />
        <rect x="5" y="7" width="3.5" height="7" rx="1" />
        <rect x="10" y="4" width="3.5" height="10" rx="1" />
        <rect x="15" y="1" width="3.5" height="13" rx="1" />
        <path d="M25 5Q34 -3 43 5L41 7Q34 .9 27 7ZM28 8Q34 2.9 40 8L38 10Q34 6.7 30 10ZM31 11Q34 8.5 37 11L34 14.5Z" />
        <rect
          x="49.5"
          y="1.5"
          width="25"
          height="13"
          rx="4.2"
          fill="none"
          stroke="currentColor"
          strokeOpacity=".45"
        />
        <rect x="51" y="3" width="22" height="10" rx="2.9" />
        <path d="M76 6q3 2 0 4" opacity=".5" />
      </svg>
    </div>
  )
}

export default function Phone({ children }: { children: ReactNode }) {
  const { width, height } = useWindowDimensions()
  const desktop = width >= 600 && height >= 520
  const scale = Math.min(1.2, (height - 46) / 874, (width - 46) / 424)
  return (
    <div className={desktop ? 'stage desktop' : 'stage'}>
      <div
        className="phone"
        style={desktop ? { transform: 'scale(' + scale + ')' } : undefined}
      >
        {desktop && <div className="keys" aria-hidden="true" />}
        <div className="screen">
          {desktop && <StatusBar />}
          {children}
          {desktop && <div className="handle" aria-hidden="true" />}
        </div>
      </div>
    </div>
  )
}
