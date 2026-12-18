import { useState } from 'react'
import Bunny from './Bunny.jsx'

function PICOStamps() {
  return (
    <div className="dev-stamps flex items-center justify-center shrink-0 py-3 px-2 select-none" aria-hidden="true">
      {/* Left Stamp — CAFÉ */}
      <div
        className="w-[84px] h-[94px] bg-white rounded-xl border border-black/10 p-2 flex flex-col items-center justify-between transition-transform duration-300 hover:-translate-y-2 hover:rotate-[-3deg] z-10 -mr-3"
        style={{
          transform: 'rotate(-9deg)',
          boxShadow: '0 6px 18px rgba(17,17,17,0.08)',
        }}
      >
        <div className="w-[54px] h-[54px] rounded-full border-[2px] border-[#be123c]/80 flex flex-col items-center justify-center text-[#be123c] relative">
          <div className="w-[46px] h-[46px] rounded-full border border-dashed border-[#be123c]/50 flex flex-col items-center justify-center">
            <span className="text-[8px] font-extrabold tracking-widest leading-none mb-0.5">CAFÉ</span>
            <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
              <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
              <line x1="6" y1="2" x2="6" y2="4" />
              <line x1="10" y1="2" x2="10" y2="4" />
              <line x1="14" y1="2" x2="14" y2="4" />
            </svg>
          </div>
        </div>
        <span className="text-[8px] font-semibold tracking-wider text-[#999]">01.12.26</span>
      </div>

      {/* Center Stamp — PICO Bunny */}
      <div
        className="w-[92px] h-[102px] bg-white rounded-xl border border-black/12 p-2.5 flex flex-col items-center justify-between transition-transform duration-300 hover:-translate-y-2.5 hover:scale-105 z-20"
        style={{
          transform: 'rotate(2deg)',
          boxShadow: '0 10px 26px rgba(17,17,17,0.12)',
        }}
      >
        <div className="w-[60px] h-[60px] rounded-full border-[2px] border-[#e11d48]/85 flex flex-col items-center justify-center text-[#e11d48]">
          <div className="w-[52px] h-[52px] rounded-full border border-[#e11d48]/35 flex flex-col items-center justify-center">
            <span className="text-[8.5px] font-extrabold tracking-widest leading-none mb-0.5">PICO</span>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 10 C8 4, 10.5 2.5, 11.5 9" />
              <path d="M15 10 C16 4, 13.5 2.5, 12.5 9" />
              <ellipse cx="12" cy="14" rx="5.5" ry="4.8" />
              <circle cx="10.2" cy="13.5" r="0.8" fill="currentColor" stroke="none" />
              <circle cx="13.8" cy="13.5" r="0.8" fill="currentColor" stroke="none" />
              <path d="M11 15.5 Q12 16.4 13 15.5" />
            </svg>
          </div>
        </div>
        <span className="text-[8.5px] font-bold tracking-wider text-[#777]">4-CUT · ✦</span>
      </div>

      {/* Right Stamp — LOCAL 24/7 */}
      <div
        className="w-[84px] h-[94px] bg-white rounded-xl border border-black/10 p-2 flex flex-col items-center justify-between transition-transform duration-300 hover:-translate-y-2 hover:rotate-[5deg] z-10 -ml-3"
        style={{
          transform: 'rotate(9deg)',
          boxShadow: '0 6px 18px rgba(17,17,17,0.08)',
        }}
      >
        <div className="w-[54px] h-[54px] rounded-full border-[2px] border-[#4338ca]/80 flex flex-col items-center justify-center text-[#4338ca]">
          <div className="w-[46px] h-[46px] rounded-full border border-dashed border-[#4338ca]/45 flex flex-col items-center justify-center">
            <span className="text-[7px] font-extrabold tracking-wider leading-none mb-0.5">24 / 7</span>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
              <circle cx="12" cy="13" r="3.5" />
            </svg>
          </div>
        </div>
        <span className="text-[8px] font-semibold tracking-wider text-[#999]">LOCAL · 100%</span>
      </div>
    </div>
  )
}

