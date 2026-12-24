import { useState } from 'react'
import './phone-setup.css'

const choices = [
  { id: 'session', label: 'Just this session' },
  { id: 'device', label: 'On this device' },
  { id: 'cloud', label: 'Private cloud' },
] as const

type StorageMode = (typeof choices)[number]['id']

function savedMode(): StorageMode {
  const value =
    window.localStorage.getItem('form-storage-mode') ||
    window.sessionStorage.getItem('form-storage-mode')
  return choices.some((choice) => choice.id === value)
    ? (value as StorageMode)
    : 'session'
}

export function PhoneSetup() {
  const [mode, setMode] = useState<StorageMode>(savedMode)

  function start() {
    window.localStorage.removeItem('form-storage-mode')
    window.sessionStorage.removeItem('form-storage-mode')
    const storage = mode === 'session' ? window.sessionStorage : window.localStorage
    storage.setItem('form-storage-mode', mode)
    window.location.assign('/')
  }

  return (
    <main className="phone-setup" aria-labelledby="phone-setup-title">
      <header className="phone-setup-header">
        <span className="phone-setup-logo" aria-hidden="true">
          F.
        </span>
        <strong>Form Pal</strong>
      </header>
      <div className="phone-setup-layout">
        <div className="phone-setup-photo" aria-hidden="true" />
        <section className="phone-setup-panel">
          <h1 id="phone-setup-title">Keep your setup</h1>
          <div
            className="phone-setup-choices"
            role="radiogroup"
            aria-label="Keep your setup"
          >
            {choices.map((choice) => {
              const selected = mode === choice.id
              return (
                <button
                  className={`phone-setup-choice${selected ? ' selected' : ''}`}
                  key={choice.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setMode(choice.id)}
                >
                  <span>{choice.label}</span>
                  <span className="phone-setup-radio" aria-hidden="true" />
                </button>
              )
            })}
          </div>
          <button className="phone-setup-start" type="button" onClick={start}>
            Start
          </button>
        </section>
      </div>
    </main>
  )
}
