import { useState } from 'react'
import Bunny from './Bunny.jsx'
import { Star } from './UI.jsx'

const FEATURES = [
  { icon: '📷', title: 'Live Camera Booth', desc: 'Snap 4 photos with countdown, filters & adjustments — just like a real photobooth!' },
  { icon: '🎨', title: 'Filter Magic', desc: 'B&W, Manga, Vintage, Dreamy, Sketch, Rosé — toggle global colour mode too!' },
  { icon: '🎞', title: 'Strip Studio', desc: 'Arrange your shots into a gorgeous strip with custom frames, text & backgrounds.' },
  { icon: '✨', title: 'Drag Stickers', desc: 'Place cute emoji stickers anywhere on the strip. Resize & rotate each one!' },
  { icon: '⬆', title: 'Upload Your Pics', desc: 'Already have photos? Drop them in and go straight to the studio.' },
  { icon: '⬇', title: 'Download Strip', desc: 'Save your strip as a high-quality JPEG to share with everyone you love ♡' },
]

const HOW_IT_WORKS = [
  { step: 1, title: 'Open the booth', desc: 'Grant camera access — nothing is stored.' },
  { step: 2, title: 'Pick your vibe', desc: 'Choose filters like B&W, Manga, Vintage, etc.' },
  { step: 3, title: 'Strike a pose & snap', desc: 'Take up to 4 shots with countdown.' },
  { step: 4, title: 'Customise in Studio', desc: 'Arrange photos, frames & text.' },
  { step: 5, title: 'Decorate with stickers', desc: 'Drag, resize & rotate stickers.' },
  { step: 6, title: 'Download & share ♡', desc: 'Save and share your strip.' },
]

export default function EntryPage({ navigate, bw }) {
  const [hovered, setHovered] = useState(null)
  const [showSteps, setShowSteps] = useState(false)

  const filter = bw ? 'grayscale(1) contrast(1.15)' : 'none'

  return (
    <main className="min-h-[calc(100dvh-90px)] flex flex-col items-center justify-start px-4 sm:px-6 pt-8 sm:pt-10 pb-8 relative overflow-hidden" style={{ filter }}>

      {/* Stars */}
      <Star style={{ width: 20, height: 20, top: '8%', left: '4%' }} />
      <Star style={{ width: 28, height: 28, top: '12%', right: '6%' }} />

      {/* HERO */}
      <section className="text-center mb-8 flex flex-col items-center">

        {/* Bunny centered */}
        <div className="flex justify-center items-center mb-2">
          <Bunny size={96} wiggle />
        </div>

        {/* Title */}
        <h1 className="hero-title font-bangers text-[3.5rem] tracking-[6px] leading-none m-0">
          PICO
        </h1>

        <p className="hero-subtitle font-bangers text-[1.6rem] tracking-[5px] text-ink3 mb-2 m-0">
          PHOTOBOOTH STUDIO
        </p>

        <p className="font-caveat text-lg text-ink3 mb-5 m-0">
          snap ✦ create ✦ share ♡
        </p>

        {/* ENTER BUTTON */}
        <button
          type="button"
          onClick={() => navigate('booth')}
          className="pico-btn pico-btn-lg"
        >
          <span>📷 ENTER BOOTH</span>
        </button>

        {/* MORE / STEPS BUTTON */}
        <button
          type="button"
          onClick={() => setShowSteps(true)}
          className="pico-btn pico-btn-sm mt-4"
        >
          <span>✦ MORE INFO</span>
        </button>
      </section>

      {/* FEATURES */}
      <section
        aria-label="Photobooth Features"
        className="grid gap-3 w-full max-w-4xl mt-6"
        style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}
      >
        {FEATURES.map((f, i) => (
          <article
            key={i}
            className="border-[3px] border-ink p-4 bg-white"
            style={{
              boxShadow: hovered === i ? '6px 6px 0 #111' : '4px 4px 0 #111',
              transform: hovered === i ? 'translate(-2px,-2px)' : 'none',
              borderRadius: 6,
            }}
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
          >
            <div className="text-2xl mb-1" aria-hidden="true">{f.icon}</div>
            <h2 className="font-bangers text-sm m-0">{f.title}</h2>
            <p className="font-caveat text-xs text-ink3 m-0 mt-0.5">{f.desc}</p>
          </article>
        ))}
      </section>

      {/* FOOTER */}
      <footer className="mt-6 text-xs font-caveat text-ink3 text-center">
        made with ♡ — PICO
      </footer>

      {/* MODAL */}
      {showSteps && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4"
          onClick={() => setShowSteps(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="How PICO works"
            className="bg-white border-[4px] border-ink p-4 sm:p-5 max-w-lg w-full relative max-h-[88dvh] flex flex-col"
            style={{
              boxShadow: '8px 8px 0 #111',
              borderRadius: 10,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close */}
            <button
              type="button"
              onClick={() => setShowSteps(false)}
              className="pico-btn pico-btn-sm pico-btn-icon !absolute right-3.5 top-3 w-8 h-8 !min-h-0 !p-0"
              aria-label="Close"
            >
              ✕
            </button>

            <div className="font-bangers text-lg mb-3 text-center">
              HOW IT WORKS ✦
            </div>

            <div className="flex flex-col gap-3 flex-1 overflow-y-auto pr-1">
              {HOW_IT_WORKS.map((step) => (
                <div
                  key={step.step}
                  className="border-[3px] border-ink p-3"
                  style={{
                    boxShadow: '4px 4px 0 #111',
                    borderRadius: 6,
                  }}
                >
                  <div className="font-bangers text-sm">
                    {step.step}. {step.title}
                  </div>
                  <div className="font-caveat text-xs text-ink3">
                    {step.desc}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  )
}