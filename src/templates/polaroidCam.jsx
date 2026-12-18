import Bunny from '../components/Bunny.jsx'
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

function RetroCameraSVG() {
  return (
    <svg viewBox="0 0 200 106" className="w-full h-auto block" aria-hidden="true">
      {/* Camera Body (Cream Vintage Shell) */}
      <path
        d="M14 14 Q14 6 22 6 L178 6 Q186 6 186 14 L190 54 L193 74 Q193 80 187 80 L13 80 Q7 80 7 74 L10 54 Z"
        fill="#f5efe2"
        stroke="#111111"
        strokeWidth="3"
        strokeLinejoin="round"
      />

      {/* Horizontal seam line */}
      <line x1="10" y1="56" x2="190" y2="56" stroke="#111111" strokeWidth="2.2" />

      {/* Top-Left PICO / CLICK Badge */}
      <rect x="20" y="16" width="38" height="14" rx="4" fill="#111111" />
      <text
        x="39"
        y="26"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="8.5"
        fontWeight="900"
        fontFamily="'Outfit', sans-serif"
        letterSpacing="1"
      >
        CLICK
      </text>

      {/* Red Shutter Button */}
      <circle cx="33" cy="43" r="8" fill="#ef4444" stroke="#111111" strokeWidth="2.2" />
      <circle cx="30.5" cy="40.5" r="2" fill="#fca5a5" opacity="0.8" />

      {/* Top-Right Viewfinder */}
      <rect x="142" y="15" width="36" height="22" rx="4" fill="#1c1c1c" stroke="#111111" strokeWidth="2.4" />
      <rect x="147" y="19" width="12" height="6" rx="1.5" fill="#3a3a3a" />

      {/* Rainbow Vertical Film Stripe */}
      <rect x="85" y="45" width="6" height="35" fill="#ef4444" />
      <rect x="91" y="45" width="6" height="35" fill="#f97316" />
      <rect x="97" y="45" width="6" height="35" fill="#facc15" />
      <rect x="103" y="45" width="6" height="35" fill="#22c55e" />
      <rect x="109" y="45" width="6" height="35" fill="#38bdf8" />

      {/* Center Camera Lens */}
      <circle cx="100" cy="34" r="22" fill="#181818" stroke="#111111" strokeWidth="2.8" />
      <circle cx="100" cy="34" r="14.5" fill="#2a2a2a" stroke="#444" strokeWidth="1.5" />
      <circle cx="100" cy="34" r="8.5" fill="#0d0d0d" />
      <path d="M92 27 A 10 10 0 0 1 104 24" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.55" />

      {/* Bottom Dark Ejection Base */}
      <path
        d="M7 76 L193 76 L193 98 Q193 102 189 102 L11 102 Q7 102 7 98 Z"
        fill="#1c1c1c"
        stroke="#111111"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <text
        x="22"
        y="93"
        fill="#e5e5e5"
        fontSize="7.5"
        fontWeight="800"
        fontFamily="'Outfit', sans-serif"
        letterSpacing="1.4"
      >
        PICO CAM
      </text>
    </svg>
  )
}

