import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { Image } from 'expo-image'
import {
  Check,
  ChevronLeft,
  SlidersHorizontal,
  Sparkles,
  Shirt,
} from 'lucide-react-native'
import { styles, type Profile } from '../src/styling'
import { photo } from './catalog'
import { Button, IconButton, Wordmark } from './ui'
import { gray, ink, line, s } from './theme'

const benefits = [
  [Sparkles, 'Outfits chosen for your style and plans'],
  [Shirt, 'More ways to wear pieces you already own'],
  [SlidersHorizontal, 'Smart filters for your closet and budget'],
] as const

export function Membership({
  profile,
  active,
  change,
  back,
  first,
}: {
  profile: Profile
  active: boolean
  change: (active: boolean) => void
  back: () => void
  first: boolean
}) {
  const deck = [...styles]
    .sort(
      (a, b) =>
        Number(profile.styles.includes(b.name)) -
        Number(profile.styles.includes(a.name)),
    )
    .slice(0, 3)
  return (
    <View style={s.flex}>
      <View style={[s.row, p.head]}>
        {!first && (
          <IconButton icon={ChevronLeft} label="Back" onPress={back} />
        )}
        <View style={s.row}>
          <Wordmark />
          <Text style={p.plus}>+</Text>
        </View>
        {!first && <View style={s.icon} />}
      </View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={p.scroll}
      >
        <View style={p.images}>
          {deck.map(({ name, look }) => (
            <Image
              key={name}
              source={photo(look.image)}
              contentFit="cover"
              style={{ flex: 1 }}
              contentPosition={{ top: '30%' }}
            />
          ))}
        </View>
        <View style={p.description}>
          <Text accessibilityRole="header" style={p.heading}>
            {active ? 'Your stylist is ready.' : 'Your personal AI stylist'}
          </Text>
          <Text style={p.copy}>
            Get dressed faster with a daily outfit, tips on how to wear it and
            price comparisons for missing pieces.
          </Text>
          {benefits.map(([Icon, benefit]) => (
            <View style={[s.row, { gap: 12 }]} key={benefit}>
              <Icon size={20} color={ink} strokeWidth={1.7} />
              <Text style={p.benefit}>{benefit}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
      <View style={p.footer}>
        <View style={[s.row, { justifyContent: 'space-between' }]}>
          <View style={[s.row, { gap: 5 }]}>
            {active && <Check color={ink} size={19} />}
            <Text style={s.subhead}>
              {active ? 'FORM+ preview' : 'FORM+ monthly'}
            </Text>
          </View>
          <View style={s.row}>
            <Text style={p.price}>$5</Text>
            <Text style={s.muted}> / month</Text>
          </View>
        </View>
        <Text style={p.fine}>
          Simulated subscription. No payment or renewal.
        </Text>
        <Button
          label={active ? 'Back to styling' : 'Start FORM+ preview'}
          onPress={() => (active ? back() : change(true))}
        />
        <Pressable
          accessibilityRole="button"
          style={p.secondary}
          onPress={() => (active ? change(false) : back())}
        >
          <Text style={p.later}>{active ? 'End preview' : 'Maybe later'}</Text>
        </Pressable>
      </View>
    </View>
  )
}
const p = StyleSheet.create({
  head: {
    height: 57,
    paddingHorizontal: 6,
    justifyContent: 'space-between',
    alignSelf: 'center',
  },
  plus: {
    fontWeight: '900',
    fontSize: 31,
    lineHeight: 34,
    color: ink,
    marginLeft: 1,
  },
  scroll: { flexGrow: 1, paddingBottom: 15 },
  images: {
    minHeight: 160,
    maxHeight: 310,
    flexDirection: 'row',
    flexGrow: 1,
    gap: 3,
  },
  description: { gap: 14, paddingHorizontal: 20, paddingTop: 21 },
  heading: { color: ink, fontWeight: '700', letterSpacing: -1.1, fontSize: 27 },
  copy: {
    fontSize: 15,
    lineHeight: 21,
    color: gray,
    marginTop: -6,
    marginBottom: 4,
  },
  benefit: {
    fontSize: 14,
    lineHeight: 19,
    fontWeight: '500',
    letterSpacing: -0.2,
    flex: 1,
    color: ink,
  },
  footer: {
    gap: 5,
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: line,
  },
  price: { fontWeight: '700', color: ink, fontSize: 26, letterSpacing: -0.9 },
  fine: { color: gray, fontSize: 12, lineHeight: 17, marginBottom: 8 },
  secondary: { minHeight: 42, alignItems: 'center', justifyContent: 'center' },
  later: { color: gray, fontSize: 14, fontWeight: '500' },
})