const JOURNEY_STEPS = [
  {
    step: '01',
    tag: 'SPARK',
    title: 'Asian Booth Culture',
    desc: 'Inspired by Asian photobooth culture — why not have that 4-cut magic in your hand or at home 24/7?',
    bg: '#ffffff',
  },
  {
    step: '02',
    tag: 'PRIVACY',
    title: 'Zero Backend Saved',
    desc: 'No servers, no accounts, no data privacy worries — whatever you click stays strictly with you.',
    bg: '#fdeef4',
  },
  {
    step: '03',
    tag: 'STUDIO',
    title: 'Just Click & Style',
    desc: 'No boundaries: pick film moods, Queen ♥ cards, and official emojis in seconds.',
    bg: '#eef4fd',
  },
  {
    step: '04',
    tag: 'DONE',
    title: 'HD Save & Print',
    desc: 'Export lossless PNGs or print A4/4×6 cut sheets anytime — just click and it’s done.',
    bg: '#fefbe8',
  },
]

export default function DeveloperPage({ navigate }) {
  const [imgError, setImgError] = useState(false)

  return (
    <main className="max-w-[1260px] mx-auto px-3 sm:px-6 py-3 sm:py-4 lg:min-h-[calc(100dvh-76px)] flex flex-col justify-center">
      <div
        className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch"
        style={{ fontFamily: "'Outfit', 'Plus Jakarta Sans', system-ui, sans-serif" }}
      >
        {/* LEFT COLUMN — About PICO + Build Journey */}
        <div className="lg:col-span-8 flex flex-col gap-3.5">
          {/* Hero Story Card */}
          <article
            className="bg-white/95 backdrop-blur-sm rounded-2xl border-[2.5px] border-ink p-4 sm:p-5 flex flex-col justify-between gap-2.5"
            style={{ boxShadow: '6px 6px 0px #111111' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[2px] uppercase text-[#777] mb-0.5">
                  <span>✦</span>
                  <span>BEHIND THE BOOTH</span>
                </div>

                <h1 className="text-[1.75rem] sm:text-[2.15rem] font-extrabold tracking-tight text-[#111111] leading-[1.06] m-0">
                  About{' '}
                  <span className="relative inline-block pb-1">
                    PICO
                    <svg
                      viewBox="0 0 120 12"
                      fill="none"
                      className="absolute left-0 -bottom-0.5 w-full h-[8px] pointer-events-none"
                      preserveAspectRatio="none"
                    >
                      <path
                        d="M2 7.5 C 34 2.5, 86 2.5, 118 6.8"
                        stroke="#F59E0B"
                        strokeWidth="4.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </h1>
              </div>

              <PICOStamps />
            </div>

            <p className="text-[13px] sm:text-[14px] leading-[1.52] text-[#2b2b2b] m-0">
              Inspired by Asian photobooth culture, PICO brings that 4-cut keepsake experience into your hands 24/7 —
              at home or on the go, with zero boundaries, zero backend storage, and complete privacy.
            </p>

            <div className="bg-[#faf8f3] border border-black/10 rounded-xl px-3.5 py-2.5">
              <blockquote className="text-[12.5px] sm:text-[13px] italic leading-[1.48] text-[#3a3a3a] m-0">
                “I loved the photobooth culture across Asian cities and thought — why not have it in your hand or at home 24/7? Just click and it’s done, with nothing saved by me and whatever you click staying strictly yours.”
              </blockquote>
              <div className="mt-1 text-[11px] font-bold text-[#666]">
                — Apoorv Mehrotra, Creator of PICO
              </div>
            </div>
          </article>

          {/* The Journey Bento Card */}
          <section
            className="flex-1 bg-[#faf8f3]/95 backdrop-blur-sm rounded-2xl border-[2.5px] border-ink p-4 sm:p-4.5 flex flex-col justify-between gap-2.5"
            style={{ boxShadow: '6px 6px 0px #111111' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-[10.5px] font-extrabold tracking-[1.8px] uppercase text-[#111]">
                <span>✦</span>
                <span>THE JOURNEY — FROM SPARK TO STUDIO</span>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-ink/20 text-[#444]">
                100% Client-Side
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {JOURNEY_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-xl border-2 border-ink p-2.5 flex flex-col justify-between gap-1 transition-transform duration-150 hover:-translate-y-0.5"
                  style={{ background: item.bg, boxShadow: '2.5px 2.5px 0px #111111' }}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-bangers text-xs tracking-wider text-ink">{item.step}</span>
                    <span className="text-[8.5px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded bg-ink text-white">
                      {item.tag}
                    </span>
                  </div>
                  <div className="text-[11.5px] font-extrabold text-ink leading-snug">{item.title}</div>
                  <p className="text-[10.5px] leading-[1.35] text-[#444] m-0">{item.desc}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-black/10 text-[11.5px] text-[#444]">
              <span>✦ Built for 24/7 memories · No boundaries, no sign-up</span>
              <span className="font-semibold text-[#111]">Zero Backend · Stays on Your Device</span>
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN — Sleek Portrait Creator Card + Ready-to-Snap CTA */}
        <div className="lg:col-span-4 flex flex-col items-center justify-between gap-3.5">
          {/* Creator Profile Card — True Portrait Card Proportions */}
          <section
            className="w-full max-w-[335px] mx-auto flex-1 bg-white/95 backdrop-blur-sm border-[2.5px] border-ink rounded-[26px] p-3 flex flex-col justify-between"
            style={{ boxShadow: '6px 6px 0px #111111' }}
          >
            {/* Rounded Cover Banner (clean, no unnecessary buttons) */}
            <div className="relative w-full h-28 sm:h-32 rounded-[18px] overflow-hidden border border-ink/15">
              <div
                className="absolute inset-0 bg-cover bg-center scale-105"
                style={{ backgroundImage: 'url(/dev-bg.jpg)' }}
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(255,255,255,0.08) 0%, rgba(250,248,243,0.35) 100%)',
                }}
              />
            </div>

            {/* Overlapping Big Circular Avatar with Rainbow Gradient Ring + Name & Bio */}
            <div className="relative z-10 px-3 -mt-14 flex flex-col items-center text-center">
              <div
                className="p-[3.5px] rounded-full shadow-[0_8px_22px_rgba(17,17,17,0.18)] transition-transform duration-300 hover:scale-105"
                style={{
                  background: 'conic-gradient(#f43f5e, #f59e0b, #22c55e, #3b82f6, #a855f7, #f43f5e)',
                }}
              >
                <div className="p-[3px] rounded-full bg-white">
                  {!imgError ? (
                    <img
                      src="https://avatars.githubusercontent.com/u/142567279?v=4"
                      alt="Apoorv Mehrotra"
                      onError={() => setImgError(true)}
                      className="w-28 h-28 sm:w-[122px] sm:h-[122px] rounded-full object-cover block"
                    />
                  ) : (
                    <div className="w-28 h-28 sm:w-[122px] sm:h-[122px] rounded-full bg-[#f7f1e6] flex items-center justify-center font-extrabold text-3xl text-[#111111]">
                      AM
                    </div>
                  )}
                </div>
              </div>

              <h2 className="mt-2.5 text-xl sm:text-[22px] font-extrabold text-[#111111] tracking-tight m-0 leading-tight">
                Apoorv Mehrotra
              </h2>

              <p className="mt-1.5 text-[12.5px] sm:text-[13px] text-[#555] leading-relaxed max-w-[300px] m-0">
                Builder &amp; AIML enthusiast who loves crafting joyful, human-centered things for people.
              </p>
            </div>

            {/* Soft Rounded 3-Column Highlights Box */}
            <div className="mx-1 mt-3 bg-[#f7f5f0] border border-ink/10 rounded-2xl py-2.5 px-2 grid grid-cols-3 divide-x divide-ink/10 text-center">
              <div className="px-1.5">
                <div className="text-[12.5px] sm:text-[13px] font-extrabold text-[#111] leading-tight">Full-Stack</div>
                <div className="text-[10px] font-medium text-[#777] mt-0.5">AI &amp; Web</div>
              </div>
              <div className="px-1.5">
                <div className="text-[12.5px] sm:text-[13px] font-extrabold text-[#111] leading-tight">Craft-First</div>
                <div className="text-[10px] font-medium text-[#777] mt-0.5">Design &amp; UX</div>
              </div>
              <div className="px-1.5">
                <div className="text-[12px] sm:text-[12.5px] font-extrabold text-[#111] leading-tight truncate">@programmerbeast</div>
                <div className="text-[10px] font-medium text-[#777] mt-0.5">Creator</div>
              </div>
            </div>

            {/* Minimalist Social Icons Row */}
            <div className="pt-2.5 pb-1 flex items-center justify-center gap-5">
              <a
                href="https://www.linkedin.com/in/apoorv-mehrotra/"
                target="_blank"
                rel="noopener noreferrer"
                title="LinkedIn"
                aria-label="LinkedIn"
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#333] hover:text-ink hover:bg-ink/[0.07] hover:scale-110 transition-all"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
              </a>

              <a
                href="https://github.com/programmerbeast2004"
                target="_blank"
                rel="noopener noreferrer"
                title="GitHub"
                aria-label="GitHub"
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#333] hover:text-ink hover:bg-ink/[0.07] hover:scale-110 transition-all"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                  <path d="M12 .5C5.73.5.75 5.48.75 11.75c0 4.9 3.18 9.06 7.6 10.53.56.1.77-.24.77-.54v-1.9c-3.09.67-3.74-1.49-3.74-1.49-.5-1.28-1.22-1.62-1.22-1.62-1-.68.07-.67.07-.67 1.1.08 1.68 1.13 1.68 1.13.98 1.67 2.57 1.19 3.2.91.1-.71.38-1.2.7-1.47-2.47-.28-5.07-1.23-5.07-5.5 0-1.22.43-2.21 1.13-2.99-.11-.28-.49-1.41.11-2.93 0 0 .92-.29 3.02 1.14.88-.24 1.82-.36 2.76-.36s1.88.12 2.76.36c2.1-1.43 3.02-1.14 3.02-1.14.6 1.52.22 2.65.11 2.93.7.78 1.13 1.77 1.13 2.99 0 4.28-2.61 5.22-5.09 5.49.39.33.73.98.73 1.98v2.94c0 .3.2.65.78.54 4.41-1.47 7.59-5.63 7.59-10.53C23.25 5.48 18.27.5 12 .5z" />
                </svg>
              </a>

              <a
                href="https://www.its-apoorv.me/"
                target="_blank"
                rel="noopener noreferrer"
                title="Portfolio"
                aria-label="Portfolio"
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#333] hover:text-ink hover:bg-ink/[0.07] hover:scale-110 transition-all"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="2" y1="12" x2="22" y2="12" />
                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>
              </a>

              <a
                href="mailto:apoorv.mehrotra.work@gmail.com"
                title="Email"
                aria-label="Email"
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#333] hover:text-ink hover:bg-ink/[0.07] hover:scale-110 transition-all"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
              </a>
            </div>
          </section>

          {/* Compact Sign-off + Jump Back to Booth */}
          <section
            className="w-full max-w-[335px] mx-auto bg-[#faf8f3]/95 backdrop-blur-sm border-[2.5px] border-ink rounded-2xl px-4 py-3 flex items-center justify-between gap-2.5 flex-wrap"
            style={{ boxShadow: '6px 6px 0px #111111' }}
          >
            <div className="flex items-center gap-2.5">
              <Bunny size={30} />
              <span className="font-caveat text-base sm:text-lg font-bold text-[#333]">
                ready for your 4-cut strip?
              </span>
            </div>

            <button
              type="button"
              onClick={() => navigate('booth')}
              className="pico-btn pico-btn-sm"
            >
              <span>ENTER BOOTH →</span>
            </button>
          </section>
        </div>
      </div>
    </main>
  )
}
