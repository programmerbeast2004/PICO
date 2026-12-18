import { stripBgStyle } from '../components/Strip.jsx'
import {
  drawStripBackground,
  getThemedFrameMetrics,
  getSlotFrameStyle,
  getFrameRadii,
  drawFrameBackdropCanvas,
  drawFrameStrokeCanvas,
} from '../utils/exportStrip.js'
import {
  isWideLayout,
  getStripGridConfig,
  getSlotGridPlacement,
  computeCanvasLayoutSlots,
} from '../utils/layoutPresets.js'

export const POLAROID_PRESETS = [
  {
    id: 'dusty-sepia',
    label: "Dusty '78",
    paperBg: '#efe5d2',
    borderTint: '#d4c4aa',
    wellBorder: '#c9b89c',
    ink: '#3b2c20',
    muted: '#7a6552',
    cssFilter: 'contrast(1.18) sepia(0.32) saturate(0.82) brightness(0.96)',
    vignette: 'rgba(38, 22, 10, 0.36)',
    dustOpacity: 0.52,
    warmWash: 'rgba(218, 178, 118, 0.14)',
  },
  {
    id: 'high-contrast',
    label: 'Noir Film',
    paperBg: '#f1efe9',
    borderTint: '#cfcbc2',
    wellBorder: '#bcb7ad',
    ink: '#181818',
    muted: '#5e5b55',
    cssFilter: 'grayscale(1) contrast(1.42) brightness(0.96)',
    vignette: 'rgba(10, 10, 10, 0.42)',
    dustOpacity: 0.48,
    warmWash: 'rgba(255, 255, 255, 0.04)',
  },
  {
    id: 'sun-bleached',
    label: 'Sun Faded',
    paperBg: '#f6efe0',
    borderTint: '#dfd2ba',
    wellBorder: '#d2c2a8',
    ink: '#4d3b2b',
    muted: '#8d7863',
    cssFilter: 'contrast(0.92) sepia(0.24) saturate(0.74) brightness(1.06)',
    vignette: 'rgba(92, 66, 36, 0.24)',
    dustOpacity: 0.4,
    warmWash: 'rgba(255, 232, 185, 0.18)',
  },
  {
    id: 'aged-cream',
    label: 'Retro 600',
    paperBg: '#f5efe2',
    borderTint: '#d8ccb8',
    wellBorder: '#c9bc9f',
    ink: '#241e19',
    muted: '#6c6053',
    cssFilter: 'contrast(1.16) saturate(0.92) sepia(0.12) brightness(0.98)',
    vignette: 'rgba(24, 18, 12, 0.30)',
    dustOpacity: 0.34,
    warmWash: 'rgba(235, 212, 168, 0.10)',
  },
]

export function getPolaroidPreset(id) {
  return POLAROID_PRESETS.find((p) => p.id === id) || POLAROID_PRESETS[0]
}

// Deterministic dust specks & micro-scratches so live preview and HD export match
const DUST_SPECKS = [
  [0.14, 0.19, 1.1, 0.65],
  [0.78, 0.12, 0.9, 0.55],
  [0.34, 0.42, 1.3, 0.50],
  [0.86, 0.64, 1.0, 0.60],
  [0.21, 0.77, 1.2, 0.55],
  [0.62, 0.85, 0.85, 0.65],
  [0.49, 0.25, 0.8, 0.45],
  [0.91, 0.31, 1.15, 0.50],
  [0.09, 0.53, 0.95, 0.55],
  [0.71, 0.49, 0.85, 0.45],
]

const SCRATCH_LINES = [
  [0.18, 0.08, 0.22, 0.21],
  [0.77, 0.68, 0.83, 0.82],
  [0.42, 0.78, 0.40, 0.92],
]