export function PolaroidCamStrip({
  stripRef,
  photos,
  slotCount,
  layout = 'strip',
  frame = 'fr-classic',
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
  const bg = stripBgStyle(bgColor)
  const darkBg = bgColor === '#111111'
  const filter = bw ? 'grayscale(1) contrast(1.1)' : 'none'
  const { isGrid, templateCols } = getStripGridConfig(layout)
  const hasBotText = Boolean(botText && botText.trim())
  const hasDateText = Boolean(dateText && dateText.trim())
  const framePad = Math.max(8, Math.min(16, padding))

  return (
    <div
      ref={stripRef}
      style={{
        width: '100%',
        boxSizing: 'border-box',
        ...bg,
        border: '1.5px solid #e2dfd9',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.14)',
        padding: `${Math.max(8, framePad - 2)}px ${framePad}px ${framePad}px`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        position: 'relative',
        borderRadius: radius,
        userSelect: 'none',
        filter,
        overflow: 'hidden',
      }}
    >
      {/* Top Retro Camera Header + PICO Bloom Emblem */}
      <div className="relative w-full z-10">
        <RetroCameraSVG />
        {/* Our PICO Logo integrated neatly as the camera's front badge */}
        <div
          style={{
            position: 'absolute',
            right: '14%',
            top: '41%',
            width: 24,
            height: 24,
            borderRadius: '50%',
            background: '#ffffff',
            border: '1.5px solid #111111',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '1.5px 1.5px 0 #111111',
          }}
        >
          <Bunny size={20} animate={false} />
        </div>
      </div>

      {/* Dark Charcoal Film Strip Emerging from the Camera Slot */}
      <div
        style={{
          width: '92%',
          marginTop: -6,
          background: '#2b2b2b',
          border: '2px solid #111111',
          padding: 6,
          display: isGrid ? 'grid' : 'flex',
          gridTemplateColumns: templateCols,
          flexDirection: isGrid ? undefined : 'column',
          gap: Math.max(5, Math.min(12, spacing)),
          boxSizing: 'border-box',
          zIndex: 5,
        }}
      >
        {Array.from({ length: displayCount }).map((_, i) => {
          const photo = activePhotos[i]
          const placement = getSlotGridPlacement(layout, i)
          const isBentoTall = placement.gridRow && String(placement.gridRow).includes('span 2')
          const fStyle = getSlotFrameStyle(frame, radius, 'none', 0, '#1a1a1a')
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
                  backgroundColor: '#1a1a1a',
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
                  <div className="absolute inset-0 flex items-center justify-center bg-[#232323]">
                    <span className="font-bangers text-[0.75rem]" style={{ color: '#555' }}>
                      EMPTY
                    </span>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Optional Footer Caption */}
      {(hasBotText || hasDateText) && (
        <div className="flex flex-col items-center gap-0.5 mt-2">
          {hasBotText && (
            <div
              className="font-caveat font-bold text-center"
              style={{ fontSize: '0.82rem', color: botColor || (darkBg ? '#ddd' : '#333') }}
            >
              {botText}
            </div>
          )}
          {hasDateText && (
            <div
              className="font-caveat text-center"
              style={{ fontSize: '0.68rem', color: botColor || (darkBg ? '#999' : '#777') }}
            >
              {dateText}
            </div>
          )}
        </div>
      )}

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

function drawCameraCanvas(ctx, x, y, w, h, bunnyImg, roundedRectPath) {
  const sx = w / 200
  const sy = h / 106
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(sx, sy)

  // Cream camera body
  ctx.beginPath()
  ctx.moveTo(14, 14)
  ctx.quadraticCurveTo(14, 6, 22, 6)
  ctx.lineTo(178, 6)
  ctx.quadraticCurveTo(186, 6, 186, 14)
  ctx.lineTo(190, 54)
  ctx.lineTo(193, 74)
  ctx.quadraticCurveTo(193, 80, 187, 80)
  ctx.lineTo(13, 80)
  ctx.quadraticCurveTo(7, 80, 7, 74)
  ctx.lineTo(10, 54)
  ctx.closePath()
  ctx.fillStyle = '#f5efe2'
  ctx.fill()
  ctx.lineWidth = 3
  ctx.strokeStyle = '#111111'
  ctx.stroke()

  // Seam line
  ctx.beginPath()
  ctx.moveTo(10, 56)
  ctx.lineTo(190, 56)
  ctx.lineWidth = 2.2
  ctx.stroke()

  // CLICK badge
  roundedRectPath(ctx, 20, 16, 38, 14, 4)
  ctx.fillStyle = '#111111'
  ctx.fill()
  ctx.fillStyle = '#ffffff'
  ctx.font = '900 8.5px "Outfit", sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('CLICK', 39, 23.5)

  // Red shutter button
  ctx.beginPath()
  ctx.arc(33, 43, 8, 0, Math.PI * 2)
  ctx.fillStyle = '#ef4444'
  ctx.fill()
  ctx.lineWidth = 2.2
  ctx.strokeStyle = '#111111'
  ctx.stroke()

  // Viewfinder
  roundedRectPath(ctx, 142, 15, 36, 22, 4)
  ctx.fillStyle = '#1c1c1c'
  ctx.fill()
  ctx.lineWidth = 2.4
  ctx.strokeStyle = '#111111'
  ctx.stroke()
  roundedRectPath(ctx, 147, 19, 12, 6, 1.5)
  ctx.fillStyle = '#3a3a3a'
  ctx.fill()

  // Rainbow stripe
  const stripeColors = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#38bdf8']
  stripeColors.forEach((c, idx) => {
    ctx.fillStyle = c
    ctx.fillRect(85 + idx * 6, 45, 6, 35)
  })

  // Center lens
  ctx.beginPath()
  ctx.arc(100, 34, 22, 0, Math.PI * 2)
  ctx.fillStyle = '#181818'
  ctx.fill()
  ctx.lineWidth = 2.8
  ctx.strokeStyle = '#111111'
  ctx.stroke()

  ctx.beginPath()
  ctx.arc(100, 34, 14.5, 0, Math.PI * 2)
  ctx.fillStyle = '#2a2a2a'
  ctx.fill()
  ctx.lineWidth = 1.5
  ctx.strokeStyle = '#444444'
  ctx.stroke()

  ctx.beginPath()
  ctx.arc(100, 34, 8.5, 0, Math.PI * 2)
  ctx.fillStyle = '#0d0d0d'
  ctx.fill()

  // Lens highlight arc
  ctx.beginPath()
  ctx.arc(100, 34, 10, -Math.PI * 0.72, -Math.PI * 0.32)
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'
  ctx.lineWidth = 2
  ctx.lineCap = 'round'
  ctx.stroke()

  // Bottom dark ejection base
  roundedRectPath(ctx, 7, 76, 186, 26, [0, 0, 4, 4])
  ctx.fillStyle = '#1c1c1c'
  ctx.fill()
  ctx.lineWidth = 2.8
  ctx.strokeStyle = '#111111'
  ctx.stroke()

  ctx.fillStyle = '#e5e5e5'
  ctx.font = '800 7.5px "Outfit", sans-serif'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.fillText('PICO CAM', 22, 90)

  // PICO Logo badge on front-right of camera
  ctx.beginPath()
  ctx.arc(160, 56, 12, 0, Math.PI * 2)
  ctx.fillStyle = '#ffffff'
  ctx.fill()
  ctx.lineWidth = 1.5
  ctx.strokeStyle = '#111111'
  ctx.stroke()
  if (bunnyImg) {
    ctx.drawImage(bunnyImg, 150, 46, 20, 20)
  }

  ctx.restore()
}

export async function renderPolaroidCamCanvas(stripProps, { scale = 6, refWidth } = {}, helpers) {
  const { loadImage, roundedRectPath, drawImageCover, applyBWFilterToCanvas } = helpers
  const {
    photos = [],
    slotCount = 4,
    layout = 'strip',
    frame = 'fr-classic',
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
  const darkBg = bgColor === '#111111'
  const framePad = Math.max(8, Math.min(16, padding))
  const topPad = Math.max(8, framePad - 2)
  const camW = baseW - framePad * 2
  const camH = camW * (106 / 200)

  const stripOuterW = camW * 0.92
  const stripPad = 6
  const slotGap = Math.max(5, Math.min(12, spacing))
  const innerTrackW = stripOuterW - stripPad * 2 - 4 // 2px border each side
  const stripX = (baseW - stripOuterW) / 2
  const stripY = topPad + camH - 6
  const isCustomFrame = Boolean(frame && frame !== 'fr-classic')
  const fm = getThemedFrameMetrics(frame, 0)
  const frameRadii = isCustomFrame ? getFrameRadii(frame, radius) : [0, 0, 0, 0]
  const innerRadii = frame === 'fr-rounded'
    ? [9, 9, 9, 9]
    : frame === 'fr-scallop'
      ? [17, 2, 17, 2]
      : isCustomFrame
        ? frameRadii.map((r) => Math.max(0, r - 2))
        : [0, 0, 0, 0]
  const { slots, gridBlockH } = computeCanvasLayoutSlots({
    layout,
    displayCount,
    innerTrackW,
    spacing: slotGap,
    startX: stripX + 2 + stripPad,
    startY: stripY + 2 + stripPad,
    fm,
  })
  const filmStripH = 4 + stripPad * 2 + gridBlockH

  const hasBotText = Boolean(botText && botText.trim())
  const hasDateText = Boolean(dateText && dateText.trim())
  const footerH = (hasBotText || hasDateText)
    ? 8 + (hasBotText ? 15 : 0) + (hasDateText ? 13 : 0)
    : 0

  const totalLogicalH = topPad + camH - 6 + filmStripH + footerH + framePad

  const safeMaxScale = Math.max(4, Math.floor(3960 / Math.max(baseW, totalLogicalH)))
  const renderScale = Math.min(8, Math.max(scale, safeMaxScale))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(baseW * renderScale)
  canvas.height = Math.round(totalLogicalH * renderScale)
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'

  // Load photos + PICO Bunny logo SVG as image
  const bunnySvg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 200 200"><defs><radialGradient id="sg"><stop offset="0%" stop-color="#ffd166"/><stop offset="100%" stop-color="#ff4d6d"/></radialGradient><linearGradient id="pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ff4d6d"/><stop offset="100%" stop-color="#ffd166"/></linearGradient><linearGradient id="ig" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ff758f"/><stop offset="100%" stop-color="#ffe066"/></linearGradient><radialGradient id="cg"><stop offset="0%" stop-color="#fff"/><stop offset="100%" stop-color="#ffd166"/></radialGradient></defs><circle cx="100" cy="100" r="70" fill="url(#sg)" opacity="0.25"/>${Array.from({ length: 10 }, (_, i) => `<ellipse cx="100" cy="45" rx="12" ry="40" fill="url(#pg)" opacity="0.85" transform="rotate(${i * 36} 100 100)"/>`).join('')}${Array.from({ length: 6 }, (_, i) => `<ellipse cx="100" cy="65" rx="8" ry="28" fill="url(#ig)" opacity="0.9" transform="rotate(${i * 60} 100 100)"/>`).join('')}<circle cx="100" cy="100" r="18" fill="url(#cg)"/></svg>`
  const bunnyDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(bunnySvg)}`

  const [loadedImgs, bunnyImg] = await Promise.all([
    Promise.all(activePhotos.map((p) => (p?.url ? loadImage(p.url).catch(() => null) : null))),
    loadImage(bunnyDataUrl).catch(() => null),
  ])

  ctx.save()
  ctx.scale(renderScale, renderScale)

  const outerR = Math.max(0, radius)
  roundedRectPath(ctx, 0, 0, baseW, totalLogicalH, outerR)
  ctx.save()
  ctx.clip()

  drawStripBackground(ctx, bgColor, baseW, totalLogicalH, 1)

  // Film strip emerging under camera slot
  ctx.fillStyle = '#2b2b2b'
  ctx.fillRect(stripX, stripY, stripOuterW, filmStripH)
  ctx.strokeStyle = '#111111'
  ctx.lineWidth = 2
  ctx.strokeRect(stripX + 1, stripY + 1, stripOuterW - 2, filmStripH - 2)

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
    ctx.fillStyle = '#1a1a1a'
    ctx.fillRect(px, py, slotW, slotH)
    if (loadedImgs[i]) {
      drawImageCover(ctx, loadedImgs[i], px, py, slotW, slotH)
    }
    ctx.restore()

    if (isCustomFrame) {
      drawFrameStrokeCanvas(ctx, { frame, fm, fx: slot.fx, fy: slot.fy, fw: slot.fw, fh: slot.fh, frameRadii })
    }
  }

  // Draw Retro Camera on top of strip lip
  drawCameraCanvas(ctx, framePad, topPad, camW, camH, bunnyImg, roundedRectPath)

  // Footer text
  if (hasBotText || hasDateText) {
    let fy = stripY + filmStripH + 8
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    if (hasBotText) {
      ctx.fillStyle = botColor || (darkBg ? '#dddddd' : '#333333')
      ctx.font = '700 13px "Caveat", cursive'
      ctx.fillText(botText, baseW / 2, fy)
      fy += 15
    }
    if (hasDateText) {
      ctx.fillStyle = botColor || (darkBg ? '#999999' : '#777777')
      ctx.font = '400 11px "Caveat", cursive'
      ctx.fillText(dateText, baseW / 2, fy)
    }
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
  ctx.strokeStyle = '#e2dfd9'
  ctx.lineWidth = 1.5
  roundedRectPath(ctx, 0.75, 0.75, baseW - 1.5, totalLogicalH - 1.5, outerR)
  ctx.stroke()

  ctx.restore()
  if (bw) {
    applyBWFilterToCanvas(canvas)
  }
  return canvas
}

export function PolaroidCamThumb() {
  return (
    <div className="w-11 h-full bg-white border border-black/20 shadow-sm p-1 flex flex-col items-center">
      <div className="w-full h-5 bg-[#f5efe2] border border-ink rounded-[3px] relative flex items-center justify-center">
        <span className="w-2.5 h-2.5 rounded-full bg-ink" />
        <span className="w-1 h-1 rounded-full bg-red-500 absolute left-1 bottom-0.5" />
      </div>
      <div className="w-[88%] flex-1 bg-[#2b2b2b] border border-ink p-0.5 flex flex-col gap-0.5 -mt-0.5">
        <div className="flex-1 bg-white/80" />
        <div className="flex-1 bg-white/80" />
      </div>
    </div>
  )
}

export const polaroidCamTemplate = {
  id: 'polaroid-cam',
  name: 'PICO CAM',
  Component: PolaroidCamStrip,
  renderCanvas: renderPolaroidCamCanvas,
  Thumb: PolaroidCamThumb,
}
