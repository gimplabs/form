import { useState } from 'react'
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { Image } from 'expo-image'
import {
  ArrowUpRight,
  ArrowLeftRight,
  Check,
  ChevronRight,
  Plus,
  X,
} from 'lucide-react-native'
import type { Listing, Post } from '../src/data'
import { collection, photo } from './catalog'
import { estimate, piecesFor, tipFor } from '../src/styling'
import { offersFor } from '../src/prices'
import { Button, IconButton, Save, Top, type CardActions } from './ui'
import { gray, ink, line, red, s } from './theme'

type Page = {
  actions: CardActions
  back: () => void
  owned: string[]
  toggleOwned: (id: string) => void
}

export function Product({
  item,
  actions,
  back,
  owned,
  toggleOwned,
}: Page & { item: Listing }) {
  const [error, setError] = useState('')
  const have = owned.includes(item.id)

  async function openSearch(url: string, store: string) {
    setError('')
    try {
      await Linking.openURL(url)
    } catch {
      setError('Couldn’t open ' + store + '. Try another search.')
    }
  }

  return (
    <View style={s.flex}>
      <Top
        title="Compare prices"
        back={back}
        right={<Save id={item.id} title={item.name} actions={actions} />}
      />
      <ScrollView key={item.id} showsVerticalScrollIndicator={false}>
        <Image
          source={photo(item.image)}
          style={d.hero}
          accessibilityLabel={item.name}
          contentFit="contain"
        />
        <View style={d.section}>
          <Text style={s.brand}>{item.brand}</Text>
          <Text style={s.heading}>{item.name}</Text>
          <Text style={s.muted}>
            {item.color} · {item.category}
          </Text>
        </View>
        <View style={[d.section, d.rule]}>
          <Text style={s.subhead}>Sample prices in USD</Text>
          <Text style={s.muted}>
            Open a search to check current prices, sizes and shipping.
          </Text>
        </View>
        {offersFor(item).map(({ store, price, url }, index) => (
          <Pressable
            key={store}
            accessibilityRole="link"
            accessibilityLabel={'Search ' + store + ' for ' + item.name}
            accessibilityHint={
              'Sample price $' + price + '. Opens an external search.'
            }
            onPress={() => openSearch(url, store)}
            style={({ pressed }) => [
              s.row,
              d.offer,
              d.rule,
              pressed && s.pressed,
            ]}
          >
            <Text style={[d.fill, d.value]}>{store}</Text>
            <Text style={index === 0 ? s.subhead : d.value}>${price}</Text>
            <ArrowUpRight color={ink} size={20} strokeWidth={1.6} />
          </Pressable>
        ))}
        {error && (
          <Text accessibilityRole="alert" style={d.error}>
            {error}
          </Text>
        )}
      </ScrollView>
      <View style={[d.rule, d.footer]}>
        <Button
          label={have ? 'Remove from closet' : 'I own this'}
          outline={have}
          onPress={() => toggleOwned(item.id)}
        />
      </View>
    </View>
  )
}

