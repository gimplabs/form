import { useState } from 'react'
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { Image } from 'expo-image'
import {
  ArrowRight,
  Check,
  ChevronRight,
  Plus,
  Search,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react-native'
import { collection, looks, photo } from './catalog'
import {
  estimate,
  occasions,
  piecesFor,
  recommend,
  tipFor,
  type Profile,
  type Swaps,
} from '../src/styling'
import {
  Button,
  Empty,
  Grid,
  IconButton,
  Save,
  Tabs,
  Wordmark,
  type CardActions,
} from './ui'
import { ink, line, s } from './theme'

type Props = {
  actions: CardActions
  profile: Profile
  owned: string[]
  swaps: Swaps
  plus: boolean
  plan: () => void
}

export function Today({
  profile,
  actions,
  owned,
  swaps,
  plus,
  plan,
  event,
}: Props & { event: (value: string) => void }) {
  const [index, move] = useState(0)
  const [sort, order] = useState('For you')
  const [show, options] = useState(false)
  const outfits = recommend(profile, owned, swaps)
  const amount = (look: (typeof outfits)[number]) =>
    estimate(look, owned, swaps[look.id])
  const overlap = (look: (typeof outfits)[number]) =>
    piecesFor(look, swaps[look.id]).filter((piece) => owned.includes(piece.id))
      .length
  if (plus && sort === 'Lowest cost')
    outfits.sort((a, b) => amount(a) - amount(b))
  if (plus && sort === 'My closet first')
    outfits.sort((a, b) => overlap(b) - overlap(a))
  const look = outfits[index % outfits.length]
  const cost = amount(look)
  const pieces = piecesFor(look, swaps[look.id])
  const open = () => actions.openLook(look)
  return (
    <View style={s.flex}>
      <View style={[s.row, b.header]}>
        <Wordmark />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="FORM+"
          style={[s.row, { gap: 5, minHeight: 44 }]}
          onPress={plan}
        >
          <Sparkles size={16} strokeWidth={1.75} color={ink} />
          <Text style={b.mini}>FORM+</Text>
        </Pressable>
      </View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 8 }}
      >
        <View
          style={[
            s.row,
            {
              paddingLeft: 17,
              paddingRight: 6,
              justifyContent: 'space-between',
            },
          ]}
        >
          <Text accessibilityRole="header" style={s.heading}>
            What should I wear?
          </Text>
          <IconButton
            label="Stylist filters"
            size={21}
            icon={SlidersHorizontal}
            onPress={() => (plus ? options(!show) : plan())}
          />
        </View>
        {show && plus && (
          <View style={{ paddingHorizontal: 17, paddingBottom: 12 }}>
            <Text style={s.muted}>Sort my outfits</Text>
            <Chips
              choices={['For you', 'Lowest cost', 'My closet first']}
              current={sort}
              select={(value) => {
                order(value)
                move(0)
              }}
            />
          </View>
        )}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingTop: 5,
            paddingBottom: 13,
          }}
        >
          <Chips
            choices={occasions}
            current={profile.occasion}
            select={(value) => {
              event(value)
              move(0)
            }}
          />
        </ScrollView>
        <View style={b.board}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={'View outfit ' + look.title}
            onPress={open}
            style={{ flex: 1 }}
          >
            <Image
              source={photo(look.image)}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              contentPosition={{ top: '40%' }}
            />
          </Pressable>
          <View style={{ width: '24%', gap: 3 }}>
            {pieces.map((piece) => (
              <Pressable
                key={piece.id}
                style={{ flex: 1, backgroundColor: '#e9e8e6' }}
                accessibilityRole="button"
                accessibilityLabel={'Compare prices for ' + piece.name}
                onPress={() => actions.openItem(piece)}
              >
                <Image
                  source={photo(piece.image)}
                  style={StyleSheet.absoluteFill}
                  contentFit="contain"
                />
                {owned.includes(piece.id) && (
                  <View style={b.mark}>
                    <Check color="white" size={13} />
                  </View>
                )}
              </Pressable>
            ))}
          </View>
        </View>
        <View style={b.note}>
          <View style={s.row}>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={b.title}>{look.title}</Text>
              <Text style={b.meta}>
                {cost
                  ? '$' + cost + ' estimated to complete'
                  : 'All pieces in your closet'}
                {profile.budget > 0 && cost > profile.budget
                  ? ' · Over budget'
                  : ''}
              </Text>
            </View>
            <Save id={look.id} title={look.title} actions={actions} />
          </View>
          <Text style={b.tip}>{tipFor(look)}</Text>
          <View style={[s.row, { gap: 10 }]}>
            <View style={{ flex: 1 }}>
              <Button label="See outfit" onPress={open} />
            </View>
            <Pressable
              accessibilityRole="button"
              style={[s.row, b.alt]}
              onPress={() => move((index + 1) % outfits.length)}
            >
              <Shuffle color={ink} size={16} />
              <Text style={b.bold}>Next look</Text>
            </Pressable>
          </View>
          <Text style={b.caption}>
            {plus ? 'FORM+ preview' : 'Stylist preview'} · Sample styling and
            prices
          </Text>
        </View>
      </ScrollView>
    </View>
  )
}

