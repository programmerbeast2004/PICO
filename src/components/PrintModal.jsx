import { useEffect, useRef, useState, useCallback } from 'react'
import { createPortal } from 'react-dom'
import Strip from './Strip.jsx'
import PrintSheetModal from './PrintSheetModal.jsx'

/* ─────────────────────────────────────────────────────────────
   Web Audio synthesizers for authentic photobooth sound effects
   ───────────────────────────────────────────────────────────── */
function playBuzzSound() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(140, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.05)
    gain.gain.setValueAtTime(0.025, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.05)
  } catch (_) {}
}

function playChimeSound() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const now = ctx.currentTime

    // Bell Note 1 (D5)
    const osc1 = ctx.createOscillator()
    const gain1 = ctx.createGain()
    osc1.type = 'sine'
    osc1.frequency.setValueAtTime(587.33, now)
    gain1.gain.setValueAtTime(0.04, now)
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.22)
    osc1.connect(gain1)
    gain1.connect(ctx.destination)
    osc1.start(now)
    osc1.stop(now + 0.22)

    // Bell Note 2 (A5)
    const osc2 = ctx.createOscillator()
    const gain2 = ctx.createGain()
    osc2.type = 'sine'
    osc2.frequency.setValueAtTime(880, now + 0.12)
    gain2.gain.setValueAtTime(0.05, now + 0.12)
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.38)
    osc2.connect(gain2)
    gain2.connect(ctx.destination)
    osc2.start(now + 0.12)
    osc2.stop(now + 0.38)
  } catch (_) {}
}

function playHaptic(ms = 20) {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try { navigator.vibrate(ms) } catch (_) {}
  }
}

