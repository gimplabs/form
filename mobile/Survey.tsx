import { useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { Image } from 'expo-image'
import {
  BriefcaseBusiness,
  CalendarDays,
  Check,
  ChevronLeft,
  Coffee,
  Heart,
  Moon,
  Plane,
} from 'lucide-react-native'
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg'
import { budgets, occasions, styles, type Profile } from '../src/styling'
import { Button, IconButton, Wordmark } from './ui'
import { gray, ink, line, s } from './theme'
import { photo } from './catalog'

const prompts = [
  ['What’s your style?', 'Pick any looks you’d love to wear.'],
  ['Where are you headed?', 'Choose what you’re dressing for today.'],
  [
    'What’s your budget?',
    'Only count pieces you still need. You can change this anytime.',
  ],
]
const icons = [Coffee, BriefcaseBusiness, Heart, Moon, CalendarDays, Plane]
const details = [
  'Easy, everyday outfits',
  'Office days and meetings',
  'Dinner or a first date',
  'Events and evenings out',
  'Errands, brunch and days off',
  'Comfort on the move',
]

export function Shade({ id }: { id: string }) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#000" stopOpacity={0.03} />
            <Stop offset="0.52" stopColor="#000" stopOpacity={0} />
            <Stop offset="1" stopColor="#000" stopOpacity={0.69} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={'url(#' + id + ')'} />
      </Svg>
    </View>
  )
}

export function Survey({
  initial,
  finish,
  cancel,
  editing,
}: {
  initial: Profile
  finish: (draft: Profile) => void
  cancel: () => void
  editing: boolean
}) {
  const [step, stepTo] = useState(0)
  const [draft, setDraft] = useState(initial)
  function toggle(name: string) {
    const picked = draft.styles
    setDraft({
      ...draft,
      styles: picked.includes(name)
        ? picked.filter((x) => x !== name)
        : [...picked, name],
    })
  }
  const selected = styles.filter((option) => draft.styles.includes(option.name))
  return (
    <View style={s.flex}>
      <View style={[s.row, q.header]}>
        {step === 0 ? (
          <Wordmark />
        ) : (
          <IconButton
            icon={ChevronLeft}
            label="Back"
            onPress={() => stepTo(step - 1)}
          />
        )}
        <Pressable accessibilityRole="button" hitSlop={12} onPress={cancel}>
          <Text style={q.skip}>{editing ? 'Cancel' : 'Skip'}</Text>
        </Pressable>
      </View>
      <View
        style={[s.row, { gap: 5, paddingHorizontal: 19 }]}
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 1, max: 3, now: step + 1 }}
        accessibilityLabel="Style survey"
      >
        {[0, 1, 2].map((i) => (
          <View
            key={i}
            style={{
              height: 3,
              flex: 1,
              backgroundColor: i <= step ? ink : line,
            }}
          />
        ))}
      </View>
      <ScrollView
        key={step}
        contentContainerStyle={q.body}
        showsVerticalScrollIndicator={false}
      >
        <View style={q.title}>
          <Text accessibilityRole="header" style={q.heading}>
            {prompts[step][0]}
          </Text>
          <Text style={s.muted}>{prompts[step][1]}</Text>
        </View>
        {step === 0 &&
          [0, 2, 4].map((start) => (
            <View key={start} style={q.pair}>
              {styles.slice(start, start + 2).map(({ name, look }) => {
                const on = draft.styles.includes(name)
                return (
                  <Pressable
                    accessibilityRole="checkbox"
                    accessibilityLabel={name}
                    accessibilityState={{ checked: on }}
                    key={name}
                    style={({ pressed }) => [q.styleTile, pressed && s.pressed]}
                    onPress={() => toggle(name)}
                  >
                    <Image
                      style={StyleSheet.absoluteFill}
                      contentFit="cover"
                      contentPosition={{ top: '26%' }}
                      source={photo(look.image)}
                    />
                    <Shade id={'shade' + name} />
                    {on && <View style={q.frame} />}
                    <View style={[q.tick, on && q.active]}>
                      {on && <Check size={15} color={ink} strokeWidth={3} />}
                    </View>
                    <Text style={q.label}>{name}</Text>
                  </Pressable>
                )
              })}
            </View>
          ))}
        {step === 1 &&
          occasions.map((event, i) => {
            const Icon = icons[i]
            return (
              <Choice
                key={event}
                active={draft.occasion === event}
                label={event}
                detail={details[i]}
                icon={<Icon size={23} color={ink} strokeWidth={1.6} />}
                choose={() => setDraft({ ...draft, occasion: event })}
              />
            )
          })}
        {step === 2 && (
          <>
            <View style={q.strip}>
              {(selected.length ? selected : styles.slice(0, 3))
                .slice(0, 3)
                .map((option) => (
                  <Image
                    key={option.name}
                    source={photo(option.look.image)}
                    style={{ flex: 1, height: '100%' }}
                    contentFit="cover"
                    contentPosition={{ top: '32%' }}
                  />
                ))}
            </View>
            {budgets.map((value) => (
              <Choice
                key={value}
                active={draft.budget === value}
                label={value ? 'Up to $' + value : 'No limit'}
                choose={() => setDraft({ ...draft, budget: value })}
              />
            ))}
            <Text style={[q.note, { paddingTop: 5 }]}>
              This preview uses sample outfits and estimated US prices.
            </Text>
          </>
        )}
      </ScrollView>
      <View style={q.footer}>
        <Button
          label={step === 2 ? 'Show my outfits' : 'Continue'}
          onPress={() => (step === 2 ? finish(draft) : stepTo(step + 1))}
        />
      </View>
    </View>
  )
}

