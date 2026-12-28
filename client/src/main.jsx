import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './fonts.css'
import './index.css'
import App from './App.jsx'
import { preloadInitialView, warmNextViews } from './route-views'
import { parseCurrentLocation } from './utils/routing'
import { applyReaderFontToDocument, getInitialReaderFont } from './hooks/useReaderFont'

// Apply reader font preference to <html> before React mount
applyReaderFontToDocument(getInitialReaderFont())

async function mount() {
  // Keep the prerendered page visible until its own code is ready. Mounting a
  // lazy fallback first would erase the page and cause a second layout shift.
  const initialRoute = parseCurrentLocation()
  const initialViews = await preloadInitialView(initialRoute.view)
  // If the first data has already arrived, start with it instead of a skeleton.
  const early = document.earlyRows
  if (early) await Promise.race([early.rows.then(rows => { early.ready = rows }), new Promise(done => setTimeout(done))])
  // On Home the first letters are painted as plain text (see prerender.mjs).
  // Starting React blocks the page for a while on a slow phone, so show those
  // letters first. A slow or failed feed holds the app back 300 ms at most.
  if (initialRoute.view === 'home' && document.homeFeed) {
    await Promise.race([document.homeFeed, new Promise(done => setTimeout(done, 300))])
    if (!document.hidden) await new Promise(done => requestAnimationFrame(() => setTimeout(done)))
  }
  const root = document.getElementById('root')
  const app = (
    <StrictMode>
      <App initialViews={initialViews} initialRoute={initialRoute} />
    </StrictMode>
  )
  // Detail, search and admin rewrites may receive another route's HTML.
  if (root.dataset.view === initialRoute.view && !initialRoute.query &&
      (initialRoute.view === 'home' || initialViews[initialRoute.view])) {
    hydrateRoot(root, app)
  } else {
    createRoot(root).render(app)
  }
  warmNextViews()
}
void mount()