export default function PrintModal({
  isOpen,
  onClose,
  stripProps,
  refWidth,
  onDownload,
  onShare,
  downloading,
  downloaded,
}) {
  const [progress, setProgress] = useState(0) // 0 to 1
  const [isPrinting, setIsPrinting] = useState(false)
  const [isDone, setIsDone] = useState(false)
  const [computedScale, setComputedScale] = useState(0.70)
  const [showSheetModal, setShowSheetModal] = useState(false)

  const chamberRef = useRef(null)
  const isGrid = stripProps?.layout === 'grid'
  const slotCount = stripProps?.slotCount || 4

  // Natural unscaled dimensions of the Strip
  let naturalWidth = isGrid ? 260 : 190
  let naturalHeight = 540
  if (isGrid) {
    naturalHeight = 380
  } else if (slotCount === 1) {
    naturalHeight = 250
  } else if (slotCount === 2) {
    naturalHeight = 350
  } else if (slotCount === 3) {
    naturalHeight = 440
  }

  // Auto-scale strip so it ALWAYS fits both width & height of chamber cleanly across all devices
  const updateFitScale = useCallback(() => {
    if (!chamberRef.current) return
    const availH = chamberRef.current.clientHeight || 300
    const availW = chamberRef.current.clientWidth || 300
    const ratioH = (availH - 12) / naturalHeight
    const ratioW = (availW - 24) / naturalWidth
    const fit = Math.min(0.86, Math.max(0.36, Math.min(ratioH, ratioW)))
    setComputedScale(fit)
  }, [naturalHeight, naturalWidth])

  useEffect(() => {
    if (!isOpen) return
    updateFitScale()
    let ro = null
    if (typeof ResizeObserver !== 'undefined' && chamberRef.current) {
      ro = new ResizeObserver(updateFitScale)
      ro.observe(chamberRef.current)
    }
    window.addEventListener('resize', updateFitScale)
    return () => {
      window.removeEventListener('resize', updateFitScale)
      ro?.disconnect()
    }
  }, [isOpen, updateFitScale])

  // Escape key handler to close modal (defers to nested PrintSheetModal if open)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen && !showSheetModal) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, showSheetModal, onClose])

  // Progressive Print Feed Animation
  useEffect(() => {
    if (!isOpen) {
      setShowSheetModal(false)
      setProgress(0)
      setIsPrinting(false)
      setIsDone(false)
      return
    }

    setIsPrinting(true)
    setIsDone(false)
    setProgress(0)

    let start = null
    const duration = 1850 // Crisp 1.85s thermal feed animation
    let lastBuzz = 0
    let rafId = null

    const step = (timestamp) => {
      if (!start) start = timestamp
      const elapsed = timestamp - start
      const p = Math.min(1, elapsed / duration)
      setProgress(p)

      // Soft audio feedback during paper feed
      if (elapsed - lastBuzz > 170 && p < 0.98) {
        playBuzzSound()
        lastBuzz = elapsed
      }

      if (p < 1) {
        rafId = requestAnimationFrame(step)
      } else {
        setIsPrinting(false)
        setIsDone(true)
        playChimeSound()
        playHaptic([15, 30, 20])
      }
    }

    rafId = requestAnimationFrame(step)

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [isOpen])

  if (!isOpen) return null

  // Render directly into document.body to prevent parent filter from affecting fixed positioning
  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-ink/70 backdrop-blur-sm select-none overflow-hidden"
      onClick={onClose}
    >
      {/* Centered Modal Card — Sized to fit comfortably across mobile, tablet & desktop */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Memories from PICO strip preview"
        className="relative w-full max-w-[350px] sm:max-w-[390px] bg-white border-[3.5px] border-ink rounded-3xl shadow-comic-xl flex flex-col items-center justify-between overflow-hidden animate-pop"
        style={{
          boxShadow: '8px 8px 0 #111',
          backgroundImage: 'repeating-linear-gradient(90deg, #fdfbf7, #fdfbf7 14px, #f6f0e4 14px, #f6f0e4 28px)',
          maxHeight: 'min(92dvh, 640px)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Decorative corner stars matching video reference */}
        <span className="absolute top-2.5 left-3 text-pink-300 text-xs pointer-events-none select-none">✦</span>
        <span className="absolute top-3.5 left-7 text-amber-300 text-[10px] pointer-events-none select-none">⋆</span>
        <span className="absolute top-2.5 right-11 text-pink-300 text-xs pointer-events-none select-none">✦</span>
        <span className="absolute top-3.5 right-14 text-amber-300 text-[10px] pointer-events-none select-none">✧</span>

        {/* ── 1. Top Bar / Modal Title ── */}
        <div className="w-full flex items-center justify-between pt-3 pb-2 px-4 border-b-2 border-ink/15 z-20 shrink-0">
          <div className="flex items-center gap-1.5">
            <span className="text-pink-400 text-sm">♡</span>
            <div className="font-bangers text-base tracking-[2.5px] text-ink leading-tight">
              MEMORIES FROM PICO
            </div>
            <span className="text-pink-400 text-sm">♡</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="pico-btn pico-btn-sm pico-btn-icon w-7 h-7 !min-h-0 !p-0"
            title="Close"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* ── 2. Metallic Photobooth Printer Slot Bar ── */}
        <div className="w-full px-3 pt-2 pb-1.5 flex flex-col items-center z-20 bg-white/60 backdrop-blur-[2px] shrink-0">
          {/* Status Indicator */}
          <div className="w-full flex items-center justify-between px-2 pb-1 text-[11px] font-bangers tracking-wider">
            <span className="flex items-center gap-1.5 text-ink">
              <span
                className={`w-2.5 h-2.5 rounded-full transition-colors ${
                  isPrinting
                    ? 'bg-amber-400 animate-pulse ring-2 ring-amber-300/60'
                    : 'bg-emerald-500 animate-bounce ring-2 ring-emerald-300/60'
                }`}
              />
              {isPrinting ? 'PRINTING STRIP...' : 'PRINT COMPLETE! ♡'}
            </span>

            <span className="font-caveat text-xs text-ink3 font-bold">
              {isPrinting ? 'authentic thermal feed ✦' : 'ready to save & share ✦'}
            </span>
          </div>

          {/* Polished Metallic Hardware Slot */}
          <div
            className="w-full h-8 rounded-full border-2 border-zinc-700 shadow-md flex items-center justify-between px-3"
            style={{
              background: 'linear-gradient(180deg, #f7f7f7 0%, #e3e3e3 45%, #b5b5b5 100%)',
            }}
          >
            {/* Left Screw / Rivet */}
            <div className="w-2.5 h-2.5 rounded-full border border-zinc-500 bg-zinc-300 shadow-inner flex items-center justify-center">
              <div className="w-1.5 h-0.5 bg-zinc-600 rounded-full rotate-45" />
            </div>

            {/* Recessed Dark Aperture Slit (Paper emerges from here!) */}
            <div className="relative flex-1 mx-3 h-2 bg-[#0c0c0c] rounded-full border border-zinc-800 shadow-inner flex items-center justify-center overflow-hidden">
              <div className="w-1/2 h-0.5 bg-zinc-700/80 rounded-full" />
            </div>

            {/* Right Screw / Rivet */}
            <div className="w-2.5 h-2.5 rounded-full border border-zinc-500 bg-zinc-300 shadow-inner flex items-center justify-center">
              <div className="w-1.5 h-0.5 bg-zinc-600 rounded-full -rotate-45" />
            </div>
          </div>
        </div>

        {/* ── 3. Strip Chamber Viewport (Clipped at the slot, auto-scaled to fit viewport) ── */}
        <div
          ref={chamberRef}
          className="print-chamber relative w-full flex-1 flex flex-col items-center justify-start overflow-hidden px-3 pt-0.5"
        >
          {/* Subtle paper guide lines in background */}
          <div
            className="absolute inset-0 opacity-10 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(circle, #555 1px, transparent 1px)',
              backgroundSize: '12px 12px',
            }}
          />

          {/* Smooth Emerging Strip Container */}
          <div
            style={{
              transform: `translate3d(0, ${(-1 + progress) * 100}%, 0)`,
              transformOrigin: 'top center',
              transition: isPrinting ? 'none' : 'transform 0.25s ease-out',
              willChange: 'transform',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            {/* Serrated edge indicator at slot */}
            <div className="w-full h-1 border-t-2 border-dashed border-zinc-400/80 mb-0.5 opacity-60" />

            {/* Scaled Strip Component Container with exact visual box sizing */}
            <div
              style={{
                width: naturalWidth * computedScale,
                height: naturalHeight * computedScale,
                position: 'relative',
              }}
            >
              <div
                style={{
                  width: `${naturalWidth}px`,
                  transform: `scale(${computedScale})`,
                  transformOrigin: 'top left',
                  boxShadow: '0 8px 24px -4px rgba(0,0,0,0.25), 0 2px 6px -1px rgba(0,0,0,0.15)',
                  borderRadius: '4px',
                  overflow: 'hidden',
                }}
              >
                <Strip {...stripProps} />
              </div>
            </div>
          </div>
        </div>

        {/* ── 4. Bottom Action Bar (Always pinned & accessible) ── */}
        <div className="w-full bg-white/95 border-t-2 border-ink p-3 flex flex-col items-center gap-2 z-20 shrink-0">
          {/* While Printing: Smooth Progress Bar + Quick Skip */}
          {isPrinting && (
            <div className="w-full flex flex-col items-center gap-1.5 py-1">
              <div className="w-full bg-zinc-200 h-2.5 rounded-full overflow-hidden border border-zinc-400">
                <div
                  className="h-full bg-ink transition-all duration-75 rounded-full"
                  style={{ width: `${Math.round(progress * 100)}%` }}
                />
              </div>
              <div className="w-full flex items-center justify-between text-xs">
                <span className="font-caveat text-ink3 font-semibold">
                  printing your strip... {Math.round(progress * 100)}% ♡
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setProgress(1)
                    setIsPrinting(false)
                    setIsDone(true)
                  }}
                  className="font-sans text-[10.5px] font-extrabold uppercase tracking-wider underline text-ink cursor-pointer bg-transparent border-none p-0"
                >
                  Skip →
                </button>
              </div>
            </div>
          )}

          {/* When Done: Save, Share & Print */}
          {isDone && (
            <div className="w-full flex flex-col gap-2 animate-fade-in">
              <div className="flex gap-2.5 w-full">
                {/* Primary Lossless HD PNG Download Button */}
                <button
                  type="button"
                  onClick={onDownload}
                  disabled={downloading}
                  className="pico-btn flex-1 !py-2.5 !px-3"
                >
                  <span>⬇ {downloading ? 'SAVING...' : downloaded ? '✓ SAVED!' : 'SAVE PNG (HD)'}</span>
                </button>

                {/* Share Button */}
                <button
                  type="button"
                  onClick={onShare}
                  disabled={downloading}
                  className="pico-btn pico-btn-secondary !py-2.5 !px-3.5"
                >
                  <span>📤 SHARE</span>
                </button>
              </div>

              {/* Custom Print Sheet Button (named PRINT) */}
              <button
                type="button"
                onClick={() => setShowSheetModal(true)}
                disabled={downloading}
                className="pico-btn pico-btn-sm is-active w-full"
              >
                <span>🖨️ PRINT</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Custom Multi-Strip Print Sheet Composer with Dashed Cut Guides */}
      <PrintSheetModal
        isOpen={showSheetModal}
        onClose={() => setShowSheetModal(false)}
        stripProps={stripProps}
        refWidth={refWidth}
      />
    </div>,
    document.body
  )
}