function Choice({
  label,
  detail,
  icon,
  active,
  choose,
}: {
  label: string
  detail?: string
  icon?: React.ReactNode
  active: boolean
  choose: () => void
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: active }}
      accessibilityLabel={label}
      onPress={choose}
      style={[s.row, q.choice, active && q.selected]}
    >
      {icon}
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={q.choiceLabel}>{label}</Text>
        {detail && <Text style={q.note}>{detail}</Text>}
      </View>
      <View style={[q.radio, active && q.checked]} />
    </Pressable>
  )
}

const q = StyleSheet.create({
  header: {
    height: 58,
    justifyContent: 'space-between',
    paddingHorizontal: 19,
  },
  skip: { color: gray, fontWeight: '500', fontSize: 15 },
  body: { flexGrow: 1, gap: 9, paddingHorizontal: 18, paddingBottom: 3 },
  title: { marginTop: 20, marginBottom: 8, gap: 5 },
  heading: {
    fontWeight: '700',
    fontSize: 29,
    lineHeight: 35,
    color: ink,
    letterSpacing: -1.15,
  },
  pair: { minHeight: 139, flexDirection: 'row', flex: 1, gap: 9 },
  styleTile: {
    flex: 1,
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: '#ddd',
    justifyContent: 'flex-end',
  },
  frame: {
    ...StyleSheet.absoluteFill,
    borderColor: ink,
    borderWidth: 3,
    borderRadius: 6,
  },
  tick: {
    backgroundColor: 'rgba(0,0,0,.12)',
    width: 23,
    height: 23,
    borderWidth: 1.65,
    borderColor: 'white',
    borderRadius: 14,
    position: 'absolute',
    right: 10,
    top: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  active: { backgroundColor: 'white' },
  label: {
    color: '#fff',
    fontWeight: '700',
    letterSpacing: -0.35,
    fontSize: 17,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  footer: { paddingHorizontal: 18, paddingTop: 13, paddingBottom: 10 },
  radio: {
    borderWidth: 1,
    borderColor: '#aaa',
    height: 20,
    width: 20,
    borderRadius: 12,
  },
  checked: { borderColor: ink, borderWidth: 6 },
  choice: {
    paddingVertical: 14,
    paddingHorizontal: 15,
    minHeight: 56,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#dcdcdc',
    gap: 14,
  },
  selected: { backgroundColor: '#f7f7f5', borderColor: ink },
  choiceLabel: {
    fontWeight: '600',
    fontSize: 16,
    color: ink,
    letterSpacing: -0.3,
  },
  note: { fontSize: 13, lineHeight: 18, color: gray },
  strip: {
    flexDirection: 'row',
    gap: 5,
    minHeight: 128,
    maxHeight: 205,
    flex: 1,
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 8,
  },
})