function Chips({
  choices,
  current,
  select,
}: {
  choices: string[]
  current: string
  select: (v: string) => void
}) {
  return (
    <View style={[s.row, { gap: 7, flexWrap: 'wrap' }]}>
      {choices.map((value) => (
        <Pressable
          key={value}
          accessibilityRole="button"
          accessibilityState={{ selected: value === current }}
          style={[b.chip, value === current && b.selected]}
          onPress={() => select(value)}
        >
          <Text style={[b.chipText, value === current && { color: 'white' }]}>
            {value}
          </Text>
        </Pressable>
      ))}
    </View>
  )
}

function SearchBox({
  query,
  update,
  label,
}: {
  query: string
  update: (value: string) => void
  label: string
}) {
  return (
    <View style={[s.row, b.search]}>
      <Search size={19} color="#666" />
      <TextInput
        accessibilityLabel={label}
        style={b.input}
        placeholder={label}
        placeholderTextColor="#666"
        value={query}
        onChangeText={update}
        autoCorrect={false}
        returnKeyType="search"
      />
      {!!query && (
        <IconButton
          label="Clear search"
          onPress={() => update('')}
          icon={X}
          size={18}
        />
      )}
    </View>
  )
}

export function Explore({ profile, actions, owned, plus, swaps, plan }: Props) {
  const [query, search] = useState('')
  const [filter, choose] = useState('All looks')
  const matches = recommend(profile, owned, swaps).filter((look) => {
    const pieces = piecesFor(look, swaps[look.id])
    const text = [
      look.title,
      look.aesthetic,
      ...pieces.flatMap((item) => [
        item.name,
        item.brand,
        item.color,
        item.category,
      ]),
    ]
      .join(' ')
      .toLowerCase()
    if (
      !query
        .toLowerCase()
        .trim()
        .split(/\s+/)
        .every((term) => text.includes(term))
    )
      return false
    if (filter === 'In budget')
      return (
        !profile.budget ||
        estimate(look, owned, swaps[look.id]) <= profile.budget
      )
    if (filter === 'Uses my closet')
      return pieces.some((item) => owned.includes(item.id))
    return true
  })
  return (
    <View style={s.flex}>
      <View style={b.intro}>
        <Text accessibilityRole="header" style={s.heading}>
          Explore
        </Text>
        <SearchBox label="Search outfits" query={query} update={search} />
        <Chips
          choices={[
            'All looks',
            ...(profile.budget ? ['In budget'] : []),
            'Uses my closet',
          ]}
          current={filter}
          select={(value) => {
            if (!plus && value !== 'All looks') plan()
            else choose(value)
          }}
        />
      </View>
      <ScrollView
        key={query + filter}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {matches.length ? (
          <Grid items={matches} actions={actions} />
        ) : (
          <Empty
            title="No matching looks"
            body="Try a different filter or add more pieces to your closet."
            label="Show all looks"
            onPress={() => {
              search('')
              choose('All looks')
            }}
          />
        )}
      </ScrollView>
    </View>
  )
}

