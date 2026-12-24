import type { ReactNode } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'

// Native iPhones supply their own status bar and home indicator.
export default function Phone({ children }: { children: ReactNode }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
      {children}
    </SafeAreaView>
  )
}
