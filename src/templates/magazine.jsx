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

const BARCODE_WIDTHS = [2, 1, 3, 1, 2, 1, 1, 2, 3, 1, 2, 1, 2, 1, 3, 1, 1, 2, 1, 2, 3, 1, 2]

function MagazineBarcode({ color = '#111111', width = 54, height = 14 }) {
  let x = 0
  const bars = []
  BARCODE_WIDTHS.forEach((w, idx) => {
    if (idx % 2 === 0) {
      bars.push(<rect key={idx} x={x} y={0} width={w} height={height} fill={color} />)
    }
    x += w + 1
  })
  return (
    <svg width={width} height={height} viewBox={`0 0 ${x} ${height}`} shapeRendering="crispEdges" aria-hidden="true">
      {bars}
    </svg>
  )
}

export function MagazineStrip({
  stripRef,
  photos,
  slotCount,
  layout = 'strip',
  frame = 'fr-classic',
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
  const bg = stripBgStyle(bgColor)
  const darkBg = bgColor === '#111111'
  const inkColor = darkBg ? '#f5f5f5' : '#111111'
  const accentColor = botColor || inkColor
  const filter = bw ? 'grayscale(1) contrast(1.1)' : 'none'
  const { isGrid, templateCols } = getStripGridConfig(layout)

  const hasHeader = Boolean(topText && topText.trim())
  const hasBotText = Boolean(botText && botText.trim())
  const hasDateText = Boolean(dateText && dateText.trim())

  const useCustomBg = headerBg && headerBg.toLowerCase() !== '#111111'
  const mastheadColor = useCustomBg
    ? (headerColor || '#111111')
    : (headerColor && headerColor.toLowerCase() !== '#ffffff' ? headerColor : inkColor)

  const pad = Math.max(8, Math.min(14, padding))
  const slotGap = Math.max(5, Math.min(12, spacing))

  return (
    <div
      ref={stripRef}
      style={{
        width: '100%',
        boxSizing: 'border-box',
        ...bg,
        border: `1.5px solid ${darkBg ? '#333' : '#e2dfd9'}`,
        boxShadow: '0 8px 24px rgba(0,0,0,0.14)',
        padding: pad,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        borderRadius: radius,
        userSelect: 'none',
        filter,
        overflow: 'hidden',
      }}
    >
      {/* Editorial Masthead overlapping top of cover */}
      {hasHeader && (
        <div
          style={{
            textAlign: 'center',
            fontFamily: "'Playfair Display', Georgia, 'Times New Roman', serif",
            fontWeight: 900,
            fontSize: '2.05rem',
            lineHeight: 0.88,
            letterSpacing: '2px',
            textTransform: 'uppercase',
            color: mastheadColor,
            background: useCustomBg ? headerBg : 'transparent',
            borderRadius: useCustomBg ? 6 : 0,
            padding: useCustomBg ? '4px 6px' : '2px 0 0',
            marginBottom: -8,
            position: 'relative',
            zIndex: 15,
            textShadow: useCustomBg ? 'none' : (darkBg ? '0 1px 4px rgba(0,0,0,0.5)' : '0 1px 0 rgba(255,255,255,0.65)'),
          }}
        >
          {topText}
        </div>
      )}

      {/* Photo Slots Container */}
      <div
        style={{
          position: 'relative',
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
          const fStyle = getSlotFrameStyle(frame, radius, 'none', 8, '#eae6de')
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
                  backgroundColor: '#eae6de',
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
                <div className="absolute inset-0 flex items-center justify-center bg-[#eae6de]">
                  <span className="font-bangers text-[0.75rem]" style={{ color: '#c4bfb6' }}>
                    EMPTY
                  </span>
                </div>
              )}

              {/* Cover Callouts on First Slot */}
              {i === 0 && (
                <>
                  <div
                    style={{
                      position: 'absolute',
                      top: 10,
                      left: 8,
                      fontFamily: 'Georgia, serif',
                      fontSize: '0.54rem',
                      lineHeight: 1.15,
                      color: '#ffffff',
                      textShadow: '0 1px 3px rgba(0,0,0,0.75)',
                      pointerEvents: 'none',
                    }}
                  >
                    <div>New York</div>
                    <div>Paris</div>
                    <div>Tokyo</div>
                  </div>

                  {hasBotText && (
                    <div
                      style={{
                        position: 'absolute',
                        right: 8,
                        top: '52%',
                        transform: 'translateY(-50%)',
                        textAlign: 'right',
                        color: botColor || '#ffffff',
                        textShadow: '0 1px 4px rgba(0,0,0,0.8)',
                        pointerEvents: 'none',
                        maxWidth: '55%',
                      }}
                    >
                      <div style={{ fontSize: '0.44rem', letterSpacing: '1px', textTransform: 'uppercase', opacity: 0.9 }}>
                        EXCLUSIVE
                      </div>
                      <div
                        className="truncate"
                        style={{
                          fontFamily: 'Georgia, serif',
                          fontWeight: 700,
                          fontSize: '0.72rem',
                          letterSpacing: '0.6px',
                          textTransform: 'uppercase',
                        }}
                      >
                        {botText}
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Special Edition Stamp on Last Slot */}
              {i === displayCount - 1 && (
                <div
                  style={{
                    position: 'absolute',
                    left: 8,
                    bottom: 8,
                    color: '#ffffff',
                    textShadow: '0 1px 4px rgba(0,0,0,0.85)',
                    pointerEvents: 'none',
                    fontFamily: 'Georgia, serif',
                    lineHeight: 1.1,
                  }}
                >
                  <div style={{ fontSize: '0.56rem', fontWeight: 800, letterSpacing: '0.8px', textTransform: 'uppercase' }}>
                    SPECIAL EDITION
                  </div>
                  {hasDateText && (
                    <div style={{ fontSize: '0.48rem', opacity: 0.9 }}>
                      {dateText}
                    </div>
                  )}
                </div>
              )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Bottom Magazine Footer: Editable Tagline + Barcode & Issue Date */}
      <div className="flex items-end justify-between gap-2 pt-2">
        <div className="min-w-0 flex-1" style={{ color: accentColor }}>
          {hasBotText && (
            <div
              className="truncate"
              style={{
                fontFamily: 'Georgia, serif',
                fontStyle: 'italic',
                fontWeight: 700,
                fontSize: '0.64rem',
                lineHeight: 1.15,
              }}
            >
              {botText}
            </div>
          )}
          {hasDateText && (
            <div style={{ fontSize: '0.48rem', opacity: 0.72, letterSpacing: '0.5px' }}>
              ISSUE · {dateText}
            </div>
          )}
        </div>

        <div className="shrink-0 flex flex-col items-end">
          <MagazineBarcode color={inkColor} width={54} height={13} />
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

export async function renderMagazineCanvas(stripProps, { scale = 6, refWidth } = {}, helpers) {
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
    headerBg = '#111111',
    headerColor = '#ffffff',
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
  const darkBg = bgColor === '#111111'
  const inkColor = darkBg ? '#f5f5f5' : '#111111'
  const accentColor = botColor || inkColor
  const pad = Math.max(8, Math.min(14, padding))
  const slotGap = Math.max(5, Math.min(12, spacing))

  const hasHeader = Boolean(topText && topText.trim())
  const hasBotText = Boolean(botText && botText.trim())
  const hasDateText = Boolean(dateText && dateText.trim())

  const useCustomBg = headerBg && headerBg.toLowerCase() !== '#111111'
  const mastheadColor = useCustomBg
    ? (headerColor || '#111111')
    : (headerColor && headerColor.toLowerCase() !== '#ffffff' ? headerColor : inkColor)

  const innerTrackW = baseW - pad * 2
  const mastheadH = hasHeader ? 24 : 0
  const slotsStartY = pad + mastheadH
  const isCustomFrame = Boolean(frame && frame !== 'fr-classic')
  const fm = getThemedFrameMetrics(frame, 0)
  const frameRadii = isCustomFrame ? getFrameRadii(frame, radius) : [Math.max(8, radius), Math.max(8, radius), Math.max(8, radius), Math.max(8, radius)]
  const innerRadii = frame === 'fr-rounded'
    ? [9, 9, 9, 9]
    : frame === 'fr-scallop'
      ? [17, 2, 17, 2]
      : isCustomFrame
        ? frameRadii.map((r) => Math.max(0, r - 2))
        : frameRadii
  const { slots, gridBlockH } = computeCanvasLayoutSlots({
    layout,
    displayCount,
    innerTrackW,
    spacing: slotGap,
    startX: pad,
    startY: slotsStartY,
    fm,
  })

  const footerH = 26
  const totalLogicalH = pad * 2 + mastheadH + gridBlockH + footerH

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

  drawStripBackground(ctx, bgColor, baseW, totalLogicalH, 1)

  // Draw photos first so masthead overlaps cleanly on top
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
    ctx.fillStyle = '#eae6de'
    ctx.fillRect(sx, sy, slotW, slotH)
    if (loadedImgs[i]) {
      drawImageCover(ctx, loadedImgs[i], sx, sy, slotW, slotH)
    }

    // Slot 0 editorial callouts
    if (i === 0) {
      ctx.fillStyle = '#ffffff'
      ctx.shadowColor = 'rgba(0,0,0,0.75)'
      ctx.shadowBlur = 3
      ctx.font = '400 8px Georgia, serif'
      ctx.textAlign = 'left'
      ctx.textBaseline = 'top'
      ctx.fillText('New York', sx + 8, sy + 10)
      ctx.fillText('Paris', sx + 8, sy + 19)
      ctx.fillText('Tokyo', sx + 8, sy + 28)

      if (hasBotText) {
        ctx.fillStyle = botColor || '#ffffff'
        ctx.textAlign = 'right'
        ctx.font = '400 6.5px sans-serif'
        ctx.fillText('EXCLUSIVE', sx + slotW - 8, sy + slotH * 0.45)
        ctx.font = '700 10.5px Georgia, serif'
        ctx.fillText(botText.toUpperCase().slice(0, 14), sx + slotW - 8, sy + slotH * 0.45 + 8)
      }
    }

    // Last slot edition stamp
    if (i === displayCount - 1) {
      ctx.fillStyle = '#ffffff'
      ctx.shadowColor = 'rgba(0,0,0,0.85)'
      ctx.shadowBlur = 3
      ctx.textAlign = 'left'
      ctx.textBaseline = 'bottom'
      ctx.font = '700 8px Georgia, serif'
      ctx.fillText('SPECIAL EDITION', sx + 8, sy + slotH - (hasDateText ? 15 : 8))
      if (hasDateText) {
        ctx.font = '400 7px Georgia, serif'
        ctx.fillText(dateText, sx + 8, sy + slotH - 7)
      }
    }
    ctx.restore()

    if (isCustomFrame) {
      drawFrameStrokeCanvas(ctx, { frame, fm, fx: slot.fx, fy: slot.fy, fw: slot.fw, fh: slot.fh, frameRadii })
    }
  }

  // Masthead overlapping top edge of first slot
  if (hasHeader) {
    if (useCustomBg) {
      roundedRectPath(ctx, pad, pad, innerTrackW, 28, 6)
      ctx.fillStyle = headerBg
      ctx.fill()
    }
    ctx.save()
    ctx.fillStyle = mastheadColor
    ctx.font = '900 31px Georgia, "Times New Roman", serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    ctx.fillText(topText.toUpperCase(), baseW / 2, pad)
    ctx.restore()
  }

  // Bottom Magazine Footer
  const footerY = slotsStartY + gridBlockH + 8
  if (hasBotText) {
    ctx.fillStyle = accentColor
    ctx.font = 'italic 700 9.5px Georgia, serif'
    ctx.textAlign = 'left'
    ctx.textBaseline = 'top'
    ctx.fillText(botText.slice(0, 24), pad, footerY)
  }
  if (hasDateText) {
    ctx.save()
    ctx.fillStyle = accentColor
    ctx.globalAlpha = 0.72
    ctx.font = '400 7px sans-serif'
    ctx.textAlign = 'left'
    ctx.textBaseline = 'top'
    ctx.fillText(`ISSUE · ${dateText}`, pad, footerY + (hasBotText ? 11 : 2))
    ctx.restore()
  }

  // Bottom-right barcode
  const totalBarW = BARCODE_WIDTHS.reduce((acc, w) => acc + w + 1, 0)
  const targetBarW = 54
  const barScale = targetBarW / totalBarW
  let bx = baseW - pad - targetBarW
  const by = footerY + 2
  ctx.fillStyle = inkColor
  BARCODE_WIDTHS.forEach((w, idx) => {
    if (idx % 2 === 0) {
      ctx.fillRect(bx, by, w * barScale, 13)
    }
    bx += (w + 1) * barScale
  })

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
  ctx.strokeStyle = darkBg ? '#333333' : '#e2dfd9'
  ctx.lineWidth = 1.5
  roundedRectPath(ctx, 0.75, 0.75, baseW - 1.5, totalLogicalH - 1.5, outerR)
  ctx.stroke()

  ctx.restore()
  if (bw) {
    applyBWFilterToCanvas(canvas)
  }
  return canvas
}

export function MagazineThumb() {
  return (
    <div className="w-10 h-full bg-white border border-black/20 shadow-sm p-1 flex flex-col justify-between">
      <div className="text-[7px] font-serif font-black tracking-wider text-center leading-none text-ink -mb-1 relative z-10">
        VOGUE
      </div>
      <div className="flex-1 flex flex-col gap-0.5">
        <div className="flex-1 bg-[#dbeafe] rounded-[2px]" />
        <div className="flex-1 bg-[#bfdbfe] rounded-[2px]" />
      </div>
      <div className="h-1.5 w-6 ml-auto mt-0.5 bg-ink/80" />
    </div>
  )
}

export const magazineTemplate = {
  id: 'magazine',
  name: 'MAGAZINE',
  Component: MagazineStrip,
  renderCanvas: renderMagazineCanvas,
  Thumb: MagazineThumb,
}
