import { useEffect, useRef } from 'react'
import GoldenButterfly from './GoldenButterfly.jsx'

const HOW_IT_WORKS_STEPS = [
  {
    num: '01',
    title: 'Open Camera & Choose Lens',
    desc: 'Allow browser camera access — all photos stay strictly on your device. Switch between front and back cameras on supported phones, tablets, and multi-cam desktops.',
    bg: '#ffffff',
    span: 'lg:col-span-3',
  },
  {
    num: '02',
    title: 'Pick Filter & Countdown',
    desc: 'Start with Natural light or pick from curated 90s and film moods, fine-tune light, contrast, saturation & sharpness, and select Instant or timed countdown.',
    bg: '#fdeef4',
    span: 'lg:col-span-3',
  },
  {
    num: '03',
    title: 'Snap or Upload Photos',
    desc: 'Take 1 to 4 shots one by one or in sequence, or upload photos from your gallery — auto-cropped to 4:3 with zero stretching.',
    bg: '#eef4fd',
    span: 'lg:col-span-2',
  },
  {
    num: '04',
    title: 'Design Your Strip',
    desc: 'Switch between a classic 1-column strip or 2×2 card, then customize frame borders, backgrounds, spacing, and captions.',
    bg: '#fefbe8',
    span: 'lg:col-span-2',
  },
  {
    num: '05',
    title: 'Place & Tune Stickers',
    desc: 'Add stickers onto your layout, drag them anywhere, and resize or rotate each one to match your composition.',
    bg: '#edf7ef',
    span: 'lg:col-span-2',
  },
  {
    num: '06',
    title: 'Save HD PNG or Print Cut Sheets',
    desc: 'Export a lossless high-resolution PNG for sharp zooming and sharing, or open Print Your Memories to arrange multiple strips on A4, Letter, 4×6, or 5×7 paper with dashed cut guides.',
    bg: '#f7f1e6',
    span: 'sm:col-span-2 lg:col-span-6',
    isFinal: true,
  },
]

