import { isWideLayout, getStripGridConfig, getSlotGridPlacement, computeCanvasLayoutSlots } from '../utils/layoutPresets.js'
import {
  getThemedFrameMetrics,
  getSlotFrameStyle,
  getFrameRadii,
  drawFrameBackdropCanvas,
  drawFrameStrokeCanvas,
} from '../utils/exportStrip.js'

function PixelQ({ size = 14, color = '#e11d48' }) {
  return (
    <svg width={size} height={Math.round(size * 1.25)} viewBox="0 0 5 7" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="1" y="0" width="3" height="1" fill={color} />
      <rect x="0" y="1" width="1" height="4" fill={color} />
      <rect x="4" y="1" width="1" height="4" fill={color} />
      <rect x="2" y="4" width="1" height="1" fill={color} />
      <rect x="1" y="5" width="2" height="1" fill={color} />
      <rect x="3" y="5" width="1" height="1" fill={color} />
      <rect x="4" y="6" width="1" height="1" fill={color} />
    </svg>
  )
}

function PixelSuitHeart({ size = 12, color = '#e11d48', outlined = false }) {
  if (outlined) {
    return (
      <svg width={size} height={Math.round(size * 0.9)} viewBox="0 0 9 8" shapeRendering="crispEdges" aria-hidden="true">
        <path d="M1 0h2v1h1v1h1V1h1V0h2v1h1v3H8v1H7v1H6v1H5v1H4V7H3V6H2V5H1V4H0V1h1V0z" fill="#111111" />
        <path d="M1 1h2v1h1v1h1V2h1V1h2v3H7v1H6v1H5v1H4V6H3V5H2V4H1V1z" fill={color} />
        <rect x="2" y="2" width="1" height="1" fill="#fca5a5" />
      </svg>
    )
  }
  return (
    <svg width={size} height={Math.round(size * 0.9)} viewBox="0 0 7 6" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="1" y="0" width="2" height="1" fill={color} />
      <rect x="4" y="0" width="2" height="1" fill={color} />
      <rect x="0" y="1" width="7" height="2" fill={color} />
      <rect x="1" y="3" width="5" height="1" fill={color} />
      <rect x="2" y="4" width="3" height="1" fill={color} />
      <rect x="3" y="5" width="1" height="1" fill={color} />
    </svg>
  )
}

