import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { usePhotos } from '../hooks/usePhotos.js'
import {
  FRAMES, BG_OPTIONS, STICKERS,
  HEADER_BG_COLORS, HEADER_TEXT_COLORS, DATE_STR,
} from '../utils/constants.js'
import { PillBtn, ComicCard, TextInput, SliderRow } from './UI.jsx'
import Strip from './Strip.jsx'
import Bunny from './Bunny.jsx'
import PrintModal from './PrintModal.jsx'
import { exportStripBlob } from '../utils/exportStrip.js'

export default function StudioPage({ navigate, bw }) {
  const [photos] = usePhotos()

  const [layout,      setLayout]      = useState('strip')  // 'strip' | 'grid'
  const [topText,     setTopText]     = useState('PHOTO BOOTH')
  const [botText,     setBotText]     = useState('PICO ♡')
  const [dateText,    setDateText]    = useState(DATE_STR)
  const [showDate,    setShowDate]    = useState(true)
  const [bgColor,     setBgColor]     = useState('#ffffff')
  const [frame,       setFrame]       = useState('fr-classic')
  const [slotCount,   setSlotCount]   = useState(photos.length >= 2 ? Math.min(4, photos.length) : (photos.length === 1 ? 1 : 4))
  const [headerBg,    setHeaderBg]    = useState('#111111')
  const [headerColor, setHeaderColor] = useState('#ffffff')
  const [spacing,     setSpacing]     = useState(10)
  const [padding,     setPadding]     = useState(14)
  const [radius,      setRadius]      = useState(0)
  const [stickers,    setStickers]    = useState([])
  const [activeSticker, setActive]    = useState(null)
  const [activeTab,   setActiveTab]   = useState('layout') // 'layout' | 'text' | 'style' | 'stickers'
  const [downloading, setDownloading] = useState(false)
  const [downloaded,  setDownloaded]  = useState(false)
  const [showPrintModal, setShowPrintModal] = useState(false)
  const [previewDims, setPreviewDims] = useState({ w: 250, h: 420, scale: 1 })

  const previewColRef = useRef(null)
  const stripRef = useRef(null)
  const dragInfo = useRef(null)  // null = idle | { id, offX, offY } = dragging

  // Base unscaled width of the Strip preview; auto-shrinks only the preview box when 3-4 pics grow tall
  const baseStripW = layout === 'grid' ? 360 : 284

  useEffect(() => {
    const updatePreviewScale = () => {
      const stripEl = stripRef.current
      if (!stripEl) return
      const natW = stripEl.offsetWidth || baseStripW
      const natH = stripEl.offsetHeight || 400
      const vw = window.innerWidth
      const vh = window.innerHeight
      const colW = previewColRef.current?.clientWidth ? previewColRef.current.clientWidth - 8 : vw - 32
      const availH = vw >= 900 ? Math.max(250, vh - 315) : Math.max(220, vh * 0.48)
      const byH = natH > availH ? availH / natH : 1
      const byW = natW > colW ? colW / natW : 1
      const nextScale = Math.max(0.42, Math.min(1, byH, byW))
      setPreviewDims(prev =>
        prev.w === natW && prev.h === natH && Math.abs(prev.scale - nextScale) < 0.005
          ? prev
          : { w: natW, h: natH, scale: nextScale }
      )
    }

    updatePreviewScale()
    let ro = null
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(updatePreviewScale)
      if (stripRef.current) ro.observe(stripRef.current)
      if (previewColRef.current) ro.observe(previewColRef.current)
    }
    window.addEventListener('resize', updatePreviewScale)
    return () => {
      window.removeEventListener('resize', updatePreviewScale)
      ro?.disconnect()
    }
  }, [baseStripW, layout, slotCount, photos.length, padding, spacing, radius, topText, botText, dateText, showDate, frame])

  /* ── Sticker helpers ── */
  const addSticker = (emoji) => {
    setStickers(prev => [...prev, {
      id: Date.now() + Math.random(),
      emoji,
      x: 15 + Math.random() * 100,
      y: 40  + Math.random() * 200,
      size: 2.0,
      rotate: 0,
    }])
  }

  const startDrag = (e, id) => {
    const s = stickers.find(st => st.id === id)
    if (!s || !stripRef.current) return
    const rect = stripRef.current.getBoundingClientRect()
    const scaleFactor = rect.width / (stripRef.current.offsetWidth || rect.width || 1)
    const cx = e.touches ? e.touches[0].clientX : e.clientX
    const cy = e.touches ? e.touches[0].clientY : e.clientY
    dragInfo.current = {
      id,
      offX: (cx - rect.left) / scaleFactor - s.x,
      offY: (cy - rect.top) / scaleFactor - s.y,
    }
    setActive(id)
  }

  useEffect(() => {
    const onMove = (e) => {
      /* ── CRITICAL: only intercept scroll when a sticker is being dragged ── */
      if (!dragInfo.current) return
      if (e.cancelable) e.preventDefault()
      if (!stripRef.current) return

      const rect = stripRef.current.getBoundingClientRect()
      const scaleFactor = rect.width / (stripRef.current.offsetWidth || rect.width || 1)
      const cx = e.touches ? e.touches[0].clientX : e.clientX
      const cy = e.touches ? e.touches[0].clientY : e.clientY
      const x  = (cx - rect.left) / scaleFactor - dragInfo.current.offX
      const y  = (cy - rect.top) / scaleFactor - dragInfo.current.offY

      setStickers(prev =>
        (prev || []).filter(s => s && s.id).map(s =>
          dragInfo.current && s.id === dragInfo.current.id
            ? { ...s, x, y }
            : s
        )
      )
    }

    const onUp = () => { dragInfo.current = null; setActive(null) }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup',   onUp)
    /* passive:false needed so preventDefault() can fire WHEN dragging;
       but we only reach preventDefault if dragInfo.current !== null */
    window.addEventListener('touchmove', onMove, { passive: false })
    window.addEventListener('touchend',  onUp)

    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup',   onUp)
      window.removeEventListener('touchmove', onMove)
      window.removeEventListener('touchend',  onUp)
    }
  }, [])

  const removeSticker = (id) => setStickers(prev => prev.filter(s => s.id !== id))
  const updateSticker = (id, patch) => setStickers(prev => prev.map(s => s.id === id ? { ...s, ...patch } : s))
  const clearStickers = () => setStickers([])

  const currentStripProps = {
    photos,
    slotCount,
    layout,
    topText,
    botText,
    dateText,
    showDate,
    bgColor,
    frame,
    headerBg,
    headerColor,
    spacing,
    padding,
    radius,
    stickers,
    bw,
  }

  /* ── Crystal-Clear High-DPI Lossless PNG Download & Share ── */
  const handleDownloadOrShare = async (triggerShare = false) => {
    if (downloading) return
    setDownloading(true)
    try {
      const refWidth = stripRef.current?.offsetWidth || (layout === 'grid' ? 285 : 205)
      const { blob } = await exportStripBlob(currentStripProps, {
        format: 'image/png',
        quality: 1,
        scale: 6,
        refWidth,
      })

      if (!blob) throw new Error('Export produced empty image')
      const filename = `pico-photobooth-${layout}-hd.png`

      if (triggerShare && navigator.canShare) {
        const file = new File([blob], filename, { type: 'image/png' })
        if (navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({
              files: [file],
              title: 'Pico Photobooth Strip',
              text: 'Check out my photobooth strip from Pico! ♡',
            })
            setDownloaded(true)
            setTimeout(() => setDownloaded(false), 3000)
            setDownloading(false)
            return
          } catch (shareErr) {
            if (shareErr.name === 'AbortError') {
              setDownloading(false)
              return
            }
          }
        }
      }

      const link = document.createElement('a')
      link.download = filename
      const url = URL.createObjectURL(blob)
      link.href = url
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 2500)
      setDownloaded(true)
      setTimeout(() => setDownloaded(false), 3000)
    } catch (err) {
      console.error(err)
      alert('Download failed — please try again.')
    }
    setDownloading(false)
  }

  const globalFilter = bw ? 'grayscale(1) contrast(1.1)' : 'none'

  /* ── No photos ── */
  if (photos.length === 0) {
    return (
      <div className="min-h-[60vh] px-4 flex flex-col items-center justify-center gap-6" style={{ filter: globalFilter }}>
        <div className="animate-float"><Bunny size={90} wiggle /></div>
        <div className="font-caveat text-xl text-ink3 text-center">No photos yet! Go snap some first ♡</div>
        <button
          type="button"
          onClick={() => navigate('booth')}
          className="pico-btn pico-btn-lg w-full"
          style={{ maxWidth: 280 }}
        >
          <span>← GO TO BOOTH</span>
        </button>
      </div>
    )
  }

  return (
    <main
      className="studio-main max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-10 py-3 sm:py-6"
    >
      {/* Top-Centered Studio Title */}
      <div className="text-center mb-5 sm:mb-7 animate-slide-u">
        <div className="studio-title font-bangers text-[2.2rem] sm:text-[3rem] tracking-[6px] leading-none">
          🎞 STRIP STUDIO
        </div>
        <div className="font-caveat text-sm sm:text-lg text-ink3 mt-1">
          customize your strip ✦ drag stickers ✦ save HD or print ♡
        </div>
      </div>

      <div className="studio-layout">

        {/* ════════════════════════════════════
            LEFT — Auto-fitting Strip preview + full-size actions
        ════════════════════════════════════ */}
        <div ref={previewColRef} className={`studio-preview-col layout-${layout}`}>
          {/* Scaled wrapper shrinks smoothly for 3-4 vertical photos without shrinking buttons or UI */}
          <div
            className="mx-auto"
            style={{
              width: Math.round(previewDims.w * previewDims.scale),
              height: Math.round(previewDims.h * previewDims.scale),
              position: 'relative',
              flexShrink: 0,
            }}
          >
            <div
              style={{
                width: baseStripW,
                transform: `scale(${previewDims.scale})`,
                transformOrigin: 'top left',
              }}
            >
              <Strip
                stripRef={stripRef}
                photos={photos}
                slotCount={slotCount}
                layout={layout}
                topText={topText}
                botText={botText}
                dateText={dateText}
                showDate={showDate}
                bgColor={bgColor}
                frame={frame}
                headerBg={headerBg}
                headerColor={headerColor}
                spacing={spacing}
                padding={padding}
                radius={radius}
                stickers={stickers}
                activeSticker={activeSticker}
                onStickerMouseDown={startDrag}
                onStickerTouchStart={startDrag}
                onStickerDoubleClick={removeSticker}
                bw={bw}
              />
            </div>
          </div>

          {/* Action buttons */}
          <div className="w-full flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => setShowPrintModal(true)}
              className="pico-btn pico-btn-lg w-full"
            >
              <span>🖨️ DONE & PRINT</span>
            </button>

            <div className="flex gap-2 w-full">
              <button
                type="button"
                onClick={() => handleDownloadOrShare(false)}
                disabled={downloading}
                className="pico-btn pico-btn-sm is-active flex-1 sm:!min-h-[38px]"
              >
                <span>{downloading ? 'SAVING...' : downloaded ? '✓ SAVED!' : '⬇ SAVE PNG'}</span>
              </button>

              {stickers.length > 0 && (
                <button
                  type="button"
                  onClick={clearStickers}
                  className="pico-btn pico-btn-sm sm:!min-h-[38px]"
                  title="Clear all stickers"
                >
                  ✕ STICKERS
                </button>
              )}
            </div>
          </div>

          <div className="font-caveat text-[0.7rem] text-ink3 text-center leading-none" style={{ width: '100%' }}>
            tap to drag ✦ double-click to remove ♡
          </div>
        </div>

        {/* ════════════════════════════════════
            RIGHT — Sleek Zero-Scroll Tabbed Workbench
        ════════════════════════════════════ */}
        <div className="studio-panels-col">
          {/* Tab Switcher */}
          <div
            role="tablist"
            aria-label="Strip editing categories"
            className="flex flex-wrap sm:grid sm:grid-cols-4 gap-1.5 sm:gap-2"
          >
            {[
              { id: 'layout',   label: 'Layout' },
              { id: 'text',     label: 'Text' },
              { id: 'style',    label: 'Style' },
              { id: 'stickers', label: stickers.length ? `Stickers (${stickers.length})` : 'Stickers' },
            ].map((tab) => (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`pico-btn pico-btn-sm flex-1 min-w-[68px] sm:w-full !px-1.5 sm:!px-3.5 sm:!min-h-[46px] !text-[10px] sm:!text-[13px] !tracking-[0.2px] sm:!tracking-[1px] ${
                  activeTab === tab.id ? 'is-active' : ''
                }`}
              >
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Active Tab Body Card */}
          <ComicCard className="p-3.5 sm:p-6 lg:p-7" style={{ borderRadius: 8, boxShadow: '6px 6px 0 #111' }}>
            {activeTab === 'layout' && (
              <div className="space-y-4 sm:space-y-6">
                <div>
                  <div className="font-bangers text-sm sm:text-lg tracking-widest mb-2.5 pb-1.5 border-b-2 border-ink">
                    📐 FORMAT & SLOTS
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 mb-3">
                    <PillBtn active={layout === 'strip'} onClick={() => setLayout('strip')} className="w-full sm:!min-h-[46px] !px-2 sm:!text-[13px] !text-[10.5px]">
                      🎞️ Strip
                    </PillBtn>
                    <PillBtn active={layout === 'grid'} onClick={() => setLayout('grid')} className="w-full sm:!min-h-[46px] !px-2 sm:!text-[13px] !text-[10.5px]">
                      🖼️ 2×2 Card
                    </PillBtn>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {[1, 2, 3, 4].map(n => (
                      <PillBtn key={n} active={slotCount === n} onClick={() => setSlotCount(n)} className="w-full sm:!min-h-[44px] !px-1 !text-[10px] sm:!text-[12.5px] !tracking-[0.2px] sm:!tracking-[0.6px]">
                        {n} {n === 1 ? 'Pic' : 'Pics'}
                      </PillBtn>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="font-bangers text-sm sm:text-lg tracking-widest mb-2.5 pb-1.5 border-b-2 border-ink">
                    🖼 PHOTO FRAME STYLE
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {FRAMES.map(f => (
                      <PillBtn key={f.id} active={frame === f.id} onClick={() => setFrame(f.id)} className="w-full sm:!min-h-[44px] sm:!text-[12.5px]">
                        {f.label}
                      </PillBtn>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'text' && (
              <div className="space-y-4">
                <div className="font-bangers text-sm sm:text-lg tracking-widest mb-1 pb-1.5 border-b-2 border-ink">
                  ✏️ STRIP TEXT & HEADER
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3">
                  <div className="[&>div]:!mb-2">
                    <TextInput label="Top header" value={topText} onChange={setTopText} placeholder="PHOTO BOOTH" />
                  </div>
                  <div className="[&>div]:!mb-2">
                    <TextInput label="Bottom text" value={botText} onChange={setBotText} placeholder="♡ your text ♡" />
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-end gap-2 sm:gap-3">
                  <div className="flex-1 [&>div]:!mb-0">
                    <TextInput label="Date / caption" value={dateText} onChange={setDateText} placeholder="Date..." />
                  </div>
                  <label className="flex items-center gap-2 font-caveat text-sm text-ink3 cursor-pointer pb-1 shrink-0">
                    <input type="checkbox" checked={showDate} onChange={e => setShowDate(e.target.checked)} />
                    Show caption
                  </label>
                </div>

                <div className="pt-1 border-t border-ink/15 flex flex-wrap gap-5">
                  <div>
                    <div className="font-caveat text-xs text-ink3 mb-1.5 font-bold">Header Background</div>
                    <div className="flex gap-1.5 flex-wrap">
                      {HEADER_BG_COLORS.map(c => (
                        <button
                          type="button"
                          key={c}
                          onClick={() => setHeaderBg(c)}
                          aria-label={`Header background ${c}`}
                          style={{
                            width: 24, height: 24, background: c,
                            border: headerBg === c ? '3px solid #111' : '1.5px solid #aaa',
                            borderRadius: 5, cursor: 'pointer', flexShrink: 0,
                          }}
                        />
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="font-caveat text-xs text-ink3 mb-1.5 font-bold">Header Text</div>
                    <div className="flex gap-1.5 flex-wrap">
                      {HEADER_TEXT_COLORS.map(c => (
                        <button
                          type="button"
                          key={c}
                          onClick={() => setHeaderColor(c)}
                          aria-label={`Header text ${c}`}
                          style={{
                            width: 24, height: 24, background: c,
                            border: headerColor === c ? '3px solid #111' : '1.5px solid #aaa',
                            borderRadius: 5, cursor: 'pointer', flexShrink: 0,
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'style' && (
              <div className="space-y-4 sm:space-y-5">
                <div>
                  <div className="font-bangers text-sm sm:text-base tracking-widest mb-2.5 pb-1.5 border-b-2 border-ink">
                    🎨 STRIP BACKGROUND
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {BG_OPTIONS.map(opt => (
                      <button
                        type="button"
                        key={opt.value}
                        onClick={() => setBgColor(opt.value)}
                        className="font-sans font-extrabold uppercase px-2 py-2 text-[11px] sm:text-xs cursor-pointer transition-all duration-120"
                        style={{
                          background:
                            opt.value === 'stripe' ? 'repeating-linear-gradient(45deg,#fff,#fff 3px,#eee 3px,#eee 6px)'
                            : opt.value === 'dots'  ? 'radial-gradient(circle,#bbb 1px,transparent 1px) #f5f5f5'
                            : opt.value === 'hatch' ? 'repeating-linear-gradient(0deg,transparent,transparent 5px,#ddd 5px,#ddd 6px),repeating-linear-gradient(90deg,transparent,transparent 5px,#ddd 5px,#ddd 6px) #fafafa'
                            : opt.value,
                          backgroundSize: opt.value === 'stripe' ? '12px 12px' : opt.value === 'dots' ? '7px 7px' : undefined,
                          border: '2px solid #111111',
                          borderRadius: '0px',
                          outline: bgColor === opt.value ? '2px solid #111111' : (opt.value === '#111111' ? '1.5px solid #ffffff' : '1.5px solid #111111'),
                          outlineOffset: '-4px',
                          boxShadow: bgColor === opt.value ? '3.5px 3.5px 0 #111111' : '2px 2px 0 #111111',
                          color: opt.value === '#111111' ? '#ffffff' : '#111111',
                          fontFamily: "'Outfit', 'Plus Jakarta Sans', system-ui, sans-serif",
                        }}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="font-bangers text-sm sm:text-base tracking-widest mb-2.5 pb-1.5 border-b-2 border-ink">
                    📏 SPACING & CORNERS
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-3 gap-y-1">
                    <div className="[&>div]:!mb-1.5">
                      <SliderRow label="Gap" value={spacing} min={0} max={24} onChange={setSpacing} emoji="↕" />
                    </div>
                    <div className="[&>div]:!mb-1.5">
                      <SliderRow label="Padding" value={padding} min={4} max={30} onChange={setPadding} emoji="↔" />
                    </div>
                    <div className="[&>div]:!mb-1.5">
                      <SliderRow label="Round" value={radius} min={0} max={22} onChange={setRadius} emoji="○" />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'stickers' && (
              <div className="space-y-3.5">
                <div className="flex items-center justify-between pb-1.5 border-b-2 border-ink">
                  <span className="font-bangers text-sm sm:text-base tracking-widest">✨ STICKERS — TAP TO ADD</span>
                  {stickers.length > 0 && (
                    <button
                      type="button"
                      onClick={clearStickers}
                      className="text-[10.5px] font-extrabold uppercase tracking-wider text-red-600 hover:underline cursor-pointer bg-transparent border-none p-0"
                    >
                      ✕ Clear ({stickers.length})
                    </button>
                  )}
                </div>

                <div className="sticker-grid max-h-[34dvh] sm:max-h-[260px] overflow-y-auto pr-1 py-0.5 overscroll-contain">
                  {STICKERS.map((s, i) => (
                    <button
                      type="button"
                      key={i}
                      onClick={() => addSticker(s)}
                      className="border-2 border-black text-lg sm:text-xl cursor-pointer transition-all duration-120 hover:scale-110 active:scale-95 hover:bg-white flex items-center justify-center select-none min-h-[36px] sm:min-h-[42px]"
                      style={{
                        padding: '3px 0',
                        background: '#f6f6f6',
                        borderRadius: '0px',
                        boxShadow: '2.5px 2.5px 0 #000000',
                        lineHeight: 1.2,
                      }}
                    >
                      {s}
                    </button>
                  ))}
                </div>

                {stickers.length > 0 ? (
                  <div className="pt-2 border-t border-ink/15">
                    <div className="font-caveat text-xs font-bold text-ink3 mb-1.5">
                      Fine-tune placed stickers (drag on strip · double-click to remove):
                    </div>
                    <div className="flex flex-col gap-2 max-h-[135px] overflow-y-auto pr-1">
                      {stickers.map(s => (
                        <div
                          key={s.id}
                          className="flex items-center gap-2.5 p-1.5 rounded border border-ink/15"
                          style={{ background: activeSticker === s.id ? '#fdeef4' : '#f0ece0' }}
                        >
                          <span className="text-lg shrink-0">{s.emoji}</span>
                          <div className="flex-1 min-w-0 grid grid-cols-2 gap-2">
                            <div className="flex items-center gap-1.5">
                              <span className="font-caveat text-[11px] text-ink3 shrink-0">size</span>
                              <input
                                type="range" min={0.6} max={4.5} step={0.1} value={s.size}
                                onChange={e => updateSticker(s.id, { size: Number(e.target.value) })}
                                style={{ flex: 1, minWidth: 0, cursor: 'pointer' }}
                              />
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-caveat text-[11px] text-ink3 shrink-0">rot</span>
                              <input
                                type="range" min={-180} max={180} step={1} value={s.rotate}
                                onChange={e => updateSticker(s.id, { rotate: Number(e.target.value) })}
                                style={{ flex: 1, minWidth: 0, cursor: 'pointer' }}
                              />
                            </div>
                          </div>
                          <button
                            type="button"
                            aria-label="Remove sticker"
                            onClick={() => removeSticker(s.id)}
                            className="w-6 h-6 bg-black text-white border border-black cursor-pointer text-[10px] shrink-0 flex items-center justify-center hover:bg-red-600 transition-colors"
                            style={{ borderRadius: '0px', boxShadow: '1.5px 1.5px 0 #000' }}
                          >✕</button>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="font-caveat text-xs text-ink3 text-center">
                    tap to add ✦ drag to place ✦ double-click to remove ♡
                  </div>
                )}
              </div>
            )}
          </ComicCard>
        </div>
      </div>

      {/* Mobile & Portrait-Tablet Quick Bar (portaled to body so always fixed & visible) */}
      {createPortal(
        <div className="studio-mobile-dock" aria-label="Quick Studio Actions">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="pico-btn pico-btn-sm is-active shrink-0 !px-2.5 !text-[10px] sm:!text-[11px]"
          >
            <span>↑ TOP</span>
          </button>
          <button
            type="button"
            onClick={() => handleDownloadOrShare(false)}
            disabled={downloading}
            className="pico-btn pico-btn-sm pico-btn-secondary shrink-0 !px-3 !text-[10px] sm:!text-[11px]"
          >
            <span>{downloading ? '...' : downloaded ? '✓ SAVED' : '⬇ SAVE'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowPrintModal(true)}
            className="pico-btn pico-btn-sm flex-1 !text-[10.5px] sm:!text-[11.5px]"
          >
            <span>🖨️ PRINT</span>
          </button>
        </div>,
        document.body
      )}

      {/* Elegant Photobooth Print Modal */}
      <PrintModal
        isOpen={showPrintModal}
        onClose={() => setShowPrintModal(false)}
        stripProps={currentStripProps}
        refWidth={stripRef.current?.offsetWidth}
        onDownload={() => handleDownloadOrShare(false)}
        onShare={() => handleDownloadOrShare(true)}
        downloading={downloading}
        downloaded={downloaded}
      />
    </main>
  )
}