export default function EntryPage({ navigate, bw, showSteps, onOpenSteps, onCloseSteps }) {
  const landingRef = useRef(null)
  const perchRef = useRef(null)
  const autoOpenedRef = useRef(false)
  const filter = bw ? 'grayscale(1) contrast(1.15)' : 'none'

  // Auto-open How It Works once for first-time visitors on the landing page only
  useEffect(() => {
    if (autoOpenedRef.current) return
    autoOpenedRef.current = true
    try {
      if (!window.localStorage.getItem('pico_how_it_works_seen_v1')) {
        onOpenSteps()
      }
    } catch {
      // Ignore storage access errors in restricted browsing contexts
    }
  }, [onOpenSteps])

  // Allow Escape key to dismiss the How It Works modal
  useEffect(() => {
    if (!showSteps) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onCloseSteps()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [showSteps, onCloseSteps])

  return (
    <main
      ref={landingRef}
      className="pico-entry-main relative w-full flex flex-col items-center justify-start px-4 pt-1 sm:pt-3 pb-4 sm:pb-6 overflow-x-hidden"
      style={{
        filter,
        fontFamily: "'Outfit', 'Plus Jakarta Sans', system-ui, sans-serif",
      }}
    >
      {/* Realistic Autonomous Flying Golden Butterfly (roams full page & perches on tip of "y") */}
      <GoldenButterfly containerRef={landingRef} perchRef={perchRef} />

      {/* ════════════════════════════════════════════════════════════════
          TOP-CENTERED HEADER STACK — PICO FIRST, THEN TAGLINE (CLEAR OF COFFEE)
         ════════════════════════════════════════════════════════════════ */}
      <header className="relative z-20 w-full flex flex-col items-center text-center pt-2 sm:pt-5 pb-2 px-2 sm:px-6 mb-auto select-none">
        <h1 className="pico-hero-wordmark text-center m-0">
          PICO
        </h1>
        <p className="pico-hero-tagline text-center mx-auto mt-2 sm:mt-3 m-0">
          Every shot captures a stor<span ref={perchRef} className="inline">y</span>.
        </p>
      </header>

      {/* Clean Minimal Frosted Rose Footer Pill */}
      <footer className="relative z-20 mt-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#fde8ef]/86 backdrop-blur-md border border-[#9d174d]/25 text-xs font-semibold text-[#4a152b] shadow-[0_6px_20px_rgba(74,21,43,0.16)]">
        <span>Free &amp; Private in Browser</span>
        <span>·</span>
        <button
          type="button"
          onClick={() => navigate('developer')}
          className="underline font-bold hover:text-[#be185d] cursor-pointer bg-transparent border-none p-0 text-xs text-[#4a152b]"
        >
          About PICO
        </button>
      </footer>

      {/* ════════════════════════════════════════════════════════════════
          REVAMPED HOW IT WORKS — CLEAN BENTO CARD FLOW (ZERO EMOJIS)
         ════════════════════════════════════════════════════════════════ */}
      {showSteps && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-[2px] flex items-center justify-center z-50 p-3 sm:p-5"
          onClick={onCloseSteps}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="How PICO Works"
            className="bg-[#faf8f3] border-[3.5px] border-ink rounded-2xl max-w-[820px] w-full max-h-[90dvh] flex flex-col overflow-hidden animate-pop"
            style={{
              boxShadow: '8px 8px 0 #111111',
              fontFamily: "'Outfit', 'Plus Jakarta Sans', system-ui, sans-serif",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 bg-white border-b-[3px] border-ink shrink-0">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#111111] m-0 leading-tight">
                  How PICO Works
                </h2>
                <p className="text-xs sm:text-[13px] font-medium text-[#555555] m-0 mt-0.5">
                  Simple 6-step flow from live camera capture to ready-to-cut photo sheets
                </p>
              </div>

              <button
                type="button"
                onClick={onCloseSteps}
                className="pico-btn pico-btn-sm pico-btn-icon w-8 h-8 !min-h-0 !p-0 shrink-0"
                aria-label="Close How It Works"
              >
                ✕
              </button>
            </div>

            {/* Bento Grid Step Flow */}
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5 sm:gap-4">
                {HOW_IT_WORKS_STEPS.map((item, idx) => (
                  <article
                    key={item.num}
                    className={`bento-card p-4 sm:p-5 flex flex-col justify-between gap-2.5 ${item.span}`}
                    style={{
                      backgroundColor: item.bg,
                      borderRadius: 14,
                      boxShadow: '4px 4px 0 #111111',
                      animationDelay: `${idx * 45}ms`,
                    }}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="inline-block px-2.5 py-0.5 bg-[#111111] text-white text-[11px] font-extrabold tracking-widest">
                          STEP {item.num}
                        </span>
                        {!item.isFinal ? (
                          <span className="text-xs font-extrabold text-[#555555]" aria-hidden="true">
                            NEXT →
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 bg-[#FFDD00] border border-[#111111] text-[#111111] text-[10px] font-extrabold uppercase tracking-wider">
                            READY TO PRINT
                          </span>
                        )}
                      </div>

                      <h3 className="text-[15px] sm:text-base font-extrabold text-[#111111] leading-snug m-0">
                        {item.title}
                      </h3>

                      <p className="mt-1.5 text-[13px] sm:text-[13.5px] font-medium leading-[1.6] text-[#2b2b2b] m-0">
                        {item.desc}
                      </p>
                    </div>

                    {item.isFinal && (
                      <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t-2 border-[#111111]/10">
                        <span className="text-xs font-bold text-[#444444]">
                          Zero sign-up required — runs locally in your browser.
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            onCloseSteps()
                            navigate('booth')
                          }}
                          className="pico-btn pico-btn-sm"
                        >
                          <span>OPEN BOOTH →</span>
                        </button>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
