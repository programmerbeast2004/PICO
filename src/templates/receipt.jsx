import { stripBgStyle } from '../components/Strip.jsx'
import {
  getFrameMetrics,
  getFrameRadii,
  drawStripBackground,
  drawFrameBackdropCanvas,
  drawFrameStrokeCanvas,
} from '../utils/exportStrip.js'
import { isWideLayout, getStripGridConfig, getSlotGridPlacement, computeCanvasLayoutSlots } from '../utils/layoutPresets.js'

// Real scannable 29x29 QR matrix (ISO/IEC 18004, Level M) for https://pico.its-apoorv.me/
const QR_MATRIX = [
  '11111110010110011001101111111',
  '10000010011010000100001000001',
  '10111010101010101011001011101',
  '10111010111100001110101011101',
  '10111010110101110111101011101',
  '10000010101011111100101000001',
  '11111110101010101010101111111',
  '00000000111011010011100000000',
  '10111110010010110101001111100',
  '11000000111010011111111010001',
  '01100111000000000000101100000',
  '11010000101100101001111101010',
  '01011110100110001101000001100',
  '00100100111101110011111110001',
  '01001111110111111000011101100',
  '11111001111101010000000010010',
  '00100111000100110110100001100',
  '11011000011010011111101110101',
  '10111110111000000100100110100',
  '10101001101100101000010000010',
  '10110011110000001010111110111',
  '00000000111111110110100011111',
  '11111110001001111101101011100',
  '10000010101111010111100010001',
  '10111010100000110000111110111',
  '10111010101001011011000001100',
  '10111010110000000011101111110',
  '10000010000010101000110011010',
  '11111110111010001010001011100',
]
const QR_SIZE = QR_MATRIX.length

function ReceiptQR({ size = 60 }) {
  return (
    <div
      style={{
        background: '#ffffff',
        padding: 4,
        borderRadius: 4,
        display: 'inline-flex',
      }}
      title="Scan to visit https://pico.its-apoorv.me/"
    >
      <svg width={size} height={size} viewBox={`0 0 ${QR_SIZE} ${QR_SIZE}`} shapeRendering="crispEdges" aria-label="QR code for pico.its-apoorv.me">
        {QR_MATRIX.map((row, ry) =>
          row.split('').map((cell, cx) =>
            cell === '1' ? <rect key={`${ry}-${cx}`} x={cx} y={ry} width="1" height="1" fill="#111111" /> : null
          )
        )}
      </svg>
    </div>
  )
}

function DashedRule({ color }) {
  return (
    <div
      style={{
        width: '100%',
        borderTop: `1.5px dashed ${color}`,
        opacity: 0.45,
        margin: '2px 0',
      }}
    />
  )
}