export function Closet({
  actions,
  owned,
  toggleOwned,
}: Pick<Props, 'actions' | 'owned'> & { toggleOwned: (id: string) => void }) {
  const [adding, edit] = useState(false)
  const [query, search] = useState('')
  const items = collection.filter((item) => owned.includes(item.id))
  const options = collection.filter((item) =>
    [item.name, item.brand, item.color, item.category]
      .join(' ')
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  )
  function done() {
    edit(false)
    search('')
  }
  return (
    <View style={s.flex}>
      <View style={b.intro}>
        <View style={[s.row, { justifyContent: 'space-between' }]}>
          <Text accessibilityRole="header" style={s.heading}>
            {adding ? 'Add pieces' : 'My closet'}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={adding ? 'Done' : 'Add pieces'}
            style={s.row}
            hitSlop={10}
            onPress={adding ? done : () => edit(true)}
          >
            {!adding && <Plus size={17} color={ink} />}
            <Text style={b.bold}>{adding ? 'Done' : 'Add pieces'}</Text>
          </Pressable>
        </View>
        {adding ? (
          <SearchBox
            label="Find a similar piece"
            query={query}
            update={search}
          />
        ) : null}
        <Text style={s.muted}>
          {adding
            ? 'Tap pieces like yours. Tap again to remove them.'
            : 'FORM leaves these pieces out of your outfit costs.'}
        </Text>
      </View>
      <ScrollView
        key={(adding ? 'edit' : 'mine') + query}
        keyboardShouldPersistTaps="handled"
      >
        {adding ? (
          <View style={s.grid}>
            {options.map((item) => (
              <Pressable
                accessibilityRole="checkbox"
                accessibilityLabel={item.name}
                accessibilityState={{ checked: owned.includes(item.id) }}
                key={item.id}
                style={s.tile}
                onPress={() => toggleOwned(item.id)}
              >
                <Image source={photo(item.image)} style={s.photo} />
                <View style={[b.check, owned.includes(item.id) && b.selected]}>
                  {owned.includes(item.id) && <Check size={15} color="white" />}
                </View>
                <Text style={b.piece}>{item.name}</Text>
              </Pressable>
            ))}
            {!options.length && (
              <Empty
                title="No pieces found"
                body="Try searching by color or category."
                label="Clear search"
                onPress={() => search('')}
              />
            )}
          </View>
        ) : items.length ? (
          <Grid items={items} actions={actions} />
        ) : (
          <View style={{ alignItems: 'center', paddingTop: 38 }}>
            <View style={[s.row, { gap: 4 }]}>
              {collection.slice(0, 3).map((item) => (
                <Image
                  source={photo(item.image)}
                  key={item.id}
                  style={{ width: 91, height: 98 }}
                />
              ))}
            </View>
            <View style={{ padding: 25, gap: 15, alignItems: 'center' }}>
              <Text style={s.subhead}>Start with what you own</Text>
              <Button label="Choose from examples" onPress={() => edit(true)} />
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  )
}

export function Saved({
  actions,
  explore,
}: Pick<Props, 'actions'> & { explore: () => void }) {
  const [tab, select] = useState('Outfits')
  const selected = (tab === 'Outfits' ? looks : collection).filter((item) =>
    actions.saved.includes(item.id),
  )
  return (
    <View style={s.flex}>
      <Text accessibilityRole="header" style={[s.heading, b.intro]}>
        Saved
      </Text>
      <Tabs options={['Outfits', 'Pieces']} selected={tab} change={select} />
      <ScrollView key={tab}>
        {selected.length ? (
          <Grid items={selected} actions={actions} />
        ) : (
          <Empty
            title={'No saved ' + tab.toLowerCase() + ' yet'}
            body="Tap the heart to come back to a favorite."
            label="Explore outfits"
            onPress={explore}
          />
        )}
      </ScrollView>
    </View>
  )
}

export function Preferences({
  profile,
  plus,
  retake,
  plan,
}: Pick<Props, 'profile' | 'plus' | 'plan'> & { retake: () => void }) {
  return (
    <ScrollView
      contentContainerStyle={{
        paddingHorizontal: 19,
        gap: 17,
        paddingTop: 17,
        paddingBottom: 36,
      }}
    >
      <Text accessibilityRole="header" style={s.heading}>
        Profile
      </Text>
      <View style={[s.row, { gap: 4 }]}>
        {looks
          .filter((x) => ['post-1', 'post-2', 'post-3'].includes(x.id))
          .map((look) => (
            <Image
              key={look.id}
              source={photo(look.image)}
              style={{ flex: 1, aspectRatio: 0.75 }}
            />
          ))}
      </View>
      <Text style={s.subhead}>Your style profile</Text>
      {[
        ['Style', profile.styles.join(', ') || 'Open to anything'],
        ['Occasion', profile.occasion],
        ['Budget', profile.budget ? 'Up to $' + profile.budget : 'No limit'],
      ].map(([key, value]) => (
        <View key={key} style={[s.row, b.setting]}>
          <Text style={s.muted}>{key}</Text>
          <Text style={[b.bold, { flex: 1, textAlign: 'right' }]}>{value}</Text>
        </View>
      ))}
      <Button label="Retake style survey" outline onPress={retake} />
      <Pressable
        accessibilityRole="button"
        onPress={plan}
        style={[s.row, b.plus]}
      >
        <View style={{ flex: 1, gap: 3 }}>
          <Text
            style={{
              fontSize: 21,
              fontWeight: '800',
              letterSpacing: -0.6,
              color: 'white',
            }}
          >
            FORM+
          </Text>
          <Text style={{ color: 'white', fontSize: 14 }}>
            {plus
              ? 'Preview active · Manage'
              : 'Preview the AI stylist · $5 / month'}
          </Text>
        </View>
        {plus ? (
          <ChevronRight size={20} color="white" />
        ) : (
          <ArrowRight size={20} color="white" />
        )}
      </Pressable>
      <Text style={s.muted}>
        Your profile stays on this device. Recommendations use sample outfits
        and local rules. Prices are examples.
      </Text>
    </ScrollView>
  )
}

const b = StyleSheet.create({
  header: {
    height: 51,
    justifyContent: 'space-between',
    paddingHorizontal: 17,
  },
  mini: { fontSize: 15, fontWeight: '800', letterSpacing: -0.5, color: ink },
  title: { fontSize: 21, fontWeight: '700', color: ink, letterSpacing: -0.75 },
  tip: { fontSize: 15, lineHeight: 21, letterSpacing: -0.1, color: '#363636' },
  note: { gap: 12, paddingHorizontal: 17, paddingTop: 14, paddingBottom: 4 },
  meta: { fontSize: 13, color: '#626262' },
  board: { width: '100%', aspectRatio: 1.02, flexDirection: 'row', gap: 3 },
  mark: {
    position: 'absolute',
    right: 4,
    top: 4,
    backgroundColor: ink,
    padding: 3,
    borderRadius: 10,
  },
  caption: { color: '#6a6a6a', fontSize: 12, textAlign: 'center' },
  alt: {
    borderWidth: 1,
    borderColor: ink,
    paddingHorizontal: 17,
    height: 49,
    gap: 7,
    borderRadius: 3,
  },
  bold: { fontSize: 15, fontWeight: '600', letterSpacing: -0.2, color: ink },
  chip: {
    minHeight: 35,
    paddingHorizontal: 13,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#d5d5d5',
    justifyContent: 'center',
  },
  chipText: {
    fontSize: 14,
    fontWeight: '500',
    color: ink,
    letterSpacing: -0.15,
  },
  selected: { backgroundColor: ink, borderColor: ink },
  intro: { gap: 13, paddingHorizontal: 16, paddingVertical: 16 },
  search: {
    gap: 7,
    backgroundColor: '#f2f2f2',
    paddingHorizontal: 11,
    borderRadius: 4,
    minHeight: 43,
  },
  input: { flex: 1, height: 42, color: ink, fontSize: 15, outlineWidth: 0 },
  piece: {
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '600',
    padding: 11,
    color: ink,
  },
  check: {
    position: 'absolute',
    right: 10,
    top: 9,
    backgroundColor: 'white',
    width: 26,
    height: 26,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#ccc',
    justifyContent: 'center',
    alignItems: 'center',
  },
  setting: {
    paddingBottom: 13,
    gap: 24,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: line,
  },
  plus: { padding: 20, backgroundColor: ink, borderRadius: 4 },
})