export function Look({
  look,
  actions,
  back,
  owned,
  toggleOwned,
  swaps,
  swap,
}: Page & {
  look: Post
  swaps: Record<string, string>
  swap: (originalId: string, replacementId: string) => void
}) {
  const [slot, setSlot] = useState<number | null>(null)
  const originals = piecesFor(look)
  const pieces = piecesFor(look, swaps)
  const missing = pieces.filter((item) => !owned.includes(item.id)).length
  const cost = estimate(look, owned, swaps)
  const current = slot === null ? undefined : pieces[slot]
  const original = slot === null ? undefined : originals[slot]
  const close = () => setSlot(null)

  return (
    <View style={s.flex}>
      <View
        style={s.flex}
        aria-hidden={!!current}
        accessibilityElementsHidden={!!current}
      >
        <Top
          title="How to wear it"
          back={back}
          right={<Save id={look.id} title={look.title} actions={actions} />}
        />
        <ScrollView key={look.id} showsVerticalScrollIndicator={false}>
          <View
            style={[
              d.board,
              { aspectRatio: 2 / 3 + 1 / Math.max(pieces.length, 1) },
            ]}
          >
            <Image
              accessibilityLabel={look.title}
              source={photo(look.image)}
              style={{ flex: 2 * pieces.length }}
              contentFit="cover"
            />
            <View style={d.strip}>
              {pieces.map((item) => (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  accessibilityLabel={'View ' + item.name}
                  onPress={() => actions.openItem(item)}
                  style={({ pressed }) => [d.fill, pressed && s.pressed]}
                >
                  <Image
                    source={photo(item.image)}
                    style={StyleSheet.absoluteFill}
                    contentFit="cover"
                  />
                  {owned.includes(item.id) && (
                    <View style={d.check}>
                      <Check color="white" size={14} />
                    </View>
                  )}
                </Pressable>
              ))}
            </View>
          </View>
          <View style={d.section}>
            <Text style={s.heading}>{look.title}</Text>
            <Text style={d.tip}>{tipFor(look)}</Text>
          </View>
          <View style={[d.rule, d.section]}>
            <Text style={s.subhead}>Make it yours</Text>
            <Text style={s.muted}>
              Mark what you have, swap pieces or tap one to compare prices.
            </Text>
          </View>
          {pieces.map((item, index) => {
            const have = owned.includes(item.id)
            const Status = have ? Check : Plus
            return (
              <View key={originals[index].id} style={[d.rule, d.piece]}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={'Compare prices for ' + item.name}
                  onPress={() => actions.openItem(item)}
                  style={({ pressed }) => [s.row, d.gap, pressed && s.pressed]}
                >
                  <Image source={photo(item.image)} style={d.thumb} />
                  <View style={d.fill}>
                    <Text style={s.brand}>{item.brand}</Text>
                    <Text style={d.name}>{item.name}</Text>
                    <Text style={s.muted}>
                      {have
                        ? 'In your closet'
                        : 'From $' + item.price + ' · Sample'}
                    </Text>
                  </View>
                  <ChevronRight size={20} color={gray} strokeWidth={1.6} />
                </Pressable>
                <View style={[s.row, d.gap]}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: have }}
                    accessibilityLabel={
                      have
                        ? 'Remove ' + item.name + ' from closet'
                        : 'I own ' + item.name
                    }
                    onPress={() => toggleOwned(item.id)}
                    style={({ pressed }) => [
                      s.row,
                      d.action,
                      have && d.selected,
                      pressed && s.pressed,
                    ]}
                  >
                    <Status
                      color={have ? 'white' : ink}
                      size={16}
                      strokeWidth={1.8}
                    />
                    <Text style={[d.actionText, have && d.white]}>
                      {have ? 'Owned' : 'I own this'}
                    </Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={'Swap ' + item.name}
                    onPress={() => setSlot(index)}
                    style={({ pressed }) => [
                      s.row,
                      d.action,
                      pressed && s.pressed,
                    ]}
                  >
                    <ArrowLeftRight color={ink} size={16} strokeWidth={1.8} />
                    <Text style={d.actionText}>Swap</Text>
                  </Pressable>
                </View>
              </View>
            )
          })}
        </ScrollView>
        <View
          style={[d.rule, d.footer, s.row]}
          accessibilityLiveRegion="polite"
        >
          <View style={d.fill}>
            <Text style={d.value}>
              {missing ? missing + ' to find' : 'Ready to wear'}
            </Text>
            <Text style={d.caption}>
              {pieces.length - missing} of {pieces.length} in your closet
            </Text>
          </View>
          <View style={d.price}>
            <Text style={s.subhead}>${cost}</Text>
            <Text style={d.caption}>Estimated cost</Text>
          </View>
        </View>
      </View>
      {current && original && (
        <SwapSheet
          current={current}
          original={original}
          pieces={pieces}
          owned={owned}
          close={close}
          choose={(id) => {
            swap(original.id, id)
            close()
          }}
        />
      )}
    </View>
  )
}