export function QueenHeartsStrip({
  stripRef,
  photos,
  slotCount,
  layout = 'strip',
  frame = 'fr-classic',
  radius = 0,
  stickers,
  activeSticker,
  onStickerMouseDown,
  onStickerTouchStart,
  onStickerDoubleClick,
  bw,
}) {
  const displayCount = Math.min(slotCount, 4)
  const activePhotos = photos.slice(0, displayCount)
  const filter = bw ? 'grayscale(1) contrast(1.1)' : 'none'
  const { isGrid, templateCols } = getStripGridConfig(layout)
  const qGap = 7
  const dividerAfterIdx = isGrid ? -1 : (displayCount >= 4 ? 1 : 0)

  return (
    <div
      ref={stripRef}
      style={{
        width: '100%',
        boxSizing: 'border-box',
        background: '#ffffff',
        border: '1.5px solid #e2dfd9',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.14)',
        padding: 18,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        borderRadius: 6,
        userSelect: 'none',
        filter,
        overflow: 'hidden',
      }}
    >
      {/* Crimson Playing-Card Inner Frame */}
      <div
        style={{
          position: 'relative',
          border: '1.5px solid #e11d48',
          borderRadius: 10,
          padding: 5,
          display: isGrid ? 'grid' : 'flex',
          gridTemplateColumns: templateCols,
          flexDirection: isGrid ? undefined : 'column',
          gap: qGap,
          width: '100%',
          boxSizing: 'border-box',
        }}
      >
        {/* Top-Left Corner Mask + Q ♥ Index */}
        <div
          style={{
            position: 'absolute',
            top: -12,
            left: -11,
            background: '#ffffff',
            padding: '2px 5px 3px 3px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 2,
            zIndex: 10,
            borderBottomRightRadius: 4,
          }}
        >
          <PixelQ size={13} color="#e11d48" />
          <PixelSuitHeart size={12} color="#e11d48" />
        </div>

        {/* Bottom-Right Corner Mask + Inverted Q ♥ Index */}
        <div
          style={{
            position: 'absolute',
            bottom: -12,
            right: -11,
            background: '#ffffff',
            padding: '2px 5px 3px 3px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 2,
            transform: 'rotate(180deg)',
            zIndex: 10,
            borderBottomRightRadius: 4,
          }}
        >
          <PixelQ size={13} color="#e11d48" />
          <PixelSuitHeart size={12} color="#e11d48" />
        </div>

        {Array.from({ length: displayCount }).map((_, i) => {
          const photo = activePhotos[i]
          const placement = getSlotGridPlacement(layout, i)
          const isBentoTall = placement.gridRow && String(placement.gridRow).includes('span 2')
          const fStyle = getSlotFrameStyle(frame, radius, '1.25px solid #e11d48', 7, '#f7f5f2')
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
                boxSizing: 'border-box',
              }}
            >
              <div
                className="w-full relative overflow-hidden"
                style={{
                  aspectRatio: isBentoTall ? undefined : '4 / 3',
                  flex: isBentoTall ? 1 : undefined,
                  height: isBentoTall ? '100%' : undefined,
                  borderRadius: fStyle.innerRadius,
                  backgroundColor: '#f7f5f2',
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
                  <div className="absolute inset-0 flex items-center justify-center bg-[#f4f1ec]">
                    <span className="font-bangers text-[0.8rem]" style={{ color: '#d4cfc7' }}>
                      EMPTY
                    </span>
                    <span
                      className="font-bangers absolute top-1 left-2 text-[0.65rem] select-none pointer-events-none"
                      style={{ color: 'rgba(225,29,72,0.3)' }}
                    >
                      {i + 1}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )
        })}

        {/* 3 Pixel Hearts Divider */}
        {displayCount === 1 || layout === 'wide-1' ? (
          <div
            style={{
              position: 'absolute',
              bottom: -8,
              left: '50%',
              transform: 'translateX(-50%)',
              background: '#ffffff',
              padding: '0 6px',
              display: 'flex',
              alignItems: 'center',
              gap: 3,
              zIndex: 12,
            }}
          >
            <PixelSuitHeart size={13} color="#ef4444" outlined />
            <PixelSuitHeart size={13} color="#ef4444" outlined />
            <PixelSuitHeart size={13} color="#ef4444" outlined />
          </div>
        ) : isGrid ? (
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              background: 'rgba(255,255,255,0.92)',
              padding: '3px 6px',
              borderRadius: 999,
              display: 'flex',
              alignItems: 'center',
              gap: 3,
              zIndex: 12,
            }}
          >
            <PixelSuitHeart size={13} color="#ef4444" outlined />
            <PixelSuitHeart size={13} color="#ef4444" outlined />
            <PixelSuitHeart size={13} color="#ef4444" outlined />
          </div>
        ) : (
          <div
            style={{
              position: 'absolute',
              top: `${((dividerAfterIdx + 1) / displayCount) * 100}%`,
              left: '50%',
              transform: 'translate(-50%, -50%)',
              display: 'flex',
              alignItems: 'center',
              gap: 3,
              zIndex: 12,
            }}
          >
            <PixelSuitHeart size={14} color="#ef4444" outlined />
            <PixelSuitHeart size={14} color="#ef4444" outlined />
            <PixelSuitHeart size={14} color="#ef4444" outlined />
          </div>
        )}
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

function drawPixelQCanvas(ctx, x, y, px, color = '#e11d48') {
  ctx.fillStyle = color
  const coords = [
    [1, 0, 3, 1],
    [0, 1, 1, 4],
    [4, 1, 1, 4],
    [2, 4, 1, 1],
    [1, 5, 2, 1],
    [3, 5, 1, 1],
    [4, 6, 1, 1],
  ]
  for (const [cx, cy, cw, ch] of coords) {
    ctx.fillRect(x + cx * px, y + cy * px, cw * px, ch * px)
  }
}

