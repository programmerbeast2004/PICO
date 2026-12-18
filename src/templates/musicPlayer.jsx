import { stripBgStyle } from '../components/Strip.jsx'
import {
  drawStripBackground,
  getThemedFrameMetrics,
  getSlotFrameStyle,
  getFrameRadii,
  drawFrameBackdropCanvas,
  drawFrameStrokeCanvas,
} from '../utils/exportStrip.js'
import { isWideLayout, getStripGridConfig, getSlotGridPlacement, computeCanvasLayoutSlots } from '../utils/layoutPresets.js'

export function MusicPlayerStrip({
  stripRef,
  photos,
  slotCount,
  layout = 'strip',
  frame = 'fr-classic',
  topText,
  botText,
  dateText,
  bgColor = '#ffffff',
  botColor,
  spacing = 10,
  padding = 14,
  radius = 0,
  stickers = [],
  activeSticker,
  onStickerMouseDown,
  onStickerTouchStart,
  onStickerDoubleClick,
  bw,
}) {
  const displayCount = Math.min(slotCount, 4)
  const activePhotos = photos.slice(0, displayCount)
  const { isGrid, templateCols } = getStripGridConfig(layout)
  const filter = bw ? 'grayscale(1) contrast(1.1)' : 'none'

  // Default to sleek Spotify-style pitch black unless user explicitly picks another strip bg
  const useDarkDefault = bgColor === '#ffffff' || bgColor === '#111111'
  const bg = useDarkDefault ? { background: '#0c0c0c' } : stripBgStyle(bgColor)
  const fg = useDarkDefault ? '#ffffff' : '#111111'
  const muted = useDarkDefault ? 'rgba(255,255,255,0.55)' : 'rgba(17,17,17,0.55)'
  const trackBg = useDarkDefault ? 'rgba(255,255,255,0.28)' : 'rgba(17,17,17,0.22)'

  const songTitle = (botText && botText.trim()) ? botText : 'PICO ♡'
  const artistLine = (dateText && dateText.trim()) ? dateText : (topText && topText.trim() ? topText : '')
  const pad = Math.max(10, Math.min(16, padding))
  const slotGap = Math.max(6, Math.min(14, spacing))

  return (
    <div
      ref={stripRef}
      style={{
        width: '100%',
        boxSizing: 'border-box',
        ...bg,
        border: `1.5px solid ${useDarkDefault ? '#262626' : '#dcd8cf'}`,
        boxShadow: '0 8px 24px rgba(0,0,0,0.22)',
        padding: `${pad}px ${pad}px ${pad + 2}px`,
        display: 'flex',
        flexDirection: 'column',
        gap: slotGap,
        position: 'relative',
        borderRadius: radius,
        userSelect: 'none',
        filter,
        overflow: 'hidden',
        color: fg,
      }}
    >
      {/* Top Player Bar: Close (✕) · Playlist/Header · More (•••) */}
      <div className="flex items-center justify-between px-0.5" style={{ color: fg }}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" aria-hidden="true">
          <path d="M18 6 6 18" />
          <path d="m6 6 12 12" />
        </svg>

        {topText && topText.trim() && (
          <span
            className="truncate max-w-[65%] uppercase"
            style={{ fontSize: '0.52rem', fontWeight: 700, letterSpacing: '1.5px', opacity: 0.72 }}
          >
            {topText}
          </span>
        )}

        <div className="flex items-center gap-1" aria-hidden="true">
          <span className="w-1.5 h-1.5 rounded-full" style={{ background: fg }} />
          <span className="w-1.5 h-1.5 rounded-full" style={{ background: fg }} />
          <span className="w-1.5 h-1.5 rounded-full" style={{ background: fg }} />
        </div>
      </div>

      {/* Photo Slots */}
      <div
        style={{
          display: isGrid ? 'grid' : 'flex',
          gridTemplateColumns: templateCols,
          flexDirection: isGrid ? undefined : 'column',
          gap: slotGap,
          width: '100%',
        }}
      >
        {Array.from({ length: displayCount }).map((_, i) => {
          const photo = activePhotos[i]
          const placement = getSlotGridPlacement(layout, i)
          const isBentoTall = placement.gridRow && String(placement.gridRow).includes('span 2')
          const fStyle = getSlotFrameStyle(frame, radius, 'none', 2, useDarkDefault ? '#1c1c1c' : '#eae6de')
          return (
            <div
              key={i}
              className={`relative ${fStyle.wrapperClass}`}
              style={{
                ...placement,
                ...fStyle.wrapperStyle,
                height: isBentoTall ? '100%' : undefined,
                display: isBentoTall ? 'flex' : undefined,
                flexDirection: isBentoTall ? 'column' : undefined,
                overflow: fStyle.isCustomFrame ? 'visible' : 'hidden',
              }}
            >
              <div
                className="w-full relative overflow-hidden"
                style={{
                  aspectRatio: isBentoTall ? undefined : '4 / 3',
                  flex: isBentoTall ? 1 : undefined,
                  height: isBentoTall ? '100%' : undefined,
                  borderRadius: fStyle.innerRadius,
                  backgroundColor: useDarkDefault ? '#1c1c1c' : '#eae6de',
                }}
              >
                {photo ? (
                  <img
                    src={photo.url}
                    alt={`Photo ${i + 1}`}
                    crossOrigin="anonymous"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      display: 'block',
                      imageRendering: 'high-quality',
                    }}
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="font-bangers text-[0.75rem]" style={{ color: muted }}>
                      EMPTY
                    </span>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Bottom Music Player Controls */}
      <div className="pt-1 flex flex-col items-center gap-2">
        {/* Editable Song Title (Bottom Text) + Subtitle (Date / Caption) */}
        <div className="w-full text-center px-1">
          <div
            className="truncate"
            style={{
              fontFamily: "Georgia, 'Playfair Display', serif",
              fontSize: '0.82rem',
              fontWeight: 700,
              color: botColor || fg,
              lineHeight: 1.2,
            }}
          >
            {songTitle}
          </div>
          {artistLine && (
            <div
              className="truncate mt-0.5"
              style={{ fontSize: '0.56rem', color: muted, letterSpacing: '0.4px' }}
            >
              {artistLine}
            </div>
          )}
        </div>

        {/* Scrubber Progress Bar */}
        <div className="w-full flex items-center px-1">
          <div className="relative w-full h-[3px] rounded-full" style={{ background: trackBg }}>
            <div className="h-full rounded-full" style={{ width: '24%', background: fg }} />
            <div
              className="absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full shadow"
              style={{ left: '24%', transform: 'translate(-50%, -50%)', background: fg }}
            />
          </div>
        </div>

        {/* 5 Player Transport Icons */}
        <div className="w-full flex items-center justify-between px-3 pt-0.5" style={{ color: fg }}>
          {/* Shuffle */}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.85 }} aria-hidden="true">
            <polyline points="16 3 21 3 21 8" />
            <line x1="4" y1="20" x2="21" y2="3" />
            <polyline points="21 16 21 21 16 21" />
            <line x1="15" y1="15" x2="21" y2="21" />
            <line x1="4" y1="4" x2="9" y2="9" />
          </svg>

          {/* Previous */}
          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <rect x="4" y="5" width="2.8" height="14" rx="1" />
            <polygon points="19,5 9,12 19,19" />
          </svg>

          {/* Center Pause Circle */}
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center"
            style={{ background: fg, color: useDarkDefault ? '#0c0c0c' : '#ffffff' }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <rect x="6" y="4" width="4.2" height="16" rx="1" />
              <rect x="13.8" y="4" width="4.2" height="16" rx="1" />
            </svg>
          </div>

          {/* Next */}
          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <polygon points="5,5 15,12 5,19" />
            <rect x="17.2" y="5" width="2.8" height="14" rx="1" />
          </svg>

          {/* Repeat */}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.7 }} aria-hidden="true">
            <polyline points="17 1 21 5 17 9" />
            <path d="M3 11V9a4 4 0 0 1 4-4h14" />
            <polyline points="7 23 3 19 7 15" />
            <path d="M21 13v2a4 4 0 0 1-4 4H3" />
          </svg>
        </div>
      </div>

      {/* Sticker / Emoji layer */}
      {stickers.map(s => (
        <div
          key={s.id}
          onMouseDown={e => onStickerMouseDown(e, s.id)}
          onTouchStart={e => onStickerTouchStart(e, s.id)}
          onDoubleClick={() => onStickerDoubleClick(s.id)}
          style={{
            position: 'absolute',
            left: s.x,
            top: s.y,
            fontSize: `${s.size}rem`,
            transform: `rotate(${s.rotate}deg)`,
            zIndex: activeSticker === s.id ? 50 : 20,
            cursor: 'grab',
            lineHeight: 1,
          }}
        >
          {s.emoji}
        </div>
      ))}
    </div>
  )
}

