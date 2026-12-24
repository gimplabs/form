import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/dm-sans'
import './stylist-site.css'
import StylistSite from './StylistSite.tsx'
import { PhoneSetup } from './PhoneSetup.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {window.location.pathname === '/phone' ? <PhoneSetup /> : <StylistSite />}
  </StrictMode>,
)