export function ReceiptStrip({
  stripRef,
  photos,
  slotCount,
  layout = 'strip',
  topText,
  botText,
  dateText,
  bgColor = '#ffffff',
  frame = 'fr-classic',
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
  const inkColor = darkBg ? '#f3f3f3' : '#111111'
  const mutedColor = botColor || (darkBg ? '#bbbbbb' : '#555555')
  const filter = bw ? 'grayscale(1) contrast(1.1)' : 'none'
  const { isGrid, templateCols } = getStripGridConfig(layout)

  const hasHeader = Boolean(topText && topText.trim())
  const hasBotText = Boolean(botText && botText.trim())
  const hasDateText = Boolean(dateText && dateText.trim())

  const useCustomHeaderBar = headerBg && headerBg.toLowerCase() !== '#111111'
  const titleTextColor = useCustomHeaderBar
    ? (headerColor || '#111111')
    : (headerColor && headerColor.toLowerCase() !== '#ffffff' ? headerColor : inkColor)

  return (
    <div
      ref={stripRef}
      style={{
        width: '100%',
        boxSizing: 'border-box',
        ...bg,
        border: `1.5px solid ${darkBg ? '#333' : '#e2dfd9'}`,
        boxShadow: '0 8px 24px rgba(0,0,0,0.14)',
        padding: padding,
        display: 'flex',
        flexDirection: 'column',
        gap: Math.max(5, Math.round(spacing * 0.65)),
        position: 'relative',
        borderRadius: radius,
        userSelect: 'none',
        filter,
        overflow: 'hidden',
        color: inkColor,
        fontFamily: "'Courier New', ui-monospace, SFMono-Regular, Menlo, monospace",
      }}
    >
      {/* Top Receipt Title (editable via Top Header + Bg/Txt colors) */}
      {hasHeader && (
        <div
          className="font-bangers text-center uppercase leading-none"
          style={{
            fontSize: '1.35rem',
            letterSpacing: '2.5px',
            padding: useCustomHeaderBar ? '6px 8px' : '4px 2px 2px',
            borderRadius: useCustomHeaderBar ? 6 : 0,
            background: useCustomHeaderBar ? headerBg : 'transparent',
            color: titleTextColor,
          }}
        >
          {topText}
        </div>
      )}

      {/* Date / Edition Subheader */}
      {hasDateText && (
        <div className="text-center leading-tight" style={{ fontSize: '0.68rem', color: mutedColor }}>
          <div style={{ fontWeight: 700, letterSpacing: '0.6px' }}>PICO STUDIO EDITION</div>
          <div style={{ opacity: 0.85 }}>{dateText}</div>
        </div>
      )}

      {/* Receipt Track / Shot Summary */}
      <div className="flex flex-col gap-1" style={{ fontSize: '0.62rem', color: inkColor }}>
        <div className="text-center font-bold tracking-widest" style={{ opacity: 0.8 }}>
          SESSION
        </div>
        <DashedRule color={inkColor} />
        <div className="flex justify-between font-bold">
          <span>SHOTS</span>
          <span>0{displayCount}</span>
        </div>
        <div className="flex justify-between">
          <span>FORMAT</span>
          <span>{isGrid ? '2×2 CARD' : '4-CUT STRIP'}</span>
        </div>
        <DashedRule color={inkColor} />
        <div className="flex justify-between font-bold">
          <span>TOTAL</span>
          <span>100% YOURS</span>
        </div>
        <DashedRule color={inkColor} />
      </div>

      {/* Photo Slots — honors Layout, Frame Style, Gap & Corner Roundness */}
      <div
        style={{
          display: isGrid ? 'grid' : 'flex',
          gridTemplateColumns: templateCols,
          flexDirection: isGrid ? undefined : 'column',
          gap: spacing,
          width: '100%',
        }}
      >
        {Array.from({ length: displayCount }).map((_, i) => {
          const photo = activePhotos[i]
          const placement = getSlotGridPlacement(layout, i)
          const isBentoTall = placement.gridRow && String(placement.gridRow).includes('span 2')
          const customOuterR = radius > 0 ? Math.max(0, radius - 3) : undefined
          const innerCornerR =
            frame === 'fr-rounded' ? 9
            : frame === 'fr-scallop' ? '17px 2px 17px 2px'
            : radius > 0 ? Math.max(0, radius - 5) : 0

          return (
            <div
              key={i}
              className={`relative ${frame}`}
              style={{
                width: '100%',
                ...placement,
                ...(customOuterR !== undefined ? { borderRadius: customOuterR } : {}),
                height: isBentoTall ? '100%' : undefined,
                display: isBentoTall ? 'flex' : undefined,
                flexDirection: isBentoTall ? 'column' : undefined,
                boxSizing: 'border-box',
              }}
            >
              <div
                className="w-full relative overflow-hidden"
                style={{
                  aspectRatio: isBentoTall ? undefined : '4 / 3',
                  flex: isBentoTall ? 1 : undefined,
                  height: isBentoTall ? '100%' : undefined,
                  borderRadius: innerCornerR,
                  backgroundColor: '#f3f0ea',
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
                  <div className="absolute inset-0 flex items-center justify-center bg-[#eee]">
                    <span className="font-bangers text-[0.75rem]" style={{ color: '#ccc' }}>
                      EMPTY
                    </span>
                    <span
                      className="font-bangers absolute top-1 left-2 text-[0.62rem] select-none pointer-events-none"
                      style={{ color: 'rgba(0,0,0,0.22)' }}
                    >
                      {i + 1}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Receipt Metadata + Keep-sake Notes */}
      <div className="flex flex-col gap-1" style={{ fontSize: '0.6rem', color: inkColor }}>
        {hasBotText && (
          <div className="flex justify-between font-bold" style={{ color: mutedColor }}>
            <span>NOTE:</span>
            <span className="truncate max-w-[65%] text-right">{botText}</span>
          </div>
        )}
        {hasDateText && (
          <div className="flex justify-between">
            <span>DATE:</span>
            <span>{dateText}</span>
          </div>
        )}
        <DashedRule color={inkColor} />
        <div className="text-center font-bold tracking-wider py-0.5" style={{ fontSize: '0.58rem' }}>
          ★ PICO PHOTOBOOTH KEEPSAKE ★
        </div>
        <div className="leading-snug" style={{ fontSize: '0.56rem', opacity: 0.78 }}>
          * Captured locally in your browser.<br />
          * Zero backend saved · 100% private.
        </div>
        <DashedRule color={inkColor} />
      </div>

      {/* Centered Receipt QR Code */}
      <div className="flex flex-col items-center justify-center py-1">
        <ReceiptQR size={56} color={inkColor} />
      </div>

      <DashedRule color={inkColor} />

      {/* Receipt Bottom Sign-off */}
      <div className="text-center space-y-0.5 pt-0.5">
        {hasBotText && (
          <div className="font-caveat font-bold" style={{ fontSize: '0.78rem', color: mutedColor }}>
            {botText}
          </div>
        )}
        <div className="font-bangers tracking-[2px]" style={{ fontSize: '0.75rem', opacity: 0.85 }}>
          PICO STUDIO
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

function drawDashedLineCanvas(ctx, x1, x2, y, color) {
  ctx.save()
  ctx.strokeStyle = color
  ctx.globalAlpha = 0.45
  ctx.lineWidth = 1.2
  ctx.setLineDash([4, 3])
  ctx.beginPath()
  ctx.moveTo(x1, y)
  ctx.lineTo(x2, y)
  ctx.stroke()
  ctx.restore()
}

export async function renderReceiptCanvas(stripProps, { scale = 6, refWidth } = {}, helpers) {
  const { loadImage, roundedRectPath, drawImageCover, applyBWFilterToCanvas } = helpers
  const {
    photos = [],
    slotCount = 4,
    layout = 'strip',
    topText = 'PHOTO BOOTH',
    botText = 'PICO ♡',
    dateText = '',
    bgColor = '#ffffff',
    frame = 'fr-classic',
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
  const inkColor = darkBg ? '#f3f3f3' : '#111111'
  const mutedColor = botColor || (darkBg ? '#bbbbbb' : '#555555')
  const gap = Math.max(5, Math.round(spacing * 0.65))

  const hasHeader = Boolean(topText && topText.trim())
  const hasBotText = Boolean(botText && botText.trim())
  const hasDateText = Boolean(dateText && dateText.trim())
  const useCustomHeaderBar = headerBg && headerBg.toLowerCase() !== '#111111'
  const titleTextColor = useCustomHeaderBar
    ? (headerColor || '#111111')
    : (headerColor && headerColor.toLowerCase() !== '#ffffff' ? headerColor : inkColor)

  const fm = getFrameMetrics(frame)
  const innerTrackW = baseW - padding * 2
  const { slots, gridBlockH } = computeCanvasLayoutSlots({
    layout,
    displayCount,
    innerTrackW,
    spacing,
    startX: padding,
    startY: 0,
    fm,
  })

  const headerH = hasHeader ? (useCustomHeaderBar ? 30 : 26) : 0
  const dateBlockH = hasDateText ? 24 : 0
  const summaryBlockH = 62
  const metaBlockH = (hasBotText ? 13 : 0) + (hasDateText ? 13 : 0) + 46
  const qrBlockH = 68
  const footerBlockH = (hasBotText ? 16 : 0) + 18

  const totalLogicalH =
    padding * 2 +
    headerH + (hasHeader ? gap : 0) +
    dateBlockH + (hasDateText ? gap : 0) +
    summaryBlockH + gap +
    gridBlockH + gap +
    metaBlockH + gap +
    qrBlockH + gap +
    footerBlockH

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

  let y = padding

  // 1. Top Title
  if (hasHeader) {
    if (useCustomHeaderBar) {
      roundedRectPath(ctx, padding, y, innerTrackW, headerH, 6)
      ctx.fillStyle = headerBg
      ctx.fill()
    }
    ctx.fillStyle = titleTextColor
    ctx.font = '400 21px "Bangers", sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(topText.toUpperCase(), baseW / 2, y + headerH / 2 + 1)
    y += headerH + gap
  }

  // 2. Date / Edition
  if (hasDateText) {
    ctx.fillStyle = mutedColor
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    ctx.font = '700 9.5px "Courier New", monospace'
    ctx.fillText('PICO STUDIO EDITION', baseW / 2, y)
    ctx.font = '400 9px "Courier New", monospace'
    ctx.fillText(dateText, baseW / 2, y + 12)
    y += dateBlockH + gap
  }

  // 3. Receipt Session Summary
  ctx.fillStyle = inkColor
  ctx.textBaseline = 'top'
  ctx.textAlign = 'center'
  ctx.font = '700 9.5px "Courier New", monospace'
  ctx.fillText('SESSION', baseW / 2, y)
  drawDashedLineCanvas(ctx, padding, baseW - padding, y + 13, inkColor)

  ctx.textAlign = 'left'
  ctx.font = '700 9.5px "Courier New", monospace'
  ctx.fillText('SHOTS', padding, y + 18)
  ctx.font = '400 9.5px "Courier New", monospace'
  ctx.fillText('FORMAT', padding, y + 30)
  ctx.font = '700 9.5px "Courier New", monospace'
  ctx.fillText('TOTAL', padding, y + 46)

  ctx.textAlign = 'right'
  ctx.fillText(`0${displayCount}`, baseW - padding, y + 18)
  ctx.font = '400 9.5px "Courier New", monospace'
  ctx.fillText(isGrid ? '2x2 CARD' : '4-CUT STRIP', baseW - padding, y + 30)
  ctx.font = '700 9.5px "Courier New", monospace'
  ctx.fillText('100% YOURS', baseW - padding, y + 46)

  drawDashedLineCanvas(ctx, padding, baseW - padding, y + 41, inkColor)
  drawDashedLineCanvas(ctx, padding, baseW - padding, y + 59, inkColor)
  y += summaryBlockH + gap

  // 4. Photo Slots with Frame Styles
  const frameRadii = getFrameRadii(frame, radius)
  const innerRadii = frame === 'fr-rounded'
    ? [9, 9, 9, 9]
    : frame === 'fr-scallop'
      ? [17, 2, 17, 2]
      : frameRadii.map((r) => Math.max(0, r - 2))

  for (let i = 0; i < displayCount; i++) {
    const slot = slots[i]
    const fx = slot.fx
    const fy = y + slot.fy
    const fw = slot.fw
    const fh = slot.fh
    const slotPhotoW = slot.photoW
    const slotPhotoH = slot.photoH

    if (frame === 'fr-shadow' || frame === 'fr-polaroid') {
      drawFrameBackdropCanvas(ctx, { frame, fx, fy, fw, fh, frameRadii, scale: 1 })
    } else {
      ctx.save()
      roundedRectPath(ctx, fx, fy, fw, fh, frameRadii)
      ctx.fillStyle = '#ffffff'
      ctx.fill()
      ctx.restore()
    }

    const px = fx + fm.borderW + fm.padSide
    const py = fy + fm.borderW + fm.padTop
    ctx.save()
    roundedRectPath(ctx, px, py, slotPhotoW, slotPhotoH, innerRadii)
    ctx.clip()
    ctx.fillStyle = '#f3f0ea'
    ctx.fillRect(px, py, slotPhotoW, slotPhotoH)
    if (loadedImgs[i]) {
      drawImageCover(ctx, loadedImgs[i], px, py, slotPhotoW, slotPhotoH)
    }
    ctx.restore()

    drawFrameStrokeCanvas(ctx, { frame, fm, fx, fy, fw, fh, frameRadii })

    if (fm.borderW > 0) {
      ctx.save()
      ctx.strokeStyle = frame === 'fr-polaroid' ? '#e5e5e5' : '#111111'
      ctx.lineWidth = fm.borderW
      if (frame === 'fr-dashed') ctx.setLineDash([6, 4])
      if (frame === 'fr-dotted') {
        ctx.setLineDash([0.1, 5.5])
        ctx.lineCap = 'round'
      }
      roundedRectPath(ctx, fx + fm.borderW / 2, fy + fm.borderW / 2, fw - fm.borderW, fh - fm.borderW, frameRadii)
      ctx.stroke()
      ctx.restore()
    }
  }
  y += gridBlockH + gap

  // 5. Metadata Block
  let my = y
  ctx.textBaseline = 'top'
  if (hasBotText) {
    ctx.fillStyle = mutedColor
    ctx.font = '700 9px "Courier New", monospace'
    ctx.textAlign = 'left'
    ctx.fillText('NOTE:', padding, my)
    ctx.textAlign = 'right'
    ctx.fillText(botText.slice(0, 22), baseW - padding, my)
    my += 13
  }
  if (hasDateText) {
    ctx.fillStyle = inkColor
    ctx.font = '400 9px "Courier New", monospace'
    ctx.textAlign = 'left'
    ctx.fillText('DATE:', padding, my)
    ctx.textAlign = 'right'
    ctx.fillText(dateText, baseW - padding, my)
    my += 13
  }
  drawDashedLineCanvas(ctx, padding, baseW - padding, my + 2, inkColor)
  ctx.fillStyle = inkColor
  ctx.textAlign = 'center'
  ctx.font = '700 9px "Courier New", monospace'
  ctx.fillText('★ PICO PHOTOBOOTH KEEPSAKE ★', baseW / 2, my + 8)
  ctx.font = '400 8.5px "Courier New", monospace'
  ctx.textAlign = 'left'
  ctx.fillText('* Captured locally in your browser.', padding, my + 21)
  ctx.fillText('* Zero backend saved · 100% private.', padding, my + 32)
  drawDashedLineCanvas(ctx, padding, baseW - padding, my + 44, inkColor)
  y += metaBlockH + gap

  // 6. Scannable Official Site QR Matrix (with crisp white quiet zone)
  const qrSize = 56
  const qrPad = 4
  const qrCell = qrSize / QR_SIZE
  const qrX = baseW / 2 - qrSize / 2
  const qrY = y + 4
  ctx.fillStyle = '#ffffff'
  roundedRectPath(ctx, qrX - qrPad, qrY - qrPad, qrSize + qrPad * 2, qrSize + qrPad * 2, 4)
  ctx.fill()
  ctx.fillStyle = '#111111'
  QR_MATRIX.forEach((row, ry) => {
    for (let cx = 0; cx < row.length; cx++) {
      if (row[cx] === '1') {
        ctx.fillRect(qrX + cx * qrCell, qrY + ry * qrCell, qrCell, qrCell)
      }
    }
  })
  drawDashedLineCanvas(ctx, padding, baseW - padding, y + qrBlockH - 2, inkColor)
  y += qrBlockH + gap

  // 7. Bottom Sign-off
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  if (hasBotText) {
    ctx.fillStyle = mutedColor
    ctx.font = '700 12px "Caveat", cursive'
    ctx.fillText(botText, baseW / 2, y)
    y += 16
  }
  ctx.fillStyle = inkColor
  ctx.font = '400 11px "Bangers", sans-serif'
  ctx.fillText('PICO STUDIO', baseW / 2, y)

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

export function ReceiptThumb() {
  return (
    <div className="w-10 h-full bg-white border border-black/20 shadow-sm p-1 flex flex-col items-center justify-between text-[5px] font-mono text-ink">
      <div className="font-black tracking-tighter text-[6px] leading-none">PICO</div>
      <div className="w-full border-t border-dashed border-ink/40" />
      <div className="w-full flex-1 bg-ink/10 border border-ink/50 my-0.5" />
      <div className="w-full border-t border-dashed border-ink/40" />
      <div className="w-3 h-3 grid grid-cols-3 gap-[1px] p-[1px]">
        <span className="bg-ink" /><span /><span className="bg-ink" />
        <span /><span className="bg-ink" /><span />
        <span className="bg-ink" /><span /><span className="bg-ink" />
      </div>
    </div>
  )
}

export const receiptTemplate = {
  id: 'receipt',
  name: 'RECEIPT',
  Component: ReceiptStrip,
  renderCanvas: renderReceiptCanvas,
  Thumb: ReceiptThumb,
}
