import { useState, useEffect } from 'react'
import Header from './components/Header.jsx'
import EntryPage from './components/EntryPage.jsx'
import BoothPage from './components/BoothPage.jsx'
import StudioPage from './components/StudioPage.jsx'
import DeveloperPage from './components/DeveloperPage.jsx'
import { applyRouteSEO } from './utils/seo.js'

// Decorative halftone + star background, or full-bleed cozy photo on entry
function Background({ page, bw }) {
  if (page === 'entry') {
    return (
      <div
        className="fixed inset-0 -z-10 overflow-hidden pointer-events-none"
        style={{ filter: bw ? 'grayscale(1) contrast(1.15)' : 'none' }}
        aria-hidden="true"
      >
        <picture className="absolute inset-0 block w-full h-full">
          <source media="(max-width: 639px)" srcSet="/hero-banner-mobile.jpg" />
          <source media="(max-width: 1023px)" srcSet="/hero-banner-tablet.jpg" />
          <img
            src="/hero-banner.jpg"
            alt=""
            className="w-full h-full object-cover object-bottom sm:object-[50%_78%] lg:object-center scale-[1.01]"
          />
        </picture>
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(17,17,17,0.08) 0%, rgba(17,17,17,0.18) 48%, rgba(17,17,17,0.42) 100%)',
          }}
        />
      </div>
    )
  }

  if (page === 'developer') {
    return (
      <div
        className="fixed inset-0 -z-10 overflow-hidden pointer-events-none"
        style={{ filter: bw ? 'grayscale(1) contrast(1.15)' : 'none' }}
        aria-hidden="true"
      >
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-[1.02]"
          style={{ backgroundImage: 'url(/dev-bg.jpg)' }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(250,248,243,0.42) 0%, rgba(250,248,243,0.28) 55%, rgba(250,248,243,0.48) 100%)',
          }}
        />
      </div>
    )
  }

  return (
    <div
      className="fixed inset-0 -z-10"
      style={{
        backgroundColor: '#faf8f3',
        backgroundImage: 'radial-gradient(circle, #c5bda8 0.7px, transparent 0.7px)',
        backgroundSize: '14px 14px',
      }}
    />
  )
}

// Decorative corner accents
function CornerStars() {
  const positions = [
    { top: '7%',  left: '2%',  size: 18, delay: '0s'    },
    { top: '10%', right: '3%', size: 24, delay: '-3s'   },
    { top: '45%', left: '1%',  size: 13, delay: '-6s'   },
    { top: '70%', right: '2%', size: 20, delay: '-1.5s' },
    { top: '88%', left: '4%',  size: 15, delay: '-4.5s' },
    { top: '30%', right: '1.5%', size: 10, delay: '-2s' },
  ]
  return (
    <>
      {positions.map((p, i) => (
        <div
          key={i}
          className="fixed pointer-events-none opacity-20"
          style={{
            ...p,
            width: p.size,
            height: p.size,
            animation: `spinStar 12s linear ${p.delay} infinite`,
            zIndex: 0,
          }}
        >
          <svg viewBox="0 0 24 24" fill="#111" width="100%" height="100%">
            <polygon points="12,2 15,9 22,9 16,14 18,21 12,16 6,21 8,14 2,9 9,9" />
          </svg>
        </div>
      ))}
      <style>{`@keyframes spinStar { from{ transform: rotate(0); } to{ transform: rotate(360deg); } }`}</style>
    </>
  )
}

// Page transition wrapper (pure opacity fade so no transform breaks fixed/sticky descendants)
function PageTransition({ children, animKey }) {
  return (
    <div
      key={animKey}
      style={{ animation: 'pageIn 0.32s cubic-bezier(.25,.8,.25,1) both' }}
    >
      {children}
      <style>{`@keyframes pageIn { from{ opacity:0; } to{ opacity:1; } }`}</style>
    </div>
  )
}

const VALID_PAGES = new Set(['entry', 'booth', 'studio', 'developer'])

function getPageFromLocation() {
  const hashRoute = window.location.hash.replace(/^#\/?/, '').toLowerCase()
  if (VALID_PAGES.has(hashRoute)) return hashRoute
  const pathRoute = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase()
  if (VALID_PAGES.has(pathRoute)) return pathRoute
  return 'entry'
}

export default function App() {
  const [page, setPage]   = useState(getPageFromLocation)
  const [animKey, setAnimKey] = useState(0)
  const [bw, setBw]       = useState(false)
  // Auto-open How It Works on every fresh load / reload starting from the title screen only
  const [showHowItWorks, setShowHowItWorks] = useState(() => getPageFromLocation() === 'entry')

  const closeHowItWorks = () => {
    setShowHowItWorks(false)
  }

  const navigate = (p) => {
    const target = VALID_PAGES.has(p) ? p : 'entry'
    if (target !== 'entry') {
      setShowHowItWorks(false)
    }
    setAnimKey(k => k + 1)
    setPage(target)
    const nextUrl = target === 'entry' ? '/' : `/${target}`
    if (window.location.pathname !== nextUrl || window.location.hash) {
      window.history.pushState({ page: target }, '', nextUrl)
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  useEffect(() => {
    applyRouteSEO(page)
  }, [page])

  useEffect(() => {
    const onRouteChange = () => {
      const nextPage = getPageFromLocation()
      if (nextPage !== 'entry') setShowHowItWorks(false)
      setAnimKey(k => k + 1)
      setPage(nextPage)
    }
    window.addEventListener('popstate', onRouteChange)
    window.addEventListener('hashchange', onRouteChange)
    return () => {
      window.removeEventListener('popstate', onRouteChange)
      window.removeEventListener('hashchange', onRouteChange)
    }
  }, [])

  // Keyboard shortcut: B for B&W toggle
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'b' && !e.ctrlKey && !e.metaKey && e.target.tagName !== 'INPUT') {
        setBw(prev => !prev)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      <Background page={page} bw={bw} />
      {page !== 'entry' && <CornerStars />}

      <div className="relative z-10 min-h-screen">
        <Header
          page={page}
          navigate={navigate}
          onOpenHowItWorks={() => setShowHowItWorks(true)}
          showHowItWorks={page === 'entry' && showHowItWorks}
        />

        <PageTransition animKey={animKey}>
          {page === 'entry' && (
            <EntryPage
              navigate={navigate}
              bw={bw}
              showSteps={showHowItWorks}
              onCloseSteps={closeHowItWorks}
            />
          )}
          {page === 'booth'     && <BoothPage     navigate={navigate} bw={bw} />}
          {page === 'studio'    && <StudioPage    navigate={navigate} bw={bw} />}
          {page === 'developer' && <DeveloperPage navigate={navigate} />}
        </PageTransition>
      </div>
    </>
  )
}