export async function renderMusicPlayerCanvas(stripProps, { scale = 6, refWidth } = {}, helpers) {
  const { loadImage, roundedRectPath, drawImageCover, applyBWFilterToCanvas } = helpers
  const {
    photos = [],
    slotCount = 4,
    layout = 'strip',
    frame = 'fr-classic',
    topText = 'PHOTO BOOTH',
    botText = 'PICO ♡',
    dateText = '',
    bgColor = '#ffffff',
    botColor = null,
    spacing = 10,
    padding = 14,
    radius = 0,
    stickers = [],
    bw = false,
  } = stripProps || {}

  const isGrid = isWideLayout(layout)
  const baseW = isGrid ? 285 : 205
  const displayCount = Math.min(slotCount, 4)
  const activePhotos = photos.slice(0, displayCount)

  const useDarkDefault = bgColor === '#ffffff' || bgColor === '#111111'
  const effectiveBg = useDarkDefault ? '#0c0c0c' : bgColor
  const fg = useDarkDefault ? '#ffffff' : '#111111'
  const invFg = useDarkDefault ? '#0c0c0c' : '#ffffff'
  const muted = useDarkDefault ? 'rgba(255,255,255,0.55)' : 'rgba(17,17,17,0.55)'
  const trackBg = useDarkDefault ? 'rgba(255,255,255,0.28)' : 'rgba(17,17,17,0.22)'

  const pad = Math.max(10, Math.min(16, padding))
  const slotGap = Math.max(6, Math.min(14, spacing))
  const innerW = baseW - pad * 2
  const topBarH = 14
  const slotsY = pad + topBarH + slotGap
  const isCustomFrame = Boolean(frame && frame !== 'fr-classic')
  const fm = getThemedFrameMetrics(frame, 0)
  const frameRadii = isCustomFrame ? getFrameRadii(frame, radius) : [Math.max(2, radius), Math.max(2, radius), Math.max(2, radius), Math.max(2, radius)]
  const innerRadii = frame === 'fr-rounded'
    ? [9, 9, 9, 9]
    : frame === 'fr-scallop'
      ? [17, 2, 17, 2]
      : isCustomFrame
        ? frameRadii.map((r) => Math.max(0, r - 2))
        : frameRadii
  const { slots, gridBlockH: gridH } = computeCanvasLayoutSlots({
    layout,
    displayCount,
    innerTrackW: innerW,
    spacing: slotGap,
    startX: pad,
    startY: slotsY,
    fm,
  })

  const songTitle = (botText && botText.trim()) ? botText : 'PICO ♡'
  const artistLine = (dateText && dateText.trim()) ? dateText : (topText && topText.trim() ? topText : '')
  const playerH = 68 + (artistLine ? 12 : 0)
  const totalLogicalH = pad + topBarH + slotGap + gridH + slotGap + playerH + pad + 2

  const safeMaxScale = Math.max(4, Math.floor(3960 / Math.max(baseW, totalLogicalH)))
  const renderScale = Math.min(8, Math.max(scale, safeMaxScale))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(baseW * renderScale)
  canvas.height = Math.round(totalLogicalH * renderScale)
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'

  const loadedImgs = await Promise.all(
    activePhotos.map((p) => (p?.url ? loadImage(p.url).catch(() => null) : null))
  )

  ctx.save()
  ctx.scale(renderScale, renderScale)

  const outerR = Math.max(0, radius)
  roundedRectPath(ctx, 0, 0, baseW, totalLogicalH, outerR)
  ctx.save()
  ctx.clip()

  drawStripBackground(ctx, effectiveBg, baseW, totalLogicalH, 1)

  // 1. Top Bar (X, header text, •••)
  ctx.strokeStyle = fg
  ctx.lineWidth = 1.8
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(pad + 2, pad + 3)
  ctx.lineTo(pad + 10, pad + 11)
  ctx.moveTo(pad + 10, pad + 3)
  ctx.lineTo(pad + 2, pad + 11)
  ctx.stroke()

  if (topText && topText.trim()) {
    ctx.save()
    ctx.fillStyle = fg
    ctx.globalAlpha = 0.72
    ctx.font = '700 7.5px "Outfit", sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(topText.toUpperCase().slice(0, 18), baseW / 2, pad + 7)
    ctx.restore()
  }

  ctx.fillStyle = fg
  for (let d = 0; d < 3; d++) {
    ctx.beginPath()
    ctx.arc(baseW - pad - 16 + d * 6, pad + 7, 2.2, 0, Math.PI * 2)
    ctx.fill()
  }

  // 2. Photos
  for (let i = 0; i < displayCount; i++) {
    const slot = slots[i]
    const sx = slot.fx + (isCustomFrame ? fm.borderW + fm.padSide : 0)
    const sy = slot.fy + (isCustomFrame ? fm.borderW + fm.padTop : 0)
    const slotW = slot.photoW
    const slotH = slot.photoH

    if (isCustomFrame) {
      drawFrameBackdropCanvas(ctx, { frame, fx: slot.fx, fy: slot.fy, fw: slot.fw, fh: slot.fh, frameRadii, scale: 1 })
    }

    ctx.save()
    roundedRectPath(ctx, sx, sy, slotW, slotH, innerRadii)
    ctx.clip()
    ctx.fillStyle = useDarkDefault ? '#1c1c1c' : '#eae6de'
    ctx.fillRect(sx, sy, slotW, slotH)
    if (loadedImgs[i]) {
      drawImageCover(ctx, loadedImgs[i], sx, sy, slotW, slotH)
    }
    ctx.restore()

    if (isCustomFrame) {
      drawFrameStrokeCanvas(ctx, { frame, fm, fx: slot.fx, fy: slot.fy, fw: slot.fw, fh: slot.fh, frameRadii })
    }
  }

  // 3. Music Player Controls
  let py = slotsY + gridH + slotGap + 4
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  ctx.fillStyle = botColor || fg
  ctx.font = '700 13px Georgia, serif'
  ctx.fillText(songTitle.slice(0, 26), baseW / 2, py)
  py += 16

  if (artistLine) {
    ctx.fillStyle = muted
    ctx.font = '500 8.5px "Outfit", sans-serif'
    ctx.fillText(artistLine.slice(0, 30), baseW / 2, py)
    py += 12
  }

  // Scrubber bar
  py += 6
  const barX = pad + 4
  const barW = innerW - 8
  ctx.fillStyle = trackBg
  roundedRectPath(ctx, barX, py, barW, 2.6, 1.3)
  ctx.fill()
  ctx.fillStyle = fg
  roundedRectPath(ctx, barX, py, barW * 0.24, 2.6, 1.3)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(barX + barW * 0.24, py + 1.3, 4.2, 0, Math.PI * 2)
  ctx.fill()

  // Transport buttons
  const cy = py + 22
  const cx = baseW / 2
  const span = innerW * 0.36

  // Center Pause circle
  ctx.fillStyle = fg
  ctx.beginPath()
  ctx.arc(cx, cy, 12.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = invFg
  roundedRectPath(ctx, cx - 4.2, cy - 5.5, 3, 11, 1)
  ctx.fill()
  roundedRectPath(ctx, cx + 1.2, cy - 5.5, 3, 11, 1)
  ctx.fill()

  // Prev / Next
  ctx.fillStyle = fg
  const prevX = cx - span * 0.52
  ctx.fillRect(prevX - 6, cy - 5.5, 2, 11)
  ctx.beginPath()
  ctx.moveTo(prevX + 4, cy - 5.5)
  ctx.lineTo(prevX - 3.5, cy)
  ctx.lineTo(prevX + 4, cy + 5.5)
  ctx.closePath()
  ctx.fill()

  const nextX = cx + span * 0.52
  ctx.fillRect(nextX + 4, cy - 5.5, 2, 11)
  ctx.beginPath()
  ctx.moveTo(nextX - 4, cy - 5.5)
  ctx.lineTo(nextX + 3.5, cy)
  ctx.lineTo(nextX - 4, cy + 5.5)
  ctx.closePath()
  ctx.fill()

  // Subtle Shuffle / Repeat marks
  ctx.strokeStyle = fg
  ctx.lineWidth = 1.4
  ctx.lineCap = 'round'
  const shX = cx - span
  ctx.beginPath()
  ctx.moveTo(shX - 5, cy + 4)
  ctx.lineTo(shX + 5, cy - 4)
  ctx.moveTo(shX - 5, cy - 4)
  ctx.lineTo(shX - 1, cy - 1)
  ctx.moveTo(shX + 1, cy + 1)
  ctx.lineTo(shX + 5, cy + 4)
  ctx.stroke()

  const rpX = cx + span
  ctx.save()
  ctx.globalAlpha = 0.72
  roundedRectPath(ctx, rpX - 5.5, cy - 4, 11, 8, 3)
  ctx.stroke()
  ctx.restore()

  // Stickers
  const domW = refWidth || baseW
  const posScale = baseW / domW
  for (const s of stickers) {
    if (!s || !s.emoji) continue
    const sx = (s.x || 0) * posScale
    const sy = (s.y || 0) * posScale
    const fontPx = (s.size || 2) * 16 * posScale
    ctx.save()
    ctx.font = `${fontPx}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`
    ctx.textBaseline = 'top'
    ctx.textAlign = 'left'
    const metrics = ctx.measureText(s.emoji)
    const ew = metrics.width || fontPx
    const eh = fontPx
    ctx.translate(sx + ew / 2, sy + eh / 2)
    ctx.rotate(((s.rotate || 0) * Math.PI) / 180)
    ctx.fillText(s.emoji, -ew / 2, -eh / 2)
    ctx.restore()
  }

  ctx.restore()
  ctx.strokeStyle = useDarkDefault ? '#262626' : '#dcd8cf'
  ctx.lineWidth = 1.5
  roundedRectPath(ctx, 0.75, 0.75, baseW - 1.5, totalLogicalH - 1.5, outerR)
  ctx.stroke()

  ctx.restore()
  if (bw) {
    applyBWFilterToCanvas(canvas)
  }
  return canvas
}

export function MusicPlayerThumb() {
  return (
    <div className="w-10 h-full bg-[#0c0c0c] border border-black/30 shadow-sm p-1 flex flex-col justify-between items-center text-white">
      <div className="w-full flex justify-between items-center text-[5px] leading-none opacity-80">
        <span>✕</span>
        <span>•••</span>
      </div>
      <div className="w-full flex-1 flex flex-col gap-0.5 my-1">
        <div className="flex-1 bg-rose-700/80 rounded-[1px]" />
        <div className="flex-1 bg-rose-700/80 rounded-[1px]" />
      </div>
      <div className="w-full h-[2px] bg-white/30 rounded-full relative">
        <span className="block w-1/3 h-full bg-white rounded-full" />
      </div>
      <div className="w-2.5 h-2.5 rounded-full bg-white text-[#0c0c0c] text-[5px] font-black flex items-center justify-center mt-0.5">
        ⏸
      </div>
    </div>
  )
}

export const musicPlayerTemplate = {
  id: 'music-player',
  name: 'PLAYER',
  Component: MusicPlayerStrip,
  renderCanvas: renderMusicPlayerCanvas,
  Thumb: MusicPlayerThumb,
}
