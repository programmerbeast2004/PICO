import { useEffect, useState, useMemo, useCallback } from 'react'
import { createPortal } from 'react-dom'
import {
  PAPER_PRESETS,
  renderStripToCanvas,
  computeSheetLayout,
  renderCustomPrintSheetToCanvas,
  exportCanvasPngBlob,
  printCanvasSheet,
} from '../utils/exportStrip.js'

export default function PrintSheetModal({ isOpen, onClose, stripProps, refWidth }) {
  const isGrid = stripProps?.layout === 'grid'

  const [paperId, setPaperId] = useState('a4')
  const [orientation, setOrientation] = useState(isGrid ? 'portrait' : 'landscape')
  const [copies, setCopies] = useState(isGrid ? 4 : 4)
  const [showCutLines, setShowCutLines] = useState(true)
  const [stripCanvas, setStripCanvas] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [busyAction, setBusyAction] = useState(null) // 'print' | 'save' | null

  // Reset smart defaults whenever modal opens for strip vs grid
  useEffect(() => {
    if (!isOpen) return
    setOrientation(isGrid ? 'portrait' : 'landscape')
    setCopies(isGrid ? 4 : 4)
  }, [isOpen, isGrid])

  // Render crisp 6x source strip canvas once on open
  useEffect(() => {
    if (!isOpen) {
      setStripCanvas(null)
      setPreviewUrl('')
      return
    }
    let cancelled = false
    renderStripToCanvas(stripProps, { scale: 6, refWidth })
      .then((c) => {
        if (!cancelled) setStripCanvas(c)
      })
      .catch((err) => console.error('Failed to render strip for sheet:', err))
    return () => {
      cancelled = true
    }
  }, [isOpen, stripProps, refWidth])

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  const layoutInfo = useMemo(() => {
    return computeSheetLayout({
      stripWidth: stripCanvas?.width || (isGrid ? 1710 : 1230),
      stripHeight: stripCanvas?.height || (isGrid ? 2400 : 3200),
      paperId,
      orientation,
      copies,
      showCutLines,
    })
  }, [stripCanvas, isGrid, paperId, orientation, copies, showCutLines])

  // Compose live sheet preview canvas (140 DPI for instant updates)
  useEffect(() => {
    if (!isOpen || !stripCanvas) return
    const previewCanvas = renderCustomPrintSheetToCanvas(stripCanvas, layoutInfo, {
      showCutLines,
      dpi: 130,
    })
    setPreviewUrl(previewCanvas.toDataURL('image/png'))
  }, [isOpen, stripCanvas, layoutInfo, showCutLines])

  const handleFillFullPage = useCallback(() => {
    // Compare portrait vs landscape utilization for best full-page fill
    const baseW = stripCanvas?.width || (isGrid ? 1710 : 1230)
    const baseH = stripCanvas?.height || (isGrid ? 2400 : 3200)
    const port = computeSheetLayout({
      stripWidth: baseW,
      stripHeight: baseH,
      paperId,
      orientation: 'portrait',
      copies: 1,
      showCutLines,
    })
    const land = computeSheetLayout({
      stripWidth: baseW,
      stripHeight: baseH,
      paperId,
      orientation: 'landscape',
      copies: 1,
      showCutLines,
    })

    const portBest = computeSheetLayout({
      stripWidth: baseW,
      stripHeight: baseH,
      paperId,
      orientation: 'portrait',
      copies: port.recommendedCopies,
      showCutLines,
    })
    const landBest = computeSheetLayout({
      stripWidth: baseW,
      stripHeight: baseH,
      paperId,
      orientation: 'landscape',
      copies: land.recommendedCopies,
      showCutLines,
    })

    if (landBest.efficiencyPct >= portBest.efficiencyPct) {
      setOrientation('landscape')
      setCopies(land.recommendedCopies)
    } else {
      setOrientation('portrait')
      setCopies(port.recommendedCopies)
    }
  }, [stripCanvas, isGrid, paperId, showCutLines])

  const handlePrintSheet = async () => {
    if (!stripCanvas || busyAction) return
    setBusyAction('print')
    try {
      const hiResSheet = renderCustomPrintSheetToCanvas(stripCanvas, layoutInfo, {
        showCutLines,
        dpi: 260,
      })
      await printCanvasSheet(hiResSheet, { paperId, orientation })
    } catch (err) {
      console.error(err)
      alert('Could not launch print dialog — you can also save the full Print Sheet PNG and print directly.')
    }
    setBusyAction(null)
  }

  const handleSaveSheet = async () => {
    if (!stripCanvas || busyAction) return
    setBusyAction('save')
    try {
      const hiResSheet = renderCustomPrintSheetToCanvas(stripCanvas, layoutInfo, {
        showCutLines,
        dpi: 260,
      })
      const blob = await exportCanvasPngBlob(hiResSheet)
      if (!blob) throw new Error('Empty sheet blob')
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `pico-print-sheet-${paperId}-${layoutInfo.copies}x.png`
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 2500)
    } catch (err) {
      console.error(err)
      alert('Failed to export sheet image — please try again.')
    }
    setBusyAction(null)
  }

  if (!isOpen) return null

  return createPortal(
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center p-2.5 sm:p-5 bg-ink/75 backdrop-blur-sm select-none"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Print Your Memories"
        className="relative w-full max-w-[940px] h-[92dvh] md:h-auto md:max-h-[92dvh] bg-paper border-[3.5px] border-ink rounded-2xl flex flex-col overflow-hidden animate-pop"
        style={{
          boxShadow: '8px 8px 0 #111111',
          fontFamily: "'Outfit', 'Plus Jakarta Sans', system-ui, sans-serif",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="w-full flex items-center justify-between px-4 sm:px-6 py-3 bg-white border-b-[3px] border-ink shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-base sm:text-lg shrink-0">✂️</span>
            <h2 className="font-bangers text-lg sm:text-2xl tracking-[1.5px] sm:tracking-[2.5px] text-ink leading-none">
              Print Your Memories
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="pico-btn pico-btn-sm pico-btn-icon w-8 h-8 !min-h-0 !p-0 shrink-0"
            title="Back"
            aria-label="Close print sheet studio"
          >
            ✕
          </button>
        </div>

        {/* Main Content: single smooth vertical scroll on mobile (<md), side-by-side on desktop (md+) */}
        <div
          className="flex-1 min-h-0 overflow-y-auto md:overflow-hidden overscroll-contain p-3 sm:p-5 md:p-6 flex flex-col md:flex-row gap-4 sm:gap-5 md:gap-6 items-stretch"
          style={{ WebkitOverflowScrolling: 'touch', touchAction: 'pan-y' }}
        >

          {/* LEFT / TOP: Live Physical Paper Sheet Preview */}
          <div className="shrink-0 md:shrink md:flex-1 min-w-0 flex flex-col items-center justify-center bg-[#eae4d6] border-[2.5px] border-ink rounded-xl p-3 sm:p-4 md:p-5 relative overflow-hidden">
            <div className="w-full flex items-center justify-between text-[10.5px] sm:text-[11px] font-bold uppercase tracking-wider text-ink3 mb-2">
              <span>{layoutInfo.preset.label} · {orientation}</span>
              <span>{layoutInfo.cols}×{layoutInfo.rows} grid · {layoutInfo.efficiencyPct}% full</span>
            </div>

            <div className="w-full flex items-center justify-center h-[200px] sm:h-[240px] md:h-full md:min-h-[300px]">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Custom Print Sheet Preview"
                  className="max-w-full max-h-full w-auto h-auto object-contain bg-white border-2 border-ink"
                  style={{ boxShadow: '4px 4px 0 rgba(17,17,17,0.85)' }}
                />
              ) : (
                <div className="font-caveat text-base text-ink3">composing print sheet... ✦</div>
              )}
            </div>

            <div className="mt-2 font-caveat text-xs sm:text-sm text-ink3 text-center">
              {showCutLines
                ? '✂ Cut along dashed lines with scissors or paper trimmer ♡'
                : '✦ Cut lines hidden — full borderless grid'}
            </div>
          </div>

          {/* RIGHT / BOTTOM: Scrollable Controls Column on desktop; flows naturally on mobile */}
          <div className="w-full md:w-[320px] md:shrink-0 md:overflow-y-auto md:pr-0.5 flex flex-col gap-3.5 justify-between">
            <div className="flex flex-col gap-3.5">
              {/* Paper Size */}
              <div className="bg-white border-[2.5px] border-ink rounded-lg p-3 sm:p-3.5" style={{ boxShadow: '3.5px 3.5px 0 #111' }}>
                <div className="font-bangers text-sm tracking-widest mb-2 pb-1 border-b-2 border-ink">
                  📄 PAPER SIZE
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {Object.values(PAPER_PRESETS).map((p) => (
                    <button
                      type="button"
                      key={p.id}
                      onClick={() => setPaperId(p.id)}
                      className={`pico-btn pico-btn-sm w-full !flex-col !gap-0.5 !py-1.5 leading-tight ${paperId === p.id ? 'is-active' : ''}`}
                    >
                      <span>{p.label}</span>
                      <span className="text-[9px] opacity-75 font-semibold">{p.sub}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Orientation */}
              <div className="bg-white border-[2.5px] border-ink rounded-lg p-3.5" style={{ boxShadow: '3.5px 3.5px 0 #111' }}>
                <div className="font-bangers text-sm tracking-widest mb-2.5 pb-1 border-b-2 border-ink">
                  📐 ORIENTATION
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setOrientation('portrait')}
                    className={`pico-btn pico-btn-sm flex-1 ${orientation === 'portrait' ? 'is-active' : ''}`}
                  >
                    <svg viewBox="0 0 16 20" width="11" height="14" fill="none" stroke="currentColor" strokeWidth="2.2">
                      <rect x="2" y="1.5" width="12" height="17" rx="1.5" />
                    </svg>
                    <span>Portrait</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrientation('landscape')}
                    className={`pico-btn pico-btn-sm flex-1 ${orientation === 'landscape' ? 'is-active' : ''}`}
                  >
                    <svg viewBox="0 0 20 16" width="14" height="11" fill="none" stroke="currentColor" strokeWidth="2.2">
                      <rect x="1.5" y="2" width="17" height="12" rx="1.5" />
                    </svg>
                    <span>Landscape</span>
                  </button>
                </div>
              </div>

              {/* Number of Strips + Fill Page */}
              <div className="bg-white border-[2.5px] border-ink rounded-lg p-3.5" style={{ boxShadow: '3.5px 3.5px 0 #111' }}>
                <div className="font-bangers text-sm tracking-widest mb-2.5 pb-1 border-b-2 border-ink flex items-center justify-between">
                  <span>🎞 STRIPS ON PAGE</span>
                  <span className="font-sans text-[11px] font-bold text-ink3">{copies} copies</span>
                </div>

                <div className="flex items-center gap-2 mb-2.5">
                  <button
                    type="button"
                    onClick={() => setCopies((c) => Math.max(1, c - 1))}
                    disabled={copies <= 1}
                    className="pico-btn pico-btn-sm pico-btn-icon w-10"
                    aria-label="Decrease strips"
                  >
                    −
                  </button>
                  <div className="flex-1 text-center font-extrabold text-sm border-2 border-ink bg-paper py-1.5">
                    {copies} {copies === 1 ? 'Strip' : 'Strips'}
                  </div>
                  <button
                    type="button"
                    onClick={() => setCopies((c) => Math.min(12, c + 1))}
                    disabled={copies >= 12}
                    className="pico-btn pico-btn-sm pico-btn-icon w-10"
                    aria-label="Increase strips"
                  >
                    +
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 mb-2.5">
                  {[1, 2, 3, 4, 6, 8].map((n) => (
                    <button
                      type="button"
                      key={n}
                      onClick={() => setCopies(n)}
                      className={`pico-btn pico-btn-sm flex-1 !min-w-[42px] !px-2 ${copies === n ? 'is-active' : ''}`}
                    >
                      {n}×
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleFillFullPage}
                  className="pico-btn pico-btn-sm w-full"
                >
                  ✦ AUTO-FILL FULL PAGE
                </button>
              </div>

              {/* Dashed Cutting Lines Toggle */}
              <div className="bg-white border-[2.5px] border-ink rounded-lg p-3.5" style={{ boxShadow: '3.5px 3.5px 0 #111' }}>
                <div className="font-bangers text-sm tracking-widest mb-2 pb-1 border-b-2 border-ink">
                  ✂️ CUTTING GUIDES
                </div>
                <button
                  type="button"
                  onClick={() => setShowCutLines((v) => !v)}
                  className={`pico-btn pico-btn-sm w-full ${showCutLines ? 'is-active' : ''}`}
                >
                  {showCutLines ? '✓ DASHED CUT LINES: ON' : 'DASHED CUT LINES: OFF'}
                </button>
              </div>
            </div>

            {/* Desktop Print & Save Sheet Buttons */}
            <div className="hidden md:flex flex-col gap-2.5 pt-1">
              <button
                type="button"
                onClick={handlePrintSheet}
                disabled={!stripCanvas || busyAction !== null}
                className="pico-btn pico-btn-lg w-full"
              >
                <span>{busyAction === 'print' ? '🖨️ PREPARING PRINT...' : '🖨️ PRINT FULL SHEET'}</span>
              </button>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleSaveSheet}
                  disabled={!stripCanvas || busyAction !== null}
                  className="pico-btn pico-btn-secondary flex-1"
                >
                  <span>{busyAction === 'save' ? '⬇ EXPORTING...' : '⬇ SAVE SHEET PNG'}</span>
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="pico-btn pico-btn-sm !px-3.5"
                >
                  ← BACK
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile / Small Screen Pinned Bottom Action Bar (always visible & reachable) */}
        <div className="flex md:hidden shrink-0 items-center gap-2 px-3 py-2.5 bg-white border-t-[3px] border-ink">
          <button
            type="button"
            onClick={handlePrintSheet}
            disabled={!stripCanvas || busyAction !== null}
            className="pico-btn pico-btn-sm flex-1 !py-2.5"
          >
            <span>{busyAction === 'print' ? '🖨️ PRINTING...' : '🖨️ PRINT SHEET'}</span>
          </button>

          <button
            type="button"
            onClick={handleSaveSheet}
            disabled={!stripCanvas || busyAction !== null}
            className="pico-btn pico-btn-sm pico-btn-secondary !py-2.5 !px-3"
          >
            <span>{busyAction === 'save' ? '⬇ ...' : '⬇ SAVE'}</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}
