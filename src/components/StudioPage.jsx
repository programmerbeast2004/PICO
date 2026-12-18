import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { usePhotos } from '../hooks/usePhotos.js'
import {
  FRAMES, BG_OPTIONS, DATE_STR,
} from '../utils/constants.js'
import { loadOfficialEmojis } from '../utils/emojiApi.js'
import { PillBtn, ComicCard, SliderRow } from './UI.jsx'
import Strip from './Strip.jsx'
import Bunny from './Bunny.jsx'
import PrintModal from './PrintModal.jsx'
import { exportStripBlob } from '../utils/exportStrip.js'
import { STRIP_TEMPLATES } from '../templates/index.jsx'
import { POLAROID_PRESETS } from '../templates/vintagePolaroid.jsx'
import { EDITORIAL_LAYOUTS, isWideLayout } from '../utils/layoutPresets.js'

function RainbowColorBtn({ label, value, onChange, title }) {
  return (
    <label title={title} className="inline-flex items-center gap-1 cursor-pointer group">
      <span className="text-[10px] font-extrabold uppercase tracking-wider text-ink3 group-hover:text-ink transition-colors">
        {label}
      </span>
      <span
        className="w-6 h-6 shrink-0 border-2 border-ink rounded-md flex items-center justify-center overflow-hidden relative transition-transform duration-150 group-hover:scale-105 shadow-[1.5px_1.5px_0_#111111]"
        style={{
          background: 'conic-gradient(#f43f5e, #f59e0b, #22c55e, #3b82f6, #a855f7, #f43f5e)',
        }}
      >
        <input
          type="color"
          value={value}
          onChange={e => onChange(e.target.value)}
          aria-label={title}
          className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
        />
        <span
          className="w-2.5 h-2.5 rounded-full border border-ink pointer-events-none"
          style={{ background: value }}
        />
      </span>
    </label>
  )
}

