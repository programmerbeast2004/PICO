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

      {/* Right Stamp — LUCKNOW */}
      <div
        className="w-[84px] h-[94px] bg-white rounded-xl border border-black/10 p-2 flex flex-col items-center justify-between transition-transform duration-300 hover:-translate-y-2 hover:rotate-[5deg] z-10 -ml-3"
        style={{
          transform: 'rotate(9deg)',
          boxShadow: '0 6px 18px rgba(17,17,17,0.08)',
        }}
      >
        <div className="w-[54px] h-[54px] rounded-full border-[2px] border-[#4338ca]/80 flex flex-col items-center justify-center text-[#4338ca]">
          <div className="w-[46px] h-[46px] rounded-full border border-dashed border-[#4338ca]/45 flex flex-col items-center justify-center">
            <span className="text-[7px] font-extrabold tracking-wider leading-none mb-0.5">LUCKNOW</span>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
              <circle cx="12" cy="13" r="3.5" />
            </svg>
          </div>
        </div>
        <span className="text-[8px] font-semibold tracking-wider text-[#999]">IN · 2026</span>
      </div>
    </div>
  )
}

export default function DeveloperPage({ navigate }) {
  const [imgError, setImgError] = useState(false)

  return (
    <main className="max-w-[1080px] mx-auto px-3 sm:px-6 py-4 sm:py-6">
      <div
        className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch"
        style={{ fontFamily: "'Outfit', 'Plus Jakarta Sans', system-ui, sans-serif" }}
      >
        {/* LEFT CARD — About PICO Story, Quote & Stamps */}
        <article
          className="lg:col-span-7 bg-white rounded-2xl border-[2.5px] border-ink p-5 sm:p-7 flex flex-col justify-between gap-4"
          style={{ boxShadow: '6px 6px 0px #111111' }}
        >
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[10.5px] font-bold tracking-[2px] uppercase text-[#777] mb-1">
                  <span>✦</span>
                  <span>BEHIND THE BOOTH</span>
                </div>

                <h1 className="text-[1.95rem] sm:text-[2.45rem] font-extrabold tracking-tight text-[#111111] leading-[1.08] m-0">
                  About{' '}
                  <span className="relative inline-block pb-1">
                    PICO
                    <svg
                      viewBox="0 0 120 12"
                      fill="none"
                      className="absolute left-0 -bottom-0.5 w-full h-[9px] pointer-events-none"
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

            <p className="mt-3 text-[14.5px] sm:text-[15px] leading-[1.65] text-[#2b2b2b] m-0">
              PICO captures the thrill of stepping behind a neighborhood photobooth curtain — four quick shots,
              flattering film moods, playful stickers, and printable 4-cut keepsakes right inside your browser with zero sign-up.
            </p>
          </div>

          <div className="bg-[#faf8f3] border border-black/10 rounded-xl px-4 py-3.5 sm:px-5 sm:py-4">
            <blockquote className="text-[13.5px] sm:text-[14px] italic leading-[1.6] text-[#3a3a3a] m-0">
              “Some moments aren’t meant to get buried inside a camera roll of ten thousand photos. I wanted a cozy little corner on the internet that feels like stepping into a comic café booth with your favorite people.”
            </blockquote>
            <div className="mt-2 text-xs font-bold text-[#666]">
              — Apoorv Mehrotra, Creator of PICO
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-black/10 text-xs sm:text-[13px] text-[#444]">
            <span>✦ Crafted with love &amp; caffeine in Lucknow, India</span>
            <span className="font-semibold text-[#111]">100% Free &amp; Private</span>
          </div>
        </article>

        {/* RIGHT COLUMN — Developer Card + Ready-to-Snap CTA */}
        <div className="lg:col-span-5 flex flex-col gap-4 sm:gap-5 justify-between">
          {/* Cute Developer & Portfolio Showcase Card */}
          <section
            className="flex-1 bg-[#faf8f3] border-[2.5px] border-ink rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4"
            style={{ boxShadow: '6px 6px 0px #111111' }}
          >
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
              {/* Mini Polaroid Avatar Frame */}
              <div
                className="relative shrink-0 bg-white p-1.5 pb-3.5 border-2 border-[#111111] rounded-lg -rotate-2 hover:rotate-0 transition-transform duration-300"
                style={{ boxShadow: '3px 3px 0px #111111' }}
              >
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-8 h-3 bg-[#f7f1e6] border border-[#111111]/40 opacity-90 rotate-1" />
                {!imgError ? (
                  <img
                    src="https://avatars.githubusercontent.com/u/142567279?v=4"
                    alt="Apoorv Mehrotra"
                    onError={() => setImgError(true)}
                    className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded border border-[#111111]/20"
                  />
                ) : (
                  <div className="w-16 h-16 sm:w-20 sm:h-20 bg-[#f7f1e6] rounded border border-[#111111]/20 flex items-center justify-center font-extrabold text-xl text-[#111111]">
                    AM
                  </div>
                )}
                <div className="text-center font-caveat text-[11px] font-bold text-[#444] mt-1 leading-none">
                  hi, i’m apoorv!
                </div>
              </div>

              <div className="flex-1 text-center sm:text-left">
                <span className="inline-block text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full bg-white border border-[#111111]/25 text-[#555] mb-1">
                  @programmerbeast2004
                </span>
                <h2 className="text-lg sm:text-xl font-extrabold text-[#111111] m-0">
                  Apoorv Mehrotra
                </h2>
                <p className="mt-1.5 text-[13px] text-[#444] leading-relaxed m-0">
                  Developer &amp; creative builder crafting tactile, human-centered web experiences with snappy micro-interactions and a bit of soul.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href="https://www.its-apoorv.me/"
                target="_blank"
                rel="noopener noreferrer"
                className="pico-btn pico-btn-sm flex-1"
                title="Visit Apoorv's Portfolio"
              >
                <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="2" y1="12" x2="22" y2="12" />
                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>
                <span>PORTFOLIO</span>
              </a>

              <a
                href="https://github.com/programmerbeast2004"
                target="_blank"
                rel="noopener noreferrer"
                className="pico-btn pico-btn-sm is-active flex-1"
                title="GitHub Profile"
              >
                <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor">
                  <path d="M12 .5C5.73.5.75 5.48.75 11.75c0 4.9 3.18 9.06 7.6 10.53.56.1.77-.24.77-.54v-1.9c-3.09.67-3.74-1.49-3.74-1.49-.5-1.28-1.22-1.62-1.22-1.62-1-.68.07-.67.07-.67 1.1.08 1.68 1.13 1.68 1.13.98 1.67 2.57 1.19 3.2.91.1-.71.38-1.2.7-1.47-2.47-.28-5.07-1.23-5.07-5.5 0-1.22.43-2.21 1.13-2.99-.11-.28-.49-1.41.11-2.93 0 0 .92-.29 3.02 1.14.88-.24 1.82-.36 2.76-.36s1.88.12 2.76.36c2.1-1.43 3.02-1.14 3.02-1.14.6 1.52.22 2.65.11 2.93.7.78 1.13 1.77 1.13 2.99 0 4.28-2.61 5.22-5.09 5.49.39.33.73.98.73 1.98v2.94c0 .3.2.65.78.54 4.41-1.47 7.59-5.63 7.59-10.53C23.25 5.48 18.27.5 12 .5z" />
                </svg>
                <span>GITHUB</span>
              </a>
            </div>
          </section>

          {/* Compact Sign-off + Jump Back to Booth */}
          <section
            className="bg-white border-[2.5px] border-ink rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-3 flex-wrap"
            style={{ boxShadow: '6px 6px 0px #111111' }}
          >
            <div className="flex items-center gap-2.5">
              <Bunny size={32} />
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
