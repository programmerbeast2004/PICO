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
    <main className="max-w-[820px] mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <article
        className="bg-white rounded-2xl border-2 border-ink/15 p-6 sm:p-12 md:p-14"
        style={{
          fontFamily: "'Outfit', 'Plus Jakarta Sans', system-ui, sans-serif",
          boxShadow: '6px 6px 0px rgba(17, 17, 17, 0.09)',
        }}
      >
        {/* Top Tag + Headline ("About PICO" with signature warm curved underline) */}
        <header className="mb-6">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[2px] uppercase text-[#888] mb-2">
            <span>✦</span>
            <span>BEHIND THE BOOTH</span>
          </div>

          <h1 className="text-[2.25rem] sm:text-[2.85rem] font-extrabold tracking-tight text-[#111111] leading-[1.12]">
            About{' '}
            <span className="relative inline-block pb-1">
              PICO
              <svg
                viewBox="0 0 120 12"
                fill="none"
                className="absolute left-0 -bottom-0.5 w-full h-[10px] pointer-events-none"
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

          <p className="mt-5 text-[16px] sm:text-[17px] font-normal leading-[1.7] text-[#333333] max-w-[650px]">
            PICO captures the tiny thrill of ducking behind a photobooth curtain.
            Four quick countdowns, a warm paper strip, and a memory you actually want to keep.
          </p>
        </header>

        {/* Quote Card + 3 Tilted Overlapping Stamps */}
        <section className="flex flex-col md:flex-row items-center gap-7 md:gap-9 my-8 sm:my-10">
          <div className="flex-1 w-full bg-[#f7f7f7] border border-black/[0.06] rounded-2xl px-6 py-5 sm:px-7 sm:py-6">
            <blockquote className="text-[14.5px] sm:text-[15.5px] italic font-normal leading-[1.72] text-[#3a3a3a]">
              “Some moments aren’t meant to get buried inside a camera roll of ten thousand photos.
              I wanted a cozy little corner on the internet that feels like stepping into a comic café booth with your favorite people.”
            </blockquote>
            <div className="mt-3.5 text-[13px] font-medium text-[#777777]">
              Apoorv Mehrotra
            </div>
          </div>

          <PICOStamps />
        </section>

        {/* The Idea Behind PICO */}
        <section className="space-y-4 text-[15.5px] sm:text-[16px] font-normal leading-[1.78] text-[#2b2b2b]">
          <p>
            PICO is a browser-first comic café photobooth and strip studio — a simple, playful space
            to snap 4-cut sequences, switch camera moods, decorate with hand-drawn doodles and stickers,
            and download keepsake strips in seconds.
          </p>
          <p>
            Physical photobooths are harder to stumble across now, yet those goofy four-frame moments
            deserve a home. Strips are more than quick snapshots — they’re tiny time capsules, inside jokes,
            and souvenirs of an ordinary afternoon. Think of PICO as your neighborhood photobooth, reimagined. Hope you enjoy it.
          </p>
        </section>

        {/* Divider */}
        <hr className="border-t border-black/10 my-9 sm:my-10" />

        {/* My Story & Developer Bio */}
        <section>
          <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#111111]">
              My Story
            </h2>
            <span className="font-caveat text-lg text-[#777777]">
              ✦ crafted with love & caffeine ✦
            </span>
          </div>

          <div className="space-y-4 text-[15.5px] sm:text-[16px] font-normal leading-[1.78] text-[#2b2b2b]">
            <p>
              Hey! I’m <strong className="font-bold text-[#111111]">Apoorv Mehrotra</strong>, a developer and creative builder from Lucknow, India.
              I’ve always loved software that feels personal and tactile — the kind of small web projects with sketched margins,
              snappy micro-interactions, and a little bit of soul.
            </p>
            <p>
              PICO started as a cozy experiment to blend my love for playful web interfaces, comic-style illustration,
              and nostalgic 4-cut photobooth strips into something anyone can open right in their browser with zero sign-up or clutter.
            </p>
          </div>

          {/* Cute Developer & Portfolio Showcase Card */}
          <div
            className="mt-8 bg-[#faf8f3] border-2 border-[#111111] rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-center sm:items-start gap-5"
            style={{ boxShadow: '4.5px 4.5px 0px #111111' }}
          >
            {/* Mini Polaroid Avatar Frame */}
            <div
              className="relative shrink-0 bg-white p-2 pb-4 border-2 border-[#111111] rounded-lg -rotate-2 hover:rotate-0 transition-transform duration-300"
              style={{ boxShadow: '3px 3px 0px #111111' }}
            >
              {/* Cute masking tape accent */}
              <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-10 h-3.5 bg-[#f7f1e6] border border-[#111111]/40 opacity-90 rotate-1" />
              {!imgError ? (
                <img
                  src="https://avatars.githubusercontent.com/u/142567279?v=4"
                  alt="Apoorv Mehrotra"
                  onError={() => setImgError(true)}
                  className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded border border-[#111111]/20"
                />
              ) : (
                <div className="w-20 h-20 sm:w-24 sm:h-24 bg-[#f7f1e6] rounded border border-[#111111]/20 flex items-center justify-center font-extrabold text-2xl text-[#111111]">
                  AM
                </div>
              )}
              <div className="text-center font-caveat text-xs font-bold text-[#444] mt-1.5 leading-none">
                hi, i’m apoorv!
              </div>
            </div>

            {/* Bio + Portfolio & Links */}
            <div className="flex-1 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h3 className="text-lg sm:text-xl font-extrabold text-[#111111]">
                  Apoorv Mehrotra
                </h3>
                <span className="text-[11px] font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-full bg-white border border-[#111111]/25 text-[#555]">
                  @programmerbeast2004
                </span>
              </div>

              <p className="mt-1.5 text-[14px] text-[#555555] leading-relaxed">
                Full-stack & creative frontend developer building whimsical, human-centered web experiences.
                Check out my other projects, experiments, and resume on my portfolio!
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center sm:justify-start gap-3">
                <a
                  href="https://www.its-apoorv.me/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pico-btn"
                  title="Visit Apoorv's Portfolio"
                >
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="2" y1="12" x2="22" y2="12" />
                    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                  </svg>
                  <span>PORTFOLIO · ITS-APOORV.ME</span>
                </a>

                <a
                  href="https://github.com/programmerbeast2004"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pico-btn is-active"
                  title="GitHub Profile"
                >
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                    <path d="M12 .5C5.73.5.75 5.48.75 11.75c0 4.9 3.18 9.06 7.6 10.53.56.1.77-.24.77-.54v-1.9c-3.09.67-3.74-1.49-3.74-1.49-.5-1.28-1.22-1.62-1.22-1.62-1-.68.07-.67.07-.67 1.1.08 1.68 1.13 1.68 1.13.98 1.67 2.57 1.19 3.2.91.1-.71.38-1.2.7-1.47-2.47-.28-5.07-1.23-5.07-5.5 0-1.22.43-2.21 1.13-2.99-.11-.28-.49-1.41.11-2.93 0 0 .92-.29 3.02 1.14.88-.24 1.82-.36 2.76-.36s1.88.12 2.76.36c2.1-1.43 3.02-1.14 3.02-1.14.6 1.52.22 2.65.11 2.93.7.78 1.13 1.77 1.13 2.99 0 4.28-2.61 5.22-5.09 5.49.39.33.73.98.73 1.98v2.94c0 .3.2.65.78.54 4.41-1.47 7.59-5.63 7.59-10.53C23.25 5.48 18.27.5 12 .5z" />
                  </svg>
                  <span>GITHUB</span>
                </a>
              </div>
            </div>
          </div>

          {/* Bottom Cute Sign-off + Jump Back to Booth */}
          <div className="mt-9 pt-6 border-t border-black/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-sm text-[#666]">
              <Bunny size={30} />
              <span className="font-caveat text-lg text-[#444]">
                ready to take your 4-cut strip?
              </span>
            </div>

            <button
              onClick={() => navigate('booth')}
              className="pico-btn"
            >
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
              <span>ENTER THE BOOTH</span>
            </button>
          </div>
        </section>
      </article>
    </main>
  )
}