function DustyPhotoOverlay({ preset }) {
  return (
    <svg
      viewBox="0 0 100 75"
      preserveAspectRatio="none"
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 4 }}
      aria-hidden="true"
    >
      {/* Subtle film dust specks */}
      {DUST_SPECKS.map(([nx, ny, r, op], idx) => (
        <circle
          key={idx}
          cx={nx * 100}
          cy={ny * 75}
          r={r * 0.42}
          fill={idx % 3 === 0 ? 'rgba(255,248,232,0.85)' : 'rgba(35,24,14,0.45)'}
          opacity={op * preset.dustOpacity}
        />
      ))}
      {/* Hairline film scratches */}
      {SCRATCH_LINES.map(([x1, y1, x2, y2], idx) => (
        <line
          key={idx}
          x1={x1 * 100}
          y1={y1 * 75}
          x2={x2 * 100}
          y2={y2 * 75}
          stroke="rgba(255,248,235,0.55)"
          strokeWidth="0.32"
          opacity={preset.dustOpacity * 0.75}
        />
      ))}
    </svg>
  )
}

export function VintagePolaroidStrip({
  stripRef,
  photos,
  slotCount,
  layout = 'strip',
  frame = 'fr-classic',
  polaroidPreset = 'dusty-sepia',
  topText,
  botText,
  dateText,
  bgColor = '#ffffff',
  headerBg = '#111111',
  headerColor = '#ffffff',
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
  const preset = getPolaroidPreset(polaroidPreset)
  const { isGrid, templateCols } = getStripGridConfig(layout)

  const useCustomPaper = bgColor && bgColor !== '#ffffff'
  const darkBg = bgColor === '#111111'
  const paperStyle = useCustomPaper ? stripBgStyle(bgColor) : { background: preset.paperBg }
  const inkColor = darkBg ? '#f3efe6' : preset.ink
  const mutedColor = botColor || (darkBg ? '#cfc7b8' : preset.muted)
  const padSide = Math.max(10, Math.min(18, padding))
  const padTop = Math.max(10, Math.min(18, padding))
  const chinPadBot = Math.max(24, Math.min(36, padding + 14))
  const slotGap = Math.max(6, Math.min(14, spacing))

  const hasHeader = Boolean(topText && topText.trim())
  const hasBotText = Boolean(botText && botText.trim())
  const hasDateText = Boolean(dateText && dateText.trim())
  const customHeaderPill = headerBg && headerBg.toLowerCase() !== '#111111'
  const headerTextColor = customHeaderPill
    ? (headerColor || '#111111')
    : (headerColor && headerColor.toLowerCase() !== '#ffffff' ? headerColor : mutedColor)

  // Combine global B&W toggle with vintage preset filter
  const photoFilter = bw
    ? `${preset.cssFilter} grayscale(1)`
    : preset.cssFilter

  return (
    <div
      ref={stripRef}
      style={{
        width: '100%',
        boxSizing: 'border-box',
        ...paperStyle,
        border: `1.5px solid ${darkBg ? '#3a3731' : preset.borderTint}`,
        boxShadow: '0 10px 26px rgba(24, 16, 8, 0.22), inset 0 0 22px rgba(90, 62, 32, 0.10)',
        padding: `${padTop}px ${padSide}px ${chinPadBot}px`,
        display: 'flex',
        flexDirection: 'column',
        gap: Math.max(6, Math.round(slotGap * 0.75)),
        position: 'relative',
        borderRadius: radius > 0 ? radius : 2,
        userSelect: 'none',
        overflow: 'hidden',
      }}
    >
      {/* Subtle Aged Paper Grain & Corner Dust Overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, transparent 58%, rgba(92, 64, 34, 0.13) 100%)',
          zIndex: 1,
        }}
      />

      {/* Subtle Top Film Stamp (only if user keeps/edits Top Header) */}
      {hasHeader && (
        <div
          className="relative z-10 text-center uppercase"
          style={{
            fontFamily: "'Courier New', ui-monospace, monospace",
            fontWeight: 700,
            fontSize: '0.58rem',
            letterSpacing: '2.4px',
            color: headerTextColor,
            background: customHeaderPill ? headerBg : 'transparent',
            borderRadius: customHeaderPill ? 4 : 0,
            padding: customHeaderPill ? '3px 6px' : '0 2px',
            opacity: customHeaderPill ? 1 : 0.78,
          }}
        >
          {topText}
        </div>
      )}

      {/* Photo Well(s) — Proper Polaroid Recessed Frame Look */}
      <div
        className="relative z-10"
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
          const defaultR = Math.max(1, radius > 0 ? Math.min(8, radius) : 1)
          const fStyle = getSlotFrameStyle(frame, radius, `1.25px solid ${darkBg ? '#48443d' : preset.wellBorder}`, defaultR, '#2a241e')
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
                boxShadow: fStyle.isCustomFrame ? undefined : 'inset 0 2px 5px rgba(0, 0, 0, 0.35)',
              }}
            >
              <div
                className="w-full relative overflow-hidden"
                style={{
                  aspectRatio: isBentoTall ? undefined : '4 / 3',
                  flex: isBentoTall ? 1 : undefined,
                  height: isBentoTall ? '100%' : undefined,
                  borderRadius: fStyle.innerRadius,
                  backgroundColor: '#2a241e',
                  boxShadow: 'inset 0 2px 5px rgba(0, 0, 0, 0.35)',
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
                      filter: photoFilter,
                      imageRendering: 'high-quality',
                    }}
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-[#322b24]">
                    <span
                      className="font-caveat text-sm font-bold"
                      style={{ color: 'rgba(244, 236, 220, 0.38)' }}
                    >
                      EMPTY
                    </span>
                  </div>
                )}

                {/* Warm vintage wash + edge vignette */}
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background: `radial-gradient(circle, transparent 48%, ${preset.vignette} 100%), ${preset.warmWash}`,
                    zIndex: 3,
                  }}
                />

                {/* Film dust & hairline scratches */}
                <DustyPhotoOverlay preset={preset} />
              </div>
            </div>
          )
        })}
      </div>

      {/* Classic Wide Polaroid Bottom Chin */}
      <div
        className="relative z-10 flex items-end justify-between gap-2 pt-1.5"
        style={{ minHeight: 22 }}
      >
        <div className="min-w-0 flex-1">
          {hasBotText && (
            <div
              className="font-caveat font-bold leading-none truncate"
              style={{
                fontSize: '1.22rem',
                color: botColor || inkColor,
                transform: 'rotate(-0.6deg)',
                transformOrigin: 'left center',
              }}
            >
              {botText}
            </div>
          )}
          {hasDateText && (
            <div
              style={{
                fontFamily: "'Courier New', ui-monospace, monospace",
                fontSize: '0.54rem',
                letterSpacing: '1px',
                color: mutedColor,
                marginTop: hasBotText ? 3 : 0,
                opacity: 0.85,
              }}
            >
              {dateText}
            </div>
          )}
        </div>

        <div
          className="shrink-0 uppercase"
          style={{
            fontFamily: "'Courier New', ui-monospace, monospace",
            fontSize: '0.5rem',
            fontWeight: 700,
            letterSpacing: '1.4px',
            color: mutedColor,
            opacity: 0.62,
          }}
        >
          PICO 600
        </div>
      </div>

      {/* Sticker / Emoji layer */}
      {stickers.map((s) => (
        <div
          key={s.id}
          onMouseDown={(e) => onStickerMouseDown(e, s.id)}
          onTouchStart={(e) => onStickerTouchStart(e, s.id)}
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

export async function renderVintagePolaroidCanvas(stripProps, { scale = 6, refWidth } = {}, helpers) {
  const { loadImage, roundedRectPath, drawImageCover } = helpers
  const {
    photos = [],
    slotCount = 4,
    layout = 'strip',
    frame = 'fr-classic',
    polaroidPreset = 'dusty-sepia',
    topText = 'PHOTO BOOTH',
    botText = 'PICO ♡',
    dateText = '',
    bgColor = '#ffffff',
    headerBg = '#111111',
    headerColor = '#ffffff',
    botColor = null,
    spacing = 10,
    padding = 14,
    radius = 0,
    stickers = [],
    bw = false,
  } = stripProps || {}

  const preset = getPolaroidPreset(polaroidPreset)
  const isGrid = isWideLayout(layout)
  const baseW = isGrid ? 285 : 205
  const displayCount = Math.min(slotCount, 4)
  const activePhotos = photos.slice(0, displayCount)

  const useCustomPaper = bgColor && bgColor !== '#ffffff'
  const darkBg = bgColor === '#111111'
  const inkColor = darkBg ? '#f3efe6' : preset.ink
  const mutedColor = botColor || (darkBg ? '#cfc7b8' : preset.muted)

  const padSide = Math.max(10, Math.min(18, padding))
  const padTop = Math.max(10, Math.min(18, padding))
  const chinPadBot = Math.max(24, Math.min(36, padding + 14))
  const slotGap = Math.max(6, Math.min(14, spacing))

  const hasHeader = Boolean(topText && topText.trim())
  const hasBotText = Boolean(botText && botText.trim())
  const hasDateText = Boolean(dateText && dateText.trim())
  const customHeaderPill = headerBg && headerBg.toLowerCase() !== '#111111'
  const headerTextColor = customHeaderPill
    ? (headerColor || '#111111')
    : (headerColor && headerColor.toLowerCase() !== '#ffffff' ? headerColor : mutedColor)

  const headerH = hasHeader ? (customHeaderPill ? 18 : 13) : 0
  const headerGap = hasHeader ? Math.max(6, Math.round(slotGap * 0.75)) : 0
  const innerTrackW = baseW - padSide * 2
  const isCustomFrame = Boolean(frame && frame !== 'fr-classic')
  const fm = getThemedFrameMetrics(frame, 0)
  const slotsStartY = padTop + headerH + headerGap

  const { slots, gridBlockH } = computeCanvasLayoutSlots({
    layout,
    displayCount,
    innerTrackW,
    spacing: slotGap,
    startX: padSide,
    startY: slotsStartY,
    fm,
  })

  const chinContentH = Math.max(22, (hasBotText ? 18 : 0) + (hasDateText ? 11 : 0) + 4)
  const totalLogicalH = slotsStartY + gridBlockH + Math.max(6, Math.round(slotGap * 0.75)) + chinContentH + chinPadBot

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

  const outerR = radius > 0 ? radius : 2
  roundedRectPath(ctx, 0, 0, baseW, totalLogicalH, outerR)
  ctx.save()
  ctx.clip()

  drawStripBackground(ctx, useCustomPaper ? bgColor : preset.paperBg, baseW, totalLogicalH, 1)

  // Subtle aged paper vignette on outer frame
  const bgVig = ctx.createRadialGradient(
    baseW / 2,
    totalLogicalH * 0.45,
    Math.min(baseW, totalLogicalH) * 0.25,
    baseW / 2,
    totalLogicalH * 0.45,
    Math.max(baseW, totalLogicalH) * 0.72
  )
  bgVig.addColorStop(0, 'rgba(92, 64, 34, 0)')
  bgVig.addColorStop(1, 'rgba(92, 64, 34, 0.13)')
  ctx.fillStyle = bgVig
  ctx.fillRect(0, 0, baseW, totalLogicalH)

  // Top Header stamp
  if (hasHeader) {
    if (customHeaderPill) {
      roundedRectPath(ctx, padSide, padTop, innerTrackW, headerH, 4)
      ctx.fillStyle = headerBg
      ctx.fill()
    }
    ctx.fillStyle = headerTextColor
    ctx.globalAlpha = customHeaderPill ? 1 : 0.78
    ctx.font = '700 8.5px "Courier New", monospace'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(topText.toUpperCase(), baseW / 2, padTop + headerH / 2)
    ctx.globalAlpha = 1
  }

  // Photo slots with vintage contrast filter + vignette + dust
  const slotR = Math.max(1, radius > 0 ? Math.min(8, radius) : 1)
  const frameRadii = isCustomFrame ? getFrameRadii(frame, radius) : [slotR, slotR, slotR, slotR]
  const innerRadii = frame === 'fr-rounded'
    ? [9, 9, 9, 9]
    : frame === 'fr-scallop'
      ? [17, 2, 17, 2]
      : isCustomFrame
        ? frameRadii.map((r) => Math.max(0, r - 2))
        : frameRadii
  const photoFilter = bw ? `${preset.cssFilter} grayscale(1)` : preset.cssFilter

  for (let i = 0; i < displayCount; i++) {
    const slot = slots[i]
    const sx = slot.fx + (isCustomFrame ? fm.borderW + fm.padSide : 0)
    const sy = slot.fy + (isCustomFrame ? fm.borderW + fm.padTop : 0)
    const sw = slot.photoW
    const sh = slot.photoH

    if (isCustomFrame) {
      drawFrameBackdropCanvas(ctx, { frame, fx: slot.fx, fy: slot.fy, fw: slot.fw, fh: slot.fh, frameRadii, scale: 1 })
    }

    ctx.save()
    roundedRectPath(ctx, sx, sy, sw, sh, innerRadii)
    ctx.clip()

    ctx.fillStyle = '#2a241e'
    ctx.fillRect(sx, sy, sw, sh)

    if (loadedImgs[i]) {
      ctx.save()
      ctx.filter = photoFilter
      drawImageCover(ctx, loadedImgs[i], sx, sy, sw, sh)
      ctx.restore()
    }

    // Warm/cool vintage wash
    ctx.fillStyle = preset.warmWash
    ctx.fillRect(sx, sy, sw, sh)

    // Photo edge vignette
    const pVig = ctx.createRadialGradient(
      sx + sw / 2,
      sy + sh / 2,
      Math.min(sw, sh) * 0.28,
      sx + sw / 2,
      sy + sh / 2,
      Math.max(sw, sh) * 0.72
    )
    pVig.addColorStop(0, 'rgba(0,0,0,0)')
    pVig.addColorStop(1, preset.vignette)
    ctx.fillStyle = pVig
    ctx.fillRect(sx, sy, sw, sh)

    // Deterministic dust specks
    DUST_SPECKS.forEach(([nx, ny, r, op], idx) => {
      ctx.fillStyle = idx % 3 === 0 ? 'rgba(255,248,232,0.85)' : 'rgba(35,24,14,0.45)'
      ctx.globalAlpha = op * preset.dustOpacity
      ctx.beginPath()
      ctx.arc(sx + nx * sw, sy + ny * sh, r * 0.55, 0, Math.PI * 2)
      ctx.fill()
    })

    // Hairline scratches
    ctx.strokeStyle = 'rgba(255,248,235,0.55)'
    ctx.lineWidth = 0.45
    ctx.globalAlpha = preset.dustOpacity * 0.75
    SCRATCH_LINES.forEach(([x1, y1, x2, y2]) => {
      ctx.beginPath()
      ctx.moveTo(sx + x1 * sw, sy + y1 * sh)
      ctx.lineTo(sx + x2 * sw, sy + y2 * sh)
      ctx.stroke()
    })
    ctx.globalAlpha = 1

    // Recessed inner photo well shadow
    ctx.strokeStyle = 'rgba(0,0,0,0.30)'
    ctx.lineWidth = 2
    roundedRectPath(ctx, sx + 0.5, sy + 0.5, sw - 1, sh - 1, slotR)
    ctx.stroke()
    ctx.restore()

    // Crisp Polaroid well border or custom frame border
    if (isCustomFrame) {
      drawFrameStrokeCanvas(ctx, { frame, fm, fx: slot.fx, fy: slot.fy, fw: slot.fw, fh: slot.fh, frameRadii })
    } else {
      ctx.strokeStyle = darkBg ? '#48443d' : preset.wellBorder
      ctx.lineWidth = 1.25
      roundedRectPath(ctx, sx, sy, sw, sh, slotR)
      ctx.stroke()
    }
  }

  // Bottom Polaroid Chin
  const chinY = slotsStartY + gridBlockH + Math.max(6, Math.round(slotGap * 0.75)) + 4
  if (hasBotText) {
    ctx.save()
    ctx.translate(padSide, chinY + 8)
    ctx.rotate((-0.6 * Math.PI) / 180)
    ctx.fillStyle = botColor || inkColor
    ctx.font = '700 18px "Caveat", cursive'
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    ctx.fillText(botText, 0, 0)
    ctx.restore()
  }

  if (hasDateText) {
    ctx.fillStyle = mutedColor
    ctx.globalAlpha = 0.85
    ctx.font = '400 8px "Courier New", monospace'
    ctx.textAlign = 'left'
    ctx.textBaseline = 'top'
    ctx.fillText(dateText, padSide, chinY + (hasBotText ? 18 : 2))
    ctx.globalAlpha = 1
  }

  // PICO 600 corner stamp
  ctx.fillStyle = mutedColor
  ctx.globalAlpha = 0.62
  ctx.font = '700 7.5px "Courier New", monospace'
  ctx.textAlign = 'right'
  ctx.textBaseline = 'bottom'
  ctx.fillText('PICO 600', baseW - padSide, totalLogicalH - chinPadBot + 14)
  ctx.globalAlpha = 1

  // Stickers
  const domW = refWidth || baseW
  const posScale = baseW / domW
  for (const s of stickers) {
    if (!s || !s.emoji) continue
    const sx = (Number(s.x) || 0) * posScale
    const sy = (Number(s.y) || 0) * posScale
    const fontPx = (Number(s.size) || 2) * 16 * posScale
    const rad = ((Number(s.rotate) || 0) * Math.PI) / 180
    ctx.save()
    ctx.translate(sx + fontPx * 0.5, sy + fontPx * 0.5)
    ctx.rotate(rad)
    ctx.font = `${fontPx}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(s.emoji, 0, 0)
    ctx.restore()
  }

  ctx.restore() // outer clip

  // Outer Polaroid paper edge border
  ctx.strokeStyle = darkBg ? '#3a3731' : preset.borderTint
  ctx.lineWidth = 1.5
  roundedRectPath(ctx, 0.75, 0.75, baseW - 1.5, totalLogicalH - 1.5, outerR)
  ctx.stroke()

  ctx.restore()
  return canvas
}

export function VintagePolaroidThumb() {
  return (
    <div
      className="w-11 h-full border border-[#d4c4aa] flex flex-col p-1 pb-2.5 shadow-sm relative overflow-hidden"
      style={{ background: '#efe5d2' }}
    >
      <div
        className="w-full flex-1 border border-[#c9b89c] relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #4b3a2b 0%, #2a2018 100%)',
          boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.4)',
        }}
      >
        <div className="absolute top-1 left-1.5 w-0.5 h-0.5 rounded-full bg-amber-100/60" />
        <div className="absolute bottom-1.5 right-1 w-0.5 h-0.5 rounded-full bg-amber-100/50" />
      </div>
      <div className="mt-1 flex items-center justify-between px-0.5">
        <div className="w-5 h-0.5 bg-[#3b2c20]/60 rounded-full" />
        <div className="w-2 h-0.5 bg-[#7a6552]/50 rounded-full" />
      </div>
    </div>
  )
}

export const vintagePolaroidTemplate = {
  id: 'vintage-polaroid',
  name: 'POLAROID',
  Component: VintagePolaroidStrip,
  renderCanvas: renderVintagePolaroidCanvas,
  Thumb: VintagePolaroidThumb,
}
