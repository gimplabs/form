import { useEffect, useState, type ReactNode } from 'react'
import {
  Animated,
  Keyboard,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { StatusBar } from 'expo-status-bar'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Compass, Sparkles, Heart, Shirt, UserRound } from 'lucide-react-native'
import type { Listing, Post } from '../src/data'
import { blankProfile, type Profile, type Swaps } from '../src/styling'
import Phone from './Phone'
import { Today, Explore, Closet, Saved, Preferences } from './Browse'
import { Look, Product } from './Details'
import { Survey } from './Survey'
import { Membership } from './Membership'
import type { CardActions } from './ui'
import { ink, line, s } from './theme'

const tabs = [
  ['Today', Sparkles],
  ['Explore', Compass],
  ['Closet', Shirt],
  ['Saved', Heart],
  ['Profile', UserRound],
] as const
type Tab = (typeof tabs)[number][0]
type Page = { type: 'look'; look: Post } | { type: 'item'; item: Listing }
type PreferencesState = {
  profile: Profile
  saved: string[]
  owned: string[]
  swaps: Swaps
  plus: boolean
  stage: 'survey' | 'plan' | 'ready'
}
const storageKey = 'form.stylist.v1'
const initial: PreferencesState = {
  profile: blankProfile,
  saved: [],
  owned: [],
  swaps: {},
  plus: false,
  stage: 'survey',
}

function toggle(ids: string[], id: string) {
  return ids.includes(id) ? ids.filter((value) => value !== id) : [id, ...ids]
}

function Slide({ children, active }: { children: ReactNode; active: boolean }) {
  const [x] = useState(() => new Animated.Value(1))
  useEffect(() => {
    Animated.timing(x, {
      toValue: 0,
      duration: 200,
      useNativeDriver: Platform.OS === 'ios',
    }).start()
  }, [x])
  return (
    <Animated.View
      accessibilityElementsHidden={!active}
      accessibilityViewIsModal={active}
      aria-hidden={!active}
      style={[
        StyleSheet.absoluteFill,
        {
          backgroundColor: 'white',
          transform: [
            {
              translateX: x.interpolate({
                inputRange: [0, 1],
                outputRange: ['0%', '100%'],
              }),
            },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  )
}

function Workspace() {
  const [tab, select] = useState<Tab>('Today')
  const [stack, setStack] = useState<Page[]>([])
  const [prefs, setPrefs] = useState(initial)
  const [loaded, setLoaded] = useState(false)
  const [editing, edit] = useState<'survey' | 'plan'>()
  const { saved, owned, profile, swaps, plus, stage } = prefs
  useEffect(() => {
    let mounted = true
    AsyncStorage.getItem(storageKey)
      .then((value) => {
        if (mounted && value) setPrefs({ ...initial, ...JSON.parse(value) })
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoaded(true)
      })
    return () => {
      mounted = false
    }
  }, [])
  useEffect(() => {
    if (loaded)
      AsyncStorage.setItem(storageKey, JSON.stringify(prefs)).catch(() => {})
  }, [loaded, prefs])
  function patch(change: Partial<PreferencesState>) {
    setPrefs((prev) => ({ ...prev, ...change }))
  }
  function open(page: Page) {
    Keyboard.dismiss()
    setStack((prev) => [...prev, page])
  }
  function back() {
    setStack((prev) => prev.slice(0, -1))
  }
  const actions: CardActions = {
    openItem: (item) => open({ type: 'item', item }),
    openLook: (look) => open({ type: 'look', look }),
    saved,
    toggleSave: (id) => patch({ saved: toggle(saved, id) }),
  }
  function toggleOwned(id: string) {
    patch({ owned: toggle(owned, id) })
  }
  function finishSurvey(next: Profile) {
    edit(undefined)
    select('Today')
    patch({ profile: next, stage: stage === 'survey' ? 'plan' : 'ready' })
  }
  function finishPlan(active: boolean) {
    patch({ plus: active, stage: 'ready' })
    edit(undefined)
  }
  if (!loaded) return <View style={s.flex} />
  if (stage === 'survey' || editing === 'survey')
    return (
      <Survey
        initial={profile}
        finish={finishSurvey}
        editing={!!editing}
        cancel={() => (editing ? edit(undefined) : finishSurvey(blankProfile))}
      />
    )
  if (stage === 'plan' || editing === 'plan')
    return (
      <Membership
        profile={profile}
        active={plus}
        change={finishPlan}
        back={() => finishPlan(plus)}
        first={stage === 'plan'}
      />
    )
  const shared = {
    profile,
    actions,
    owned,
    swaps,
    plus,
    plan: () => edit('plan'),
  }
  const detail = { actions, owned, toggleOwned, back }
  return (
    <View style={s.flex}>
      <View style={s.flex} aria-hidden={stack.length > 0}>
        {tab === 'Today' && (
          <Today
            {...shared}
            event={(occasion) => patch({ profile: { ...profile, occasion } })}
          />
        )}
        {tab === 'Explore' && <Explore {...shared} />}
        {tab === 'Closet' && (
          <Closet actions={actions} owned={owned} toggleOwned={toggleOwned} />
        )}
        {tab === 'Saved' && (
          <Saved actions={actions} explore={() => select('Explore')} />
        )}
        {tab === 'Profile' && (
          <Preferences {...shared} retake={() => edit('survey')} />
        )}
        <View style={[s.row, styles.bar]}>
          {tabs.map(([label, Icon]) => {
            const active = label === tab
            const color = active ? ink : '#666'
            return (
              <Pressable
                key={label}
                accessibilityRole="tab"
                accessibilityLabel={label}
                accessibilityState={{ selected: active }}
                onPress={() => select(label)}
                style={styles.nav}
              >
                <Icon
                  color={color}
                  size={23}
                  fill={active && label !== 'Profile' ? ink : 'none'}
                  strokeWidth={active ? 2 : 1.7}
                />
                <Text
                  style={[
                    styles.navName,
                    { color, fontWeight: active ? '700' : '500' },
                  ]}
                >
                  {label}
                </Text>
              </Pressable>
            )
          })}
        </View>
      </View>
      {stack.map((page, i) => (
        <Slide key={i} active={i === stack.length - 1}>
          {page.type === 'item' ? (
            <Product {...detail} item={page.item} />
          ) : (
            <Look
              {...detail}
              look={page.look}
              swaps={swaps[page.look.id] ?? {}}
              swap={(original, replacement) => {
                const map = { ...swaps[page.look.id] }
                if (original === replacement) delete map[original]
                else map[original] = replacement
                patch({ swaps: { ...swaps, [page.look.id]: map } })
              }}
            />
          )}
        </Slide>
      ))}
    </View>
  )
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Phone>
        <Workspace />
      </Phone>
    </SafeAreaProvider>
  )
}

const styles = StyleSheet.create({
  hidden: { display: 'none' },
  bar: {
    paddingTop: 3,
    height: 60,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: line,
    backgroundColor: 'white',
  },
  nav: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    gap: 4,
  },
  navName: { fontSize: 11, letterSpacing: -0.15 },
})
