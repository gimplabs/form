import type { Conversation, State } from '../store'
import { uid } from '../store'
import type { Listing } from '../data'

export const isMine = (x: Listing) => x.owned || x.seller === 'me'
export const sellerProceeds = (amount: number) =>
  Math.max(0, Math.round((amount * 0.911 - 0.3) * 100) / 100)

export const regionFor = (location: string) => {
  if (/^Toronto,|Canada/.test(location)) return 'Canada'
  if (/UK$|United Kingdom/.test(location)) return 'United Kingdom'
  if (/Japan$|Tokyo,/.test(location)) return 'Japan'
  if (/European Union$|Paris,|Berlin,/.test(location)) return 'European Union'
  return 'United States'
}

// Local transaction events use the same conversation as the listing inquiry.
export function activity(
  s: State,
  item: Listing,
  otherId: string,
  text: string,
  mine: boolean,
) {
  const existing = s.conversations.find((c) => c.seller === otherId)
  const event = {
    id: uid('event'),
    text: 'Demo · ' + text,
    mine,
    time: new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    }),
  }
  const thread: Conversation = {
    id: existing?.id || uid('chat'),
    seller: otherId,
    item: item.id,
    blocked: false,
    messages: [...(existing?.messages || []), event],
  }
  return {
    notifications: [...s.notifications, text],
    conversations:
      existing?.blocked || otherId === 'me'
        ? s.conversations
        : [thread, ...s.conversations.filter((c) => c.seller !== otherId)],
  }
}