function SwapSheet({
  current,
  original,
  pieces,
  owned,
  close,
  choose,
}: {
  current: Listing
  original: Listing
  pieces: Listing[]
  owned: string[]
  close: () => void
  choose: (id: string) => void
}) {
  const choices = collection.filter(
    (item) =>
      item.category === current.category &&
      !pieces.some((piece) => piece.id === item.id),
  )
  // Suggestions from your closet come first, then the lowest sample prices.
  const cost = (item: Listing) => (owned.includes(item.id) ? 0 : item.price)
  choices.sort((a, b) => cost(a) - cost(b))
  return (
    <View
      style={[StyleSheet.absoluteFill, d.scrim]}
      accessibilityViewIsModal
      onAccessibilityEscape={close}
    >
      <Pressable
        style={StyleSheet.absoluteFill}
        accessibilityRole="button"
        accessibilityLabel="Dismiss swaps"
        onPress={close}
      />
      <View style={d.sheet}>
        <View style={[s.row, d.sheetHead]}>
          <Text accessibilityRole="header" style={[s.subhead, d.fill]}>
            Swap {current.name}
          </Text>
          <IconButton icon={X} label="Close swaps" onPress={close} />
        </View>
        <ScrollView>
          {choices.map((item) => (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              accessibilityLabel={'Use ' + item.name}
              onPress={() => choose(item.id)}
              style={({ pressed }) => [
                s.row,
                d.rule,
                d.choice,
                pressed && s.pressed,
              ]}
            >
              <Image source={photo(item.image)} style={d.preview} />
              <View style={d.fill}>
                <Text style={s.brand}>{item.brand}</Text>
                <Text style={d.name}>{item.name}</Text>
                <Text style={d.caption}>
                  {owned.includes(item.id)
                    ? 'In your closet'
                    : 'Sample $' + item.price}
                </Text>
              </View>
              <Plus color={ink} size={20} strokeWidth={1.6} />
            </Pressable>
          ))}
        </ScrollView>
        {original.id !== current.id && choices.includes(original) && (
          <View style={[d.rule, d.footer]}>
            <Button
              label="Restore original"
              outline
              onPress={() => choose(original.id)}
            />
          </View>
        )}
      </View>
    </View>
  )
}

const d = StyleSheet.create({
  fill: { flex: 1, gap: 3 },
  section: { padding: 16, gap: 6 },
  rule: { borderTopWidth: StyleSheet.hairlineWidth, borderColor: line },
  hero: { width: '100%', aspectRatio: 1.45, backgroundColor: '#f4f4f4' },
  offer: { minHeight: 57, paddingHorizontal: 16, gap: 14 },
  value: { fontSize: 16, fontWeight: '600', letterSpacing: -0.3, color: ink },
  error: { padding: 16, color: red, fontSize: 14 },
  footer: { paddingVertical: 12, paddingHorizontal: 16 },
  board: { flexDirection: 'row', width: '100%', gap: 3 },
  strip: { flex: 3, gap: 3 },
  check: {
    position: 'absolute',
    right: 4,
    top: 4,
    padding: 3,
    backgroundColor: ink,
  },
  tip: { fontSize: 16, lineHeight: 23, color: ink, letterSpacing: -0.2 },
  gap: { gap: 12 },
  piece: { padding: 16, gap: 12 },
  thumb: { height: 78, width: 78 },
  name: { fontSize: 15, lineHeight: 19, color: ink },
  action: {
    flex: 1,
    minHeight: 44,
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: line,
    borderRadius: 3,
  },
  selected: { backgroundColor: ink, borderColor: ink },
  actionText: { fontSize: 14, color: ink, fontWeight: '600' },
  white: { color: 'white' },
  price: { alignItems: 'flex-end', gap: 2 },
  caption: { fontSize: 13, lineHeight: 18, color: gray },
  scrim: { backgroundColor: '#0006', justifyContent: 'flex-end' },
  sheet: { maxHeight: '78%', backgroundColor: 'white' },
  sheetHead: { paddingLeft: 16, paddingRight: 6, paddingVertical: 6 },
  choice: { paddingHorizontal: 16, paddingVertical: 12, gap: 12 },
  preview: { height: 60, width: 60 },
})
