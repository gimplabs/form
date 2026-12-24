import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { config } from './config'
import {
  Context,
  initial,
  restoreState,
  personalBoardItems,
  type State,
} from './store'
export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(() => {
    try {
      const raw = localStorage.getItem(config.storageKey)
      return raw ? restoreState(raw) : initial
    } catch {
      return initial
    }
  })
  const [notice, setNotice] = useState('')
  const toast = useCallback((message: string) => {
    setNotice(message)
    window.setTimeout(
      () => setNotice((current) => (current === message ? '' : current)),
      4000,
    )
  }, [])
  const update = useCallback(
    (action: (previous: State) => State) =>
      setState((previous) => {
        const next = action(previous)
        if (next.boards === previous.boards) return next
        const before = personalBoardItems(previous.boards)
        const after = personalBoardItems(next.boards)
        return {
          ...next,
          saved: next.saved.filter((id) => !before.has(id) || after.has(id)),
        }
      }),
    [],
  )
  useEffect(() => {
    if (state === initial) return
    try {
      localStorage.setItem(config.storageKey, JSON.stringify(state))
    } catch {
      const notice = window.setTimeout(
        () =>
          toast(
            'This browser is out of space. Export your current data in Settings before leaving.',
          ),
        0,
      )
      return () => window.clearTimeout(notice)
    }
  }, [state, toast])
  const toggle = (
    key:
      'likes' | 'saved' | 'following' | 'followedBrands' | 'reposts' | 'hidden',
    id: string,
  ) =>
    update((s) => ({
      ...s,
      [key]: s[key].includes(id)
        ? s[key].filter((x) => x !== id)
        : [...s[key], id],
    }))
  const money = (amount: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: state.currency,
      minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
      maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    }).format(amount * config.currencies[state.currency])
  return (
    <Context.Provider value={{ state, update, toast, money, toggle, notice }}>
      {children}
    </Context.Provider>
  )
}