export default function StudioPage({ navigate, bw }) {
  const [photos] = usePhotos()

  const [layout, setLayout] = useState('strip')  // 'strip' | 'grid'
  const [topText, setTopText] = useState('PHOTO BOOTH')
  const [botText, setBotText] = useState('PICO ♡')
  const [dateText, setDateText] = useState(DATE_STR)
  const [bgColor, setBgColor] = useState('#ffffff')
  const [frame, setFrame] = useState('fr-classic')
  const [slotCount, setSlotCount] = useState(photos.length >= 2 ? Math.min(4, photos.length) : (photos.length === 1 ? 1 : 4))
  const [headerBg, setHeaderBg] = useState('#111111')
  const [headerColor, setHeaderColor] = useState('#ffffff')
  const [botColor, setBotColor] = useState('')
  const [spacing, setSpacing] = useState(10)
  const [padding, setPadding] = useState(14)
  const [radius, setRadius] = useState(0)
  const [stickers, setStickers] = useState([])
  const [activeSticker, setActive] = useState(null)
  const [activeTab, setActiveTab] = useState('layout') // 'layout' | 'text' | 'style' | 'stickers'
  const [stickerCategory, setStickerCategory] = useState('cute')
  const [hoveredCat, setHoveredCat] = useState(null)
  const [stickerQuery, setStickerQuery] = useState('')
  const [emojiData, setEmojiData] = useState({ groups: [], allItems: [] })
  const [emojisLoading, setEmojisLoading] = useState(false)
  const emojiGridRef = useRef(null)
  const emojiBoxRef = useRef(null)

  useEffect(() => {
    if (activeTab !== 'stickers' || emojiData.groups.length > 0) return
    let active = true
    setEmojisLoading(true)
    loadOfficialEmojis().then(data => {
      if (!active) return
      setEmojiData(data)
      setEmojisLoading(false)
    })
    return () => { active = false }
  }, [activeTab, emojiData.groups.length])
  const [downloading, setDownloading] = useState(false)
  const [downloaded, setDownloaded] = useState(false)
  const [showPrintModal, setShowPrintModal] = useState(false)
  const [showScrollTop, setShowScrollTop] = useState(false)
  const [template, setTemplate] = useState('none')
  const [ticketOrientation, setTicketOrientation] = useState('sideways')
  const [polaroidPreset, setPolaroidPreset] = useState('dusty-sepia')
  const [previewDims, setPreviewDims] = useState({ w: 250, h: 420, scale: 1 })

  useEffect(() => {
    const checkScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop || 0
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
      setShowScrollTop(y > 160 || (maxScroll > 40 && y >= maxScroll - 32))
    }
    checkScroll()
    window.addEventListener('scroll', checkScroll, { passive: true })
    window.addEventListener('resize', checkScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', checkScroll)
      window.removeEventListener('resize', checkScroll)
    }
  }, [])

  const previewColRef = useRef(null)
  const stripRef = useRef(null)
  const dragInfo = useRef(null)  // null = idle | { id, offX, offY } = dragging

  // Base unscaled width of the Strip preview; auto-shrinks only the preview box when 3-4 pics grow tall
  const baseStripW = isWideLayout(layout) ? 360 : 284

  useEffect(() => {
    const updatePreviewScale = () => {
      const stripEl = stripRef.current
      if (!stripEl) return
      const natW = stripEl.offsetWidth || baseStripW
      const natH = stripEl.offsetHeight || 400
      const vw = window.innerWidth
      const vh = window.innerHeight
      const colW = previewColRef.current?.clientWidth ? previewColRef.current.clientWidth - 8 : vw - 32
      const availH = vw >= 900 ? Math.max(260, vh - 275) : Math.max(220, vh * 0.48)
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
    }
    window.addEventListener('resize', updatePreviewScale)
    return () => {
      window.removeEventListener('resize', updatePreviewScale)
      ro?.disconnect()
    }
  }, [baseStripW, layout, slotCount, photos.length, padding, spacing, radius, topText, botText, dateText, frame, template, ticketOrientation, polaroidPreset])

  /* ── Sticker helpers ── */
  const addSticker = (emoji) => {
    setStickers(prev => [...prev, {
      id: Date.now() + Math.random(),
      emoji,
      x: 15 + Math.random() * 100,
      y: 40 + Math.random() * 200,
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
      const x = (cx - rect.left) / scaleFactor - dragInfo.current.offX
      const y = (cy - rect.top) / scaleFactor - dragInfo.current.offY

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
    window.addEventListener('mouseup', onUp)
    /* passive:false needed so preventDefault() can fire WHEN dragging;
       but we only reach preventDefault if dragInfo.current !== null */
    window.addEventListener('touchmove', onMove, { passive: false })
    window.addEventListener('touchend', onUp)

    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
      window.removeEventListener('touchmove', onMove)
      window.removeEventListener('touchend', onUp)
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
    bgColor,
    frame,
    headerBg,
    headerColor,
    botColor: botColor || null,
    spacing,
    padding,
    radius,
    stickers,
    bw,
    template,
    ticketOrientation,
    polaroidPreset,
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
                template={template}
                ticketOrientation={ticketOrientation}
                polaroidPreset={polaroidPreset}
                topText={topText}
                botText={botText}
                dateText={dateText}
                bgColor={bgColor}
                frame={frame}
                headerBg={headerBg}
                headerColor={headerColor}
                botColor={botColor || null}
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

          {/* Action button */}
          <div className="w-full">
            <button
              type="button"
              onClick={() => setShowPrintModal(true)}
              className="pico-btn pico-btn-lg w-full"
            >
              <span>DONE</span>
            </button>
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
            className="flex flex-wrap sm:grid sm:grid-cols-5 gap-2"
          >
            {[
              { id: 'layout', label: 'Layout' },
              { id: 'text', label: 'Text' },
              { id: 'style', label: 'Style' },
              { id: 'stickers', label: 'Emojis' },
              { id: 'template', label: 'Templates' },
            ].map((tab) => (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`pico-btn pico-btn-sm flex-1 basis-[calc(33.333%-6px)] sm:basis-auto min-w-[96px] sm:min-w-0 sm:w-full !px-3 sm:!px-2.5 sm:!min-h-[44px] !text-[10.5px] sm:!text-[11px] lg:!text-[12px] !tracking-[0.3px] sm:!tracking-[0.5px] ${activeTab === tab.id ? 'is-active' : ''
                  }`}
              >
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Active Tab Body Card (consistent min-height prevents layout jump across tab switches) */}
          <ComicCard className="p-3.5 sm:p-6 lg:p-7 sm:min-h-[345px]" style={{ borderRadius: 8, boxShadow: '6px 6px 0 #111' }}>
            {activeTab === 'layout' && (
              <div className="space-y-4 sm:space-y-6">
                <div>
                  <div className="font-bangers text-sm sm:text-lg tracking-widest mb-2.5 pb-1.5 border-b-2 border-ink">
                    📐 FORMAT & SLOTS
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 mb-3">
                    <PillBtn active={layout === 'strip'} onClick={() => setLayout('strip')} className="w-full sm:!min-h-[46px] !px-3 sm:!text-[13px] !text-[10.5px]">
                      🎞️ Strip
                    </PillBtn>
                    <PillBtn active={layout === 'grid'} onClick={() => setLayout('grid')} className="w-full sm:!min-h-[46px] !px-3 sm:!text-[13px] !text-[10.5px]">
                      🖼️ 2×2 Card
                    </PillBtn>
                  </div>
                  <div className="grid grid-cols-4 gap-2 mb-3">
                    {[1, 2, 3, 4].map(n => (
                      <PillBtn key={n} active={slotCount === n} onClick={() => setSlotCount(n)} className="w-full sm:!min-h-[44px] !px-2 sm:!px-3 !text-[10px] sm:!text-[12px] !tracking-[0.2px] sm:!tracking-[0.6px]">
                        {n} {n === 1 ? 'Pic' : 'Pics'}
                      </PillBtn>
                    ))}
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                    {EDITORIAL_LAYOUTS.map((ed) => {
                      const active = layout === ed.id
                      return (
                        <button
                          key={ed.id}
                          type="button"
                          onClick={() => {
                            setLayout(ed.id)
                            setSlotCount(ed.slots)
                          }}
                          className={`rounded-lg border-[1.5px] border-ink px-1.5 py-1.5 text-center cursor-pointer transition-all ${
                            active
                              ? 'bg-ink text-white shadow-[2px_2px_0_rgba(17,17,17,0.3)]'
                              : 'bg-[#faf8f3] text-ink hover:bg-white'
                          }`}
                        >
                          <div className="text-[10px] font-extrabold tracking-wide leading-tight">{ed.label}</div>
                        </button>
                      )
                    })}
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

            {activeTab === 'text' && (() => {
              const resolvedBotColor = botColor || (bgColor === '#111111' ? '#bbbbbb' : '#555555')
              const headerPresets = ['PHOTO BOOTH', 'MEMORIES', 'PICO CLUB', 'GOOD TIMES']
              const footerPresets = ['PICO ♡', 'besties', 'xoxo', 'luv u']
              const datePresets = [DATE_STR, '2026 ♡', 'cafe day']

              const resetTextDefaults = () => {
                setTopText('PHOTO BOOTH')
                setBotText('PICO ♡')
                setDateText(DATE_STR)
                setHeaderBg('#111111')
                setHeaderColor('#ffffff')
                setBotColor('')
              }

              return (
                <div className="space-y-3 animate-fade-in">
                  <div className="flex items-center justify-between gap-2 pb-1.5 border-b-2 border-ink">
                    <span className="font-bangers text-sm sm:text-lg tracking-widest">✏️ STRIP TEXT &amp; COLOURS</span>
                    <div className="flex items-center gap-2.5">
                      <span className="font-caveat text-xs sm:text-sm text-ink3 hidden sm:inline">
                        clear any field to hide ♡
                      </span>
                      <button
                        type="button"
                        onClick={resetTextDefaults}
                        className="px-2 py-0.5 rounded-md border-[1.5px] border-ink bg-[#faf8f3] hover:bg-ink hover:text-white text-[10px] font-extrabold uppercase tracking-wider cursor-pointer transition-colors"
                      >
                        Reset
                      </button>
                    </div>
                  </div>

                  {/* Row 1: Full-Width Top Header Bento Card */}
                  <div
                    className="bg-[#faf8f3] border-2 border-ink rounded-xl p-3 space-y-2"
                    style={{ boxShadow: '3px 3px 0 #111111' }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bangers text-xs sm:text-sm tracking-wider text-ink">TOP HEADER</span>
                      <div className="flex items-center gap-2.5">
                        <RainbowColorBtn
                          label="Bg"
                          value={headerBg}
                          onChange={setHeaderBg}
                          title="Pick header background color"
                        />
                        <RainbowColorBtn
                          label="Txt"
                          value={headerColor}
                          onChange={setHeaderColor}
                          title="Pick header text color"
                        />
                      </div>
                    </div>

                    <input
                      className="font-caveat border-2 border-ink w-full px-3 py-1.5 text-base bg-white rounded-lg outline-none font-bold transition-all duration-150 focus:bg-[#fdeef4]/35"
                      value={topText}
                      onChange={e => setTopText(e.target.value)}
                      placeholder="Leave empty to hide top header"
                    />

                    <div className="flex flex-wrap items-center gap-1.5">
                      {headerPresets.map(preset => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setTopText(preset)}
                          className={`px-2 py-0.5 rounded-md border text-[10px] font-extrabold uppercase tracking-wider cursor-pointer transition-colors ${
                            topText === preset
                              ? 'bg-ink text-white border-ink'
                              : 'bg-white text-ink3 border-ink/20 hover:border-ink hover:text-ink'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Row 2: Bottom Text & Date/Caption 2-Column Bento */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div
                      className="bg-[#faf8f3] border-2 border-ink rounded-xl p-3 flex flex-col justify-between gap-2"
                      style={{ boxShadow: '3px 3px 0 #111111' }}
                    >
                      <div className="flex items-center justify-between gap-2 min-h-[24px]">
                        <span className="font-bangers text-xs sm:text-sm tracking-wider text-ink">BOTTOM TEXT</span>
                        <RainbowColorBtn
                          label="Clr"
                          value={resolvedBotColor}
                          onChange={setBotColor}
                          title="Pick footer text color"
                        />
                      </div>
                      <input
                        className="font-caveat border-2 border-ink w-full px-3 py-1.5 text-base bg-white rounded-lg outline-none font-bold transition-all duration-150 focus:bg-[#fdeef4]/35"
                        value={botText}
                        onChange={e => setBotText(e.target.value)}
                        placeholder="Leave empty to hide"
                      />
                      <div className="flex flex-wrap items-center gap-1.5">
                        {footerPresets.map(preset => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setBotText(preset)}
                            className={`px-2 py-0.5 rounded-md border text-[10px] font-extrabold tracking-wide cursor-pointer transition-colors ${
                              botText === preset
                                ? 'bg-ink text-white border-ink'
                                : 'bg-white text-ink3 border-ink/20 hover:border-ink hover:text-ink'
                            }`}
                          >
                            {preset}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div
                      className="bg-[#faf8f3] border-2 border-ink rounded-xl p-3 flex flex-col justify-between gap-2"
                      style={{ boxShadow: '3px 3px 0 #111111' }}
                    >
                      <div className="flex items-center justify-between gap-2 min-h-[24px]">
                        <span className="font-bangers text-xs sm:text-sm tracking-wider text-ink">DATE / CAPTION</span>
                        <button
                          type="button"
                          onClick={() => setDateText(dateText ? '' : DATE_STR)}
                          className="px-2 py-0.5 rounded-md border-[1.5px] border-ink bg-white hover:bg-ink hover:text-white text-[10px] font-extrabold uppercase tracking-wider cursor-pointer transition-colors"
                        >
                          {dateText ? 'Hide' : 'Today'}
                        </button>
                      </div>
                      <input
                        className="font-caveat border-2 border-ink w-full px-3 py-1.5 text-base bg-white rounded-lg outline-none font-bold transition-all duration-150 focus:bg-[#fdeef4]/35"
                        value={dateText}
                        onChange={e => setDateText(e.target.value)}
                        placeholder="Leave empty to hide"
                      />
                      <div className="flex flex-wrap items-center gap-1.5">
                        {datePresets.map(preset => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setDateText(preset)}
                            className={`px-2 py-0.5 rounded-md border text-[10px] font-extrabold tracking-wide cursor-pointer transition-colors ${
                              dateText === preset
                                ? 'bg-ink text-white border-ink'
                                : 'bg-white text-ink3 border-ink/20 hover:border-ink hover:text-ink'
                            }`}
                          >
                            {preset}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Row 3: Live Mini Contrast Preview */}
                  <div className="bg-white border-2 border-ink rounded-xl px-3 py-2 flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-ink3 shrink-0">Header:</span>
                      <span
                        className="px-2.5 py-0.5 rounded border border-ink font-bangers text-xs tracking-widest truncate max-w-[160px]"
                        style={{
                          background: topText.trim() ? headerBg : '#f3efe5',
                          color: topText.trim() ? headerColor : '#888888',
                        }}
                      >
                        {topText.trim() || 'HIDDEN'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-ink3 shrink-0">Footer:</span>
                      <span
                        className="px-2 py-0.5 rounded border border-ink/25 font-caveat text-sm font-bold truncate max-w-[190px]"
                        style={{
                          background: bgColor === '#111111' ? '#111111' : '#faf8f3',
                          color: resolvedBotColor,
                        }}
                      >
                        {[botText.trim(), dateText.trim()].filter(Boolean).join(' · ') || 'Hidden'}
                      </span>
                    </div>
                  </div>
                </div>
              )
            })()}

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
                              : opt.value === 'dots' ? 'radial-gradient(circle,#bbb 1px,transparent 1px) #f5f5f5'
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

            {activeTab === 'stickers' && (() => {
              const q = stickerQuery.trim().toLowerCase()
              const filteredItems = q
                ? emojiData.allItems.filter(item => item.search.includes(q)).slice(0, 140)
                : []

              const activeGroup = emojiData.groups.find(g => g.id === stickerCategory) || emojiData.groups[0]

              const renderEmojiBtn = (char, key, title) => {
                const isTextSticker = char.length > 2 && !/\p{Extended_Pictographic}/u.test(char)
                return (
                  <button
                    type="button"
                    key={key}
                    onClick={() => addSticker(char)}
                    title={title || char}
                    aria-label={`Add ${title || char}`}
                    className={`h-10 sm:h-11 w-full rounded-lg border border-ink/[0.09] bg-transparent hover:border-ink/35 hover:bg-[#fdeef4] active:scale-95 transition-all duration-100 flex items-center justify-center cursor-pointer select-none whitespace-nowrap overflow-hidden ${
                      isTextSticker
                        ? 'px-1.5 text-[11px] sm:text-xs font-extrabold tracking-tight text-ink'
                        : 'text-[24px] sm:text-[26px] leading-none'
                    }`}
                  >
                    {char}
                  </button>
                )
              }

              const categoryNavIcons = {
                cute: <Bunny size={21} animate={false} />,
                '0': (
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M8 14s1.5 2 4 2 4-2 4-2" />
                    <line x1="9" y1="9" x2="9.01" y2="9" />
                    <line x1="15" y1="9" x2="15.01" y2="9" />
                  </svg>
                ),
                '1': (
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M18 11V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2" />
                    <path d="M14 10V4a2 2 0 0 0-2-2 2 2 0 0 0-2 2v2" />
                    <path d="M10 10.5V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2v8" />
                    <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />
                  </svg>
                ),
                '3': (
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="11" cy="4" r="2" />
                    <circle cx="18" cy="8" r="2" />
                    <circle cx="20" cy="16" r="2" />
                    <path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z" />
                  </svg>
                ),
                '4': (
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
                    <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
                    <line x1="6" y1="2" x2="6" y2="4" />
                    <line x1="10" y1="2" x2="10" y2="4" />
                    <line x1="14" y1="2" x2="14" y2="4" />
                  </svg>
                ),
                '6': (
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" />
                    <path d="m12 7 3.5 2.5-1.3 4.2H9.8L8.5 9.5Z" />
                  </svg>
                ),
                '5': (
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" />
                    <circle cx="7" cy="17" r="2" />
                    <circle cx="17" cy="17" r="2" />
                  </svg>
                ),
                '7': (
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
                    <path d="M9 18h6" />
                    <path d="M10 22h4" />
                  </svg>
                ),
                kaomoji: (
                  <span className="text-[10px] font-black tracking-tighter leading-none" aria-hidden="true">
                    ^ω^
                  </span>
                ),
              }

              const selectCategory = (id) => {
                setStickerCategory(id)
                if (emojiGridRef.current) {
                  emojiGridRef.current.scrollTop = 0
                }
              }

              return (
                <div className="space-y-3">
                  <div className="flex items-center justify-between pb-1.5 border-b-2 border-ink">
                    <span className="font-bangers text-sm sm:text-lg tracking-widest">✨ EMOJIS</span>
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

                  {/* PICO Comic-Cafe Styled Emoji & Cute Sticker Box */}
                  <div
                    ref={emojiBoxRef}
                    className="relative border-2 border-ink rounded-xl overflow-hidden bg-[#faf8f3]"
                    style={{ boxShadow: '4px 4px 0 #111111' }}
                  >
                    {/* Search Input */}
                    <div className="px-2.5 pt-2 pb-1.5 bg-white border-b border-ink/10">
                      <div className="relative flex items-center bg-[#faf8f3] border-2 border-ink/25 focus-within:border-ink rounded-lg px-2.5 py-1 transition-colors">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="text-ink3 shrink-0 mr-2" aria-hidden="true">
                          <circle cx="11" cy="11" r="8" />
                          <path d="m21 21-4.3-4.3" />
                        </svg>
                        <input
                          type="text"
                          value={stickerQuery}
                          onChange={e => setStickerQuery(e.target.value)}
                          placeholder="Search emojis…"
                          aria-label="Search emojis"
                          className="w-full bg-transparent border-0 outline-none text-xs sm:text-[13px] font-medium text-ink placeholder:text-ink3/75"
                        />
                        {stickerQuery && (
                          <button
                            type="button"
                            onClick={() => setStickerQuery('')}
                            aria-label="Clear search"
                            className="ml-1 w-4 h-4 rounded-full bg-ink/15 hover:bg-ink hover:text-white text-[10px] font-bold flex items-center justify-center cursor-pointer shrink-0 transition-colors border-0"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Adaptive Borderless Emoji & Sticker Grid */}
                    <div
                      ref={emojiGridRef}
                      className={`px-2.5 py-2 overflow-y-auto overscroll-contain bg-white transition-[height] duration-200 ${
                        stickers.length > 0
                          ? 'h-[clamp(115px,20dvh,175px)] sm:h-[clamp(130px,22dvh,185px)]'
                          : 'h-[clamp(145px,26dvh,225px)] sm:h-[clamp(170px,29dvh,245px)]'
                      }`}
                    >
                      {emojisLoading && emojiData.groups.length === 0 ? (
                        <div className="h-full flex items-center justify-center font-caveat text-base text-ink3">
                          Loading emojis… ♡
                        </div>
                      ) : q ? (
                        filteredItems.length > 0 ? (
                          <div>
                            <div className="text-[11px] font-extrabold uppercase tracking-wider text-ink3 mb-1.5 px-1">
                              Results ({filteredItems.length})
                            </div>
                            <div className="grid grid-cols-6 sm:grid-cols-7 gap-1.5">
                              {filteredItems.map((item, idx) =>
                                renderEmojiBtn(item.char, `search-${idx}-${item.char}`, item.label)
                              )}
                            </div>
                          </div>
                        ) : (
                          <div className="h-full flex flex-col items-center justify-center text-center gap-1.5">
                            <span className="font-caveat text-base text-ink3">No matching emojis found ♡</span>
                            <button
                              type="button"
                              onClick={() => setStickerQuery('')}
                              className="text-xs font-extrabold uppercase tracking-wider underline text-ink bg-transparent border-0 cursor-pointer"
                            >
                              Show all
                            </button>
                          </div>
                        )
                      ) : activeGroup ? (
                        <div>
                          <div className="text-[11px] font-extrabold uppercase tracking-wider text-ink3 mb-1.5 px-1">
                            {activeGroup.label}
                          </div>
                          <div className={`grid gap-1.5 ${
                            activeGroup.id === 'kaomoji'
                              ? 'grid-cols-2 sm:grid-cols-3'
                              : 'grid-cols-6 sm:grid-cols-7'
                          }`}>
                            {activeGroup.items.map((item, idx) =>
                              renderEmojiBtn(item.char, `${activeGroup.id}-${idx}-${item.char}`, item.label)
                            )}
                          </div>
                        </div>
                      ) : null}
                    </div>

                    {/* Bottom Category Icon Bar */}
                    {!q && emojiData.groups.length > 0 && (() => {
                      const showCatTooltip = (btnEl, label) => {
                        const boxEl = emojiBoxRef.current
                        if (!btnEl || !boxEl) return
                        const btnRect = btnEl.getBoundingClientRect()
                        const boxRect = boxEl.getBoundingClientRect()
                        const centerPx = btnRect.left - boxRect.left + btnRect.width / 2
                        const bottomPx = boxRect.bottom - btnRect.top + 6
                        setHoveredCat({ label, centerPx, bottomPx })
                      }

                      return (
                        <>
                          {hoveredCat && (
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute z-20 -translate-x-1/2 px-2 py-0.5 rounded-md bg-ink text-white text-[10px] font-extrabold uppercase tracking-wider whitespace-nowrap shadow-[2px_2px_0_rgba(17,17,17,0.22)]"
                              style={{
                                left: `clamp(42px, ${hoveredCat.centerPx}px, calc(100% - 42px))`,
                                bottom: hoveredCat.bottomPx,
                              }}
                            >
                              {hoveredCat.label}
                            </div>
                          )}
                          <div
                            role="tablist"
                            aria-label="Emoji categories"
                            onMouseLeave={() => setHoveredCat(null)}
                            className="flex items-center justify-center flex-wrap sm:flex-nowrap gap-1 sm:gap-1.5 px-2 py-1.5 border-t-2 border-ink bg-[#faf8f3]"
                          >
                            {emojiData.groups.map((cat) => {
                              const active = (activeGroup?.id || stickerCategory) === cat.id
                              const tip = cat.shortLabel || cat.label
                              return (
                                <button
                                  key={cat.id}
                                  type="button"
                                  role="tab"
                                  aria-selected={active}
                                  aria-label={cat.label}
                                  title={tip}
                                  onClick={() => selectCategory(cat.id)}
                                  onMouseEnter={(e) => showCatTooltip(e.currentTarget, tip)}
                                  onFocus={(e) => showCatTooltip(e.currentTarget, tip)}
                                  onBlur={() => setHoveredCat(null)}
                                  className={`w-8 h-8 sm:w-9 sm:h-9 shrink-0 rounded-lg flex items-center justify-center border-[1.5px] cursor-pointer transition-all ${
                                    active
                                      ? 'bg-ink text-white border-ink shadow-[2px_2px_0_rgba(17,17,17,0.28)]'
                                      : 'bg-white/75 text-ink3 border-transparent hover:text-ink hover:bg-white hover:border-ink/25'
                                  }`}
                                >
                                  {categoryNavIcons[cat.id]}
                                </button>
                              )
                            })}
                          </div>
                        </>
                      )
                    })()}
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
              )
            })()}

            {activeTab === 'template' && (
              <div className="space-y-3 animate-fade-in">
                <div className="flex items-center justify-between gap-2 pb-1.5 border-b-2 border-ink">
                  <span className="font-bangers text-sm sm:text-lg tracking-widest">✦ TEMPLATES</span>
                  {template !== 'none' && (
                    <button
                      type="button"
                      onClick={() => setTemplate('none')}
                      className="px-2 py-0.5 rounded-md border-[1.5px] border-ink bg-[#faf8f3] hover:bg-ink hover:text-white text-[10px] font-extrabold uppercase tracking-wider cursor-pointer transition-colors"
                    >
                      Reset Default
                    </button>
                  )}
                </div>

                {template === 'theater-ticket' && slotCount === 1 && (
                  <div className="bg-[#faf8f3] border-2 border-ink rounded-xl p-2.5 flex items-center justify-between gap-2">
                    <span className="font-bangers text-xs tracking-wider text-ink">1-PIC TICKET ORIENTATION</span>
                    <div className="flex items-center gap-1.5">
                      {[
                        { id: 'sideways', label: 'Sideways' },
                        { id: 'portrait', label: 'Portrait' },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setTicketOrientation(opt.id)}
                          className={`px-2.5 py-1 rounded-md border-[1.5px] text-[10.5px] font-extrabold uppercase tracking-wider cursor-pointer transition-colors ${
                            ticketOrientation === opt.id
                              ? 'bg-ink text-white border-ink'
                              : 'bg-white text-ink3 border-ink/25 hover:border-ink hover:text-ink'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {template === 'vintage-polaroid' && (
                  <div className="bg-[#faf8f3] border-2 border-ink rounded-xl p-2.5 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bangers text-xs tracking-wider text-ink">DUSTY FILM PRESET</span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {POLAROID_PRESETS.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setPolaroidPreset(p.id)}
                          className={`px-2.5 py-1 rounded-md border-[1.5px] text-[10.5px] font-extrabold uppercase tracking-wider cursor-pointer transition-colors inline-flex items-center gap-1.5 ${
                            polaroidPreset === p.id
                              ? 'bg-ink text-white border-ink'
                              : 'bg-white text-ink3 border-ink/25 hover:border-ink hover:text-ink'
                          }`}
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-black/25 shrink-0"
                            style={{ background: p.paperBg }}
                          />
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="max-h-[300px] sm:max-h-[330px] overflow-y-auto pr-1.5 pb-1.5 grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {STRIP_TEMPLATES.map((tpl) => {
                    const active = template === tpl.id
                    const Thumb = tpl.Thumb
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => setTemplate(tpl.id)}
                        className={`text-left rounded-xl border-2 border-ink p-2.5 cursor-pointer transition-all flex flex-col gap-2 ${
                          active
                            ? 'bg-[#fdeef4] shadow-[4px_4px_0_#111111]'
                            : 'bg-[#faf8f3] hover:bg-white shadow-[2px_2px_0_#111111]'
                        }`}
                      >
                        <div className="w-full h-24 rounded-lg bg-white border border-ink/20 flex items-center justify-center p-2">
                          <Thumb />
                        </div>
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-bangers text-xs sm:text-sm tracking-wider text-ink">{tpl.name}</span>
                          {active && (
                            <span className="px-1.5 py-0.5 rounded bg-ink text-white text-[9px] font-extrabold uppercase">ACTIVE</span>
                          )}
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </ComicCard>
        </div>
      </div>

      {/* Floating round black scroll-to-top button (slides in when scrolled down) */}
      {createPortal(
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll to top"
          title="Scroll to top"
          aria-hidden={!showScrollTop}
          tabIndex={showScrollTop ? 0 : -1}
          style={{ bottom: 'calc(16px + env(safe-area-inset-bottom, 0px))' }}
          className={`fixed right-4 z-[9000] w-11 h-11 rounded-full bg-[#111111] text-white border-2 border-[#111111] p-[3px] flex items-center justify-center shadow-[0_4px_14px_rgba(0,0,0,0.28)] hover:bg-black/85 active:scale-95 transition-all duration-300 ease-out cursor-pointer ${
            showScrollTop
              ? 'opacity-100 translate-y-0 pointer-events-auto'
              : 'opacity-0 translate-y-6 pointer-events-none'
          }`}
        >
          <span className="w-full h-full rounded-full border-[1.5px] border-white flex items-center justify-center">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 19V5" />
              <path d="m5 12 7-7 7 7" />
            </svg>
          </span>
        </button>,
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