import type { ReactNode } from 'react'
import { Pressable, Text, View } from 'react-native'
import { ChevronLeft, Heart, type LucideIcon } from 'lucide-react-native'
import Svg, { Path } from 'react-native-svg'
import { Image } from 'expo-image'
import type { Listing, Post } from '../src/data'
import { photo } from './catalog'

import { ink, red, s } from './theme'

export function Wordmark() {
  return (
    <Svg accessibilityLabel="FORM" width={103} height={26} viewBox="0 0 110 28">
      <Path
        fill={ink}
        fillRule="evenodd"
        d="M0 1H21V7H7.5V12H19V18H7.5V27H0Z
      M35 0C26.6 0 21 5.6 21 14C21 22.4 26.6 28 35 28S49 22.4 49 14S43.4 0 35 0Z
      M35 6.2C39 6.2 41.4 9.4 41.4 14S39 21.8 35 21.8S28.6 18.6 28.6 14S31 6.2 35 6.2Z
      M51 1H65.5C72.4 1 76 4.4 76 9.5C76 13 74.3 15.7 71.2 17L77 27H68.6L63.7 18.4H58.5V27H51Z
      M58.5 7V12.9H64.8Q68.4 12.9 68.4 9.9T64.8 7Z
      M78 1H88L94 16.7L100 1H110V27H103V11L97 27H91L85 11V27H78Z"
      />
    </Svg>
  )
}

export function IconButton({
  icon: Icon,
  label,
  onPress,
  active,
  count,
  size = 23,
}: {
  icon: LucideIcon
  label: string
  onPress: () => void
  active?: boolean
  count?: number
  size?: number
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [s.icon, pressed && s.pressed]}
    >
      <Icon
        color={active ? red : ink}
        fill={active ? red : 'none'}
        size={size}
        strokeWidth={1.8}
      />
      {!!count && (
        <View style={s.badge}>
          <Text style={s.badgeText}>{count}</Text>
        </View>
      )}
    </Pressable>
  )
}

export function Top({
  title,
  back,
  right,
}: {
  title: string
  back: () => void
  right?: ReactNode
}) {
  return (
    <View style={[s.row, s.top]}>
      <IconButton icon={ChevronLeft} label="Back" onPress={back} size={27} />
      <Text accessibilityRole="header" style={s.topTitle} numberOfLines={1}>
        {title}
      </Text>
      <View style={s.icon}>{right}</View>
    </View>
  )
}

export function Button({
  label,
  onPress,
  outline = false,
}: {
  label: string
  onPress: () => void
  outline?: boolean
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        outline && s.outline,
        pressed && s.pressed,
      ]}
    >
      <Text style={[s.buttonText, outline && { color: ink }]}>{label}</Text>
    </Pressable>
  )
}

export function Empty({
  title,
  body,
  label,
  onPress,
}: {
  title: string
  body: string
  label: string
  onPress: () => void
}) {
  return (
    <View style={s.empty}>
      <Text style={s.subhead}>{title}</Text>
      <Text style={[s.muted, { textAlign: 'center', marginBottom: 12 }]}>
        {body}
      </Text>
      <Button label={label} onPress={onPress} outline />
    </View>
  )
}

export type CardActions = {
  saved: string[]
  toggleSave: (id: string) => void
  openItem: (item: Listing) => void
  openLook: (look: Post) => void
}

export function Save({
  id,
  title,
  actions,
  small = false,
}: {
  id: string
  title: string
  actions: CardActions
  small?: boolean
}) {
  const saved = actions.saved.includes(id)
  return (
    <IconButton
      icon={Heart}
      active={saved}
      size={small ? 19 : 23}
      label={(saved ? 'Unsave ' : 'Save ') + title}
      onPress={() => actions.toggleSave(id)}
    />
  )
}

export function Grid({
  items,
  actions,
}: {
  items: (Listing | Post)[]
  actions: CardActions
}) {
  return (
    <View style={s.grid}>
      {items.map((item) => {
        const piece = 'brand' in item
        const title = piece ? item.name : item.title
        return (
          <View key={item.id} style={s.tile}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                (piece ? 'View piece ' : 'View outfit ') + title
              }
              onPress={() =>
                piece ? actions.openItem(item) : actions.openLook(item)
              }
              style={({ pressed }) => pressed && s.pressed}
            >
              <Image
                source={photo(item.image)}
                style={[s.photo, !piece && { aspectRatio: 2 / 3 }]}
                contentFit="cover"
              />
              <View style={s.info}>
                <Text style={s.lookTitle} numberOfLines={2}>
                  {title}
                </Text>
              </View>
            </Pressable>
            <View style={s.heart}>
              <Save id={item.id} title={title} actions={actions} small />
            </View>
          </View>
        )
      })}
    </View>
  )
}

export function Tabs({
  options,
  selected,
  change,
  end,
}: {
  options: string[]
  selected: string
  change: (tab: string) => void
  end?: ReactNode
}) {
  return (
    <View style={[s.row, s.tabs]}>
      {options.map((tab) => (
        <Pressable
          key={tab}
          accessibilityRole="tab"
          accessibilityState={{ selected: selected === tab }}
          onPress={() => change(tab)}
          style={[s.tab, selected === tab && { borderBottomColor: ink }]}
        >
          <Text style={[s.tabText, selected === tab && { color: ink }]}>
            {tab}
          </Text>
        </Pressable>
      ))}
      <View style={{ marginLeft: 'auto' }}>{end}</View>
    </View>
  )
}