function drawPixelHeartCanvas(ctx, x, y, px, color = '#e11d48', outlined = false) {
  if (outlined) {
    const outlineRows = [
      '011000110',
      '111101111',
      '111111111',
      '111111111',
      '011111110',
      '001111100',
      '000111000',
      '000010000',
    ]
    ctx.fillStyle = '#111111'
    outlineRows.forEach((row, ry) => {
      for (let rx = 0; rx < row.length; rx++) {
        if (row[rx] === '1') ctx.fillRect(x + rx * px, y + ry * px, px, px)
      }
    })
    const fillRows = [
      '000000000',
      '011000110',
      '011111110',
      '011111110',
      '001111100',
      '000111000',
      '000010000',
      '000000000',
    ]
    ctx.fillStyle = color
    fillRows.forEach((row, ry) => {
      for (let rx = 0; rx < row.length; rx++) {
        if (row[rx] === '1') ctx.fillRect(x + rx * px, y + ry * px, px, px)
      }
    })
    ctx.fillStyle = '#fca5a5'
    ctx.fillRect(x + 2 * px, y + 2 * px, px, px)
    return
  }

  const rows = [
    '0110110',
    '1111111',
    '1111111',
    '0111110',
    '0011100',
    '0001000',
  ]
  ctx.fillStyle = color
  rows.forEach((row, ry) => {
    for (let rx = 0; rx < row.length; rx++) {
      if (row[rx] === '1') ctx.fillRect(x + rx * px, y + ry * px, px, px)
    }
  })
}

export async function renderQueenHeartsCanvas(stripProps, { scale = 6, refWidth }, helpers) {
  const { loadImage, roundedRectPath, drawImageCover, applyBWFilterToCanvas } = helpers
  const {
    photos = [],
    slotCount = 4,
    layout = 'strip',
    frame = 'fr-classic',
    radius = 0,
    stickers = [],
    bw = false,
  } = stripProps || {}

  const isGrid = isWideLayout(layout)
  const baseW = isGrid ? 285 : 205
  const displayCount = Math.min(slotCount, 4)
  const activePhotos = photos.slice(0, displayCount)

  const outerPad = 18
  const innerPad = 5
  const qGap = 7
  const frameW = baseW - outerPad * 2
  const innerTrackW = frameW - innerPad * 2
  const isCustomFrame = Boolean(frame && frame !== 'fr-classic')
  const fm = getThemedFrameMetrics(frame, 0)
  const frameRadii = isCustomFrame ? getFrameRadii(frame, radius) : [7, 7, 7, 7]
  const innerRadii = frame === 'fr-rounded'
    ? [9, 9, 9, 9]
    : frame === 'fr-scallop'
      ? [17, 2, 17, 2]
      : isCustomFrame
        ? frameRadii.map((r) => Math.max(0, r - 2))
        : [7, 7, 7, 7]
  const { slots, gridBlockH } = computeCanvasLayoutSlots({
    layout,
    displayCount,
    innerTrackW,
    spacing: qGap,
    startX: outerPad + innerPad,
    startY: outerPad + innerPad,
    fm,
  })
  const frameH = innerPad * 2 + gridBlockH
  const totalLogicalH = outerPad * 2 + frameH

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

  // Outer white playing card
  roundedRectPath(ctx, 0, 0, baseW, totalLogicalH, 6)
  ctx.fillStyle = '#ffffff'
  ctx.fill()
  ctx.strokeStyle = '#e2dfd9'
  ctx.lineWidth = 1.5
  ctx.stroke()

  // Crimson playing-card frame
  roundedRectPath(ctx, outerPad, outerPad, frameW, frameH, 10)
  ctx.strokeStyle = '#e11d48'
  ctx.lineWidth = 1.5
  ctx.stroke()

  // Photo slots
  for (let i = 0; i < displayCount; i++) {
    const slot = slots[i]
    const px = slot.fx + (isCustomFrame ? fm.borderW + fm.padSide : 0)
    const py = slot.fy + (isCustomFrame ? fm.borderW + fm.padTop : 0)
    const slotW = slot.photoW
    const slotH = slot.photoH

    if (isCustomFrame) {
      drawFrameBackdropCanvas(ctx, { frame, fx: slot.fx, fy: slot.fy, fw: slot.fw, fh: slot.fh, frameRadii, scale: 1 })
    }

    ctx.save()
    roundedRectPath(ctx, px, py, slotW, slotH, innerRadii)
    ctx.clip()
    ctx.fillStyle = '#f4f1ec'
    ctx.fillRect(px, py, slotW, slotH)
    const img = loadedImgs[i]
    if (img) {
      drawImageCover(ctx, img, px, py, slotW, slotH)
    }
    ctx.restore()

    if (isCustomFrame) {
      drawFrameStrokeCanvas(ctx, { frame, fm, fx: slot.fx, fy: slot.fy, fw: slot.fw, fh: slot.fh, frameRadii })
    } else {
      ctx.strokeStyle = '#e11d48'
      ctx.lineWidth = 1.25
      roundedRectPath(ctx, px, py, slotW, slotH, 7)
      ctx.stroke()
    }
  }

  // Corner masks + Pixel Q ♥
  const drawCornerIndex = (cx, cy, rotated) => {
    ctx.save()
    if (rotated) {
      ctx.translate(cx, cy)
      ctx.rotate(Math.PI)
      ctx.translate(-cx, -cy)
    }
    ctx.fillStyle = '#ffffff'
    roundedRectPath(ctx, cx - 10, cy - 11, 20, 31, 4)
    ctx.fill()
    drawPixelQCanvas(ctx, cx - 6.5, cy - 8, 2.5, '#e11d48')
    drawPixelHeartCanvas(ctx, cx - 6, cy + 10.5, 1.7, '#e11d48', false)
    ctx.restore()
  }
  drawCornerIndex(outerPad, outerPad, false)
  drawCornerIndex(outerPad + frameW, outerPad + frameH, true)

  // 3 Pixel Hearts divider
  const dividerAfterIdx = displayCount >= 4 ? 1 : 0
  const isSingleOrWide1 = displayCount === 1 || layout === 'wide-1'
  const heartsY = isSingleOrWide1
    ? outerPad + frameH - 6
    : isGrid
      ? outerPad + frameH / 2 - 6
      : outerPad + ((dividerAfterIdx + 1) / displayCount) * frameH - 6
  const heartPx = 1.55
  const heartW = 9 * heartPx
  const heartGap = 3
  const totalHeartsW = heartW * 3 + heartGap * 2
  const startHX = baseW / 2 - totalHeartsW / 2

  if (isSingleOrWide1 || isGrid) {
    ctx.fillStyle = '#ffffff'
    roundedRectPath(ctx, startHX - 5, heartsY - 2, totalHeartsW + 10, 8 * heartPx + 4, 6)
    ctx.fill()
  }
  for (let h = 0; h < 3; h++) {
    drawPixelHeartCanvas(ctx, startHX + h * (heartW + heartGap), heartsY, heartPx, '#ef4444', true)
  }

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
  if (bw) {
    applyBWFilterToCanvas(canvas)
  }
  return canvas
}

export function QueenHeartsThumb() {
  return (
    <div className="w-11 h-full bg-white border border-black/15 shadow-sm p-1.5 relative flex items-center justify-center">
      <div className="w-full h-full border border-[#e11d48] rounded-[3px] p-0.5 flex flex-col gap-0.5 relative">
        <span className="absolute -top-1.5 -left-1 bg-white px-0.5 text-[7px] font-black leading-none text-[#e11d48]">Q♥</span>
        <div className="flex-1 bg-[#fdeef4] border border-[#e11d48]/70 rounded-[2px]" />
        <div className="flex-1 bg-[#fdeef4] border border-[#e11d48]/70 rounded-[2px]" />
        <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[6px] leading-none">❤️❤️❤️</span>
        <span className="absolute -bottom-1.5 -right-1 bg-white px-0.5 text-[7px] font-black leading-none text-[#e11d48] rotate-180">Q♥</span>
      </div>
    </div>
  )
}

export const queenHeartsTemplate = {
  id: 'queen-hearts',
  name: 'QUEEN ♥',
  Component: QueenHeartsStrip,
  renderCanvas: renderQueenHeartsCanvas,
  Thumb: QueenHeartsThumb,
}
