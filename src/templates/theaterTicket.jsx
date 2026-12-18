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

const TICKET_BARS = [2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 2, 1, 3, 1, 2, 1, 1, 3, 1, 2, 1, 2, 1, 3, 1, 2, 1, 2, 3, 1]

function TicketBarcode({ color = '#1c1917', width = 148, height = 34 }) {
  let x = 0
  const rects = []
  TICKET_BARS.forEach((w, idx) => {
    if (idx % 2 === 0) {
      rects.push(<rect key={idx} x={x} y={0} width={w} height={height} fill={color} />)
    }
    x += w + 1
  })
  return (
    <svg width={width} height={height} viewBox={`0 0 ${x} ${height}`} shapeRendering="crispEdges" aria-hidden="true">
      {rects}
    </svg>
  )
}

function TheaterMasksSVG({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 24" fill="none" aria-hidden="true">
      <path d="M2 4 C2 2, 12 2, 12 4 L12 11 C12 15, 7 17, 7 17 C7 17, 2 15, 2 11 Z" fill="#b93832" stroke="#fff5ef" strokeWidth="1" />
      <circle cx="5.5" cy="8" r="1" fill="#fff5ef" />
      <circle cx="8.5" cy="8" r="1" fill="#fff5ef" />
      <path d="M5 11 Q7 13 9 11" stroke="#fff5ef" strokeWidth="1.1" strokeLinecap="round" />
      <path d="M15 6 C15 4, 25 4, 25 6 L25 13 C25 17, 20 19, 20 19 C20 19, 15 17, 15 13 Z" fill="#8f2622" stroke="#fff5ef" strokeWidth="1" />
      <circle cx="18.5" cy="10" r="1" fill="#fff5ef" />
      <circle cx="21.5" cy="10" r="1" fill="#fff5ef" />
      <path d="M18 14 Q20 12.2 22 14" stroke="#fff5ef" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  )
}

function MiniCinemaTicketsSVG() {
  return (
    <svg width="26" height="24" viewBox="0 0 32 30" fill="none" aria-hidden="true">
      <g transform="rotate(-14 14 12)">
        <rect x="3" y="4" width="22" height="11" rx="2" fill="#d94e45" stroke="#fff" strokeWidth="1" />
        <text x="14" y="11.5" textAnchor="middle" fill="#fff" fontSize="5" fontWeight="800" fontFamily="serif">PICO</text>
      </g>
      <g transform="rotate(10 18 20)">
        <rect x="6" y="14" width="22" height="11" rx="2" fill="#3b82c4" stroke="#fff" strokeWidth="1" />
        <text x="17" y="21.5" textAnchor="middle" fill="#fff" fontSize="4.6" fontWeight="800" fontFamily="serif">CINEMA</text>
      </g>
    </svg>
  )
}

export function TheaterTicketStrip({
  stripRef,
  photos,
  slotCount,
  layout = 'strip',
  frame = 'fr-classic',
  ticketOrientation = 'sideways',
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
  const { isGrid, templateCols } = getStripGridConfig(layout)
  const isSidewaysSingle = displayCount === 1 && layout === 'strip' && ticketOrientation !== 'portrait'
  const filter = bw ? 'grayscale(1) contrast(1.1)' : 'none'

  const paperBg = bgColor === '#ffffff' ? { background: '#fff3ec' } : stripBgStyle(bgColor)
  const darkBg = bgColor === '#111111'
  const coral = '#c94a42'
  const titleInk = (headerBg && headerBg.toLowerCase() !== '#111111')
    ? headerBg
    : (headerColor && headerColor.toLowerCase() !== '#ffffff' ? headerColor : (darkBg ? '#f5f5f5' : '#1c1917'))
  const subInk = botColor || (darkBg ? '#dddddd' : '#3a2b28')

  const hasHeader = Boolean(topText && topText.trim())
  const hasBotText = Boolean(botText && botText.trim())
  const hasDateText = Boolean(dateText && dateText.trim())
  const ticketTitle = hasHeader ? topText : 'THEATER TICKET'
  const serifFont = "'Cinzel', 'Playfair Display', Georgia, 'Times New Roman', serif"
  const scriptFont = "'Great Vibes', 'Playfair Display', Georgia, cursive"

  if (isSidewaysSingle) {
    const photo = activePhotos[0]
    return (
      <div
        ref={stripRef}
        style={{
          width: '100%',
          boxSizing: 'border-box',
          ...paperBg,
          border: `1.5px solid ${darkBg ? '#333' : '#ebd9cf'}`,
          boxShadow: '0 8px 24px rgba(0,0,0,0.14)',
          padding: 12,
          display: 'flex',
          flexDirection: 'column',
          gap: 9,
          position: 'relative',
          borderRadius: radius,
          userSelect: 'none',
          filter,
          overflow: 'hidden',
        }}
      >
        {/* Top Single Photo with Mini Cinema Ticket Stamp */}
        <div
          className="relative w-full overflow-hidden"
          style={{
            aspectRatio: '4 / 3',
            border: `1.5px solid ${coral}`,
            borderRadius: Math.max(3, radius),
            backgroundColor: '#f3e7e0',
          }}
        >
          {photo ? (
            <img
              src={photo.url}
              alt="Photo 1"
              crossOrigin="anonymous"
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                width: '75%',
                height: '133.3333%',
                transform: 'translate(-50%, -50%) rotate(90deg)',
                objectFit: 'cover',
                display: 'block',
                imageRendering: 'high-quality',
              }}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-[#f3e7e0]">
              <span style={{ fontFamily: serifFont, fontWeight: 700, fontSize: '0.8rem', color: '#c8b0a5' }}>
                EMPTY
              </span>
            </div>
          )}
          <div style={{ position: 'absolute', top: 4, left: 4, zIndex: 10, pointerEvents: 'none' }}>
            <MiniCinemaTicketsSVG />
          </div>
        </div>

        {/* Middle Sideways Ticket Stub (Rotated 90deg Typography!) */}
        <div
          className="relative"
          style={{
            border: `1.5px solid ${coral}`,
            borderRadius: 6,
            padding: 6,
            minHeight: 112,
            display: 'flex',
            alignItems: 'stretch',
            justifyContent: 'space-between',
            gap: 6,
          }}
        >
          <div style={{ position: 'absolute', top: -11, right: 6, zIndex: 10 }}>
            <TheaterMasksSVG size={24} />
          </div>

          {/* Left: Rotated Stub Details Table */}
          <div
            style={{
              width: '46%',
              border: `1px solid ${coral}`,
              borderRadius: 4,
              display: 'flex',
              flexDirection: 'column',
              fontSize: '0.52rem',
              color: subInk,
              fontFamily: serifFont,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                flex: 1.15,
                borderBottom: `1px solid ${coral}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                writingMode: 'vertical-rl',
                textOrientation: 'mixed',
                fontWeight: 700,
                padding: '4px 2px',
                lineHeight: 1.15,
                textAlign: 'center',
              }}
            >
              <span>{hasDateText ? dateText : 'TODAY'}</span>
              <span className="inline-flex items-center gap-0.5 mt-1" style={{ fontSize: '0.46rem', opacity: 0.85 }}>
                <Bunny size={9} animate={false} />
                PICO
              </span>
            </div>
            <div style={{ flex: 0.85, display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
              <div
                style={{
                  borderRight: `1px solid ${coral}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  writingMode: 'vertical-rl',
                  fontWeight: 700,
                  fontSize: '0.48rem',
                }}
              >
                ROW 38
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  writingMode: 'vertical-rl',
                  fontWeight: 700,
                  fontSize: '0.48rem',
                }}
              >
                SEAT A45
              </div>
            </div>
          </div>

          {/* Right: Rotated 90deg Serif Ticket Title + Stars + Script */}
          <div
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              writingMode: 'vertical-rl',
              textOrientation: 'mixed',
              textAlign: 'center',
              gap: 3,
              padding: '4px 2px',
            }}
          >
            <div
              style={{
                fontFamily: serifFont,
                fontWeight: 900,
                fontSize: '0.88rem',
                letterSpacing: '0.8px',
                textTransform: 'uppercase',
                color: titleInk,
                lineHeight: 1.05,
              }}
            >
              {ticketTitle}
            </div>
            <div style={{ fontSize: '0.55rem', color: coral, letterSpacing: '3px', lineHeight: 1 }}>
              ★★★
            </div>
            {hasBotText && (
              <div
                style={{ fontFamily: scriptFont, fontSize: '1.05rem', color: subInk, lineHeight: 1.05 }}
              >
                {botText}
              </div>
            )}
          </div>
        </div>

        {/* Perforation Tear Line + Wide Barcode */}
        <div style={{ borderTop: `1.5px dashed ${coral}`, opacity: 0.65 }} />
        <div className="flex flex-col items-center justify-center pt-0.5">
          <TicketBarcode color={darkBg ? '#f3f3f3' : '#1c1917'} width={144} height={32} />
        </div>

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

  // Upright Multi-Shot Premium Cinema Ticket Strip
  const pad = Math.max(8, Math.min(14, padding))
  const slotGap = Math.max(5, Math.min(12, spacing))

  return (
    <div
      ref={stripRef}
      style={{
        width: '100%',
        boxSizing: 'border-box',
        ...paperBg,
        border: `1.5px solid ${darkBg ? '#333' : '#ebd9cf'}`,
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
      {/* Double-Line Coral Ticket Frame */}
      <div
        className="relative flex flex-col gap-2"
        style={{
          border: `1.5px solid ${coral}`,
          outline: `1px solid ${coral}`,
          outlineOffset: '-4px',
          borderRadius: 4,
          padding: '10px 9px',
        }}
      >
        {/* Top Serif Masthead */}
        <div className="text-center space-y-0.5">
          <div
            style={{
              fontFamily: serifFont,
              fontWeight: 900,
              fontSize: '0.96rem',
              letterSpacing: '1.2px',
              textTransform: 'uppercase',
              color: titleInk,
              lineHeight: 1.05,
            }}
          >
            {ticketTitle}
          </div>
          <div style={{ fontSize: '0.58rem', color: coral, letterSpacing: '4px', lineHeight: 1.1 }}>
            ★★★
          </div>
          {hasBotText && (
            <div style={{ fontFamily: scriptFont, fontSize: '1.1rem', color: subInk, lineHeight: 1.1 }}>
              {botText}
            </div>
          )}
        </div>

        {/* Photo Slots with Left Mini Tickets & Right Theater Masks */}
        <div
          className="relative"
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
            const fStyle = getSlotFrameStyle(frame, radius, `1px solid ${coral}`, 2, '#f3e7e0')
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
                    backgroundColor: '#f3e7e0',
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
                    <div className="absolute inset-0 flex items-center justify-center bg-[#f3e7e0]">
                      <span style={{ fontFamily: serifFont, fontWeight: 700, fontSize: '0.75rem', color: '#c8b0a5' }}>
                        EMPTY
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )
          })}

          <div style={{ position: 'absolute', left: -12, top: '58%', zIndex: 12, pointerEvents: 'none' }}>
            <MiniCinemaTicketsSVG />
          </div>
          <div style={{ position: 'absolute', right: -11, top: '26%', zIndex: 12, pointerEvents: 'none' }}>
            <TheaterMasksSVG size={23} />
          </div>
        </div>

        {/* Tear-Off Dashed Perforation */}
        <div style={{ borderTop: `1.5px dashed ${coral}`, opacity: 0.65, marginTop: 2 }} />

        {/* Bottom Ticket Stub */}
        <div className="text-center space-y-1">
          <div
            style={{
              fontFamily: serifFont,
              fontWeight: 900,
              fontSize: '0.8rem',
              letterSpacing: '1.1px',
              textTransform: 'uppercase',
              color: titleInk,
              lineHeight: 1.05,
            }}
          >
            {ticketTitle}
          </div>
          <div style={{ fontSize: '0.5rem', color: coral, letterSpacing: '3px', lineHeight: 1 }}>
            ★★★
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1.45fr 0.77fr 0.78fr',
              border: `1px solid ${coral}`,
              borderRadius: 3,
              fontSize: '0.52rem',
              color: subInk,
              fontFamily: serifFont,
              fontWeight: 700,
              marginTop: 4,
            }}
          >
            <div style={{ borderRight: `1px solid ${coral}`, padding: '3px 4px' }}>
              <div>{hasDateText ? dateText : 'ADMIT ONE'}</div>
              <div className="inline-flex items-center justify-center gap-0.5 mt-0.5" style={{ fontSize: '0.46rem' }}>
                <Bunny size={9} animate={false} />
                <span>PICO CINEMA</span>
              </div>
            </div>
            <div style={{ borderRight: `1px solid ${coral}`, padding: '3px 4px' }}>
              <div style={{ fontSize: '0.44rem', opacity: 0.8 }}>ROW</div>
              <div>38</div>
            </div>
            <div style={{ padding: '3px 4px' }}>
              <div style={{ fontSize: '0.44rem', opacity: 0.8 }}>SEAT</div>
              <div>A45</div>
            </div>
          </div>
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

export async function renderTheaterTicketCanvas(stripProps, { scale = 6, refWidth } = {}, helpers) {
  const { loadImage, roundedRectPath, drawImageCover, applyBWFilterToCanvas } = helpers
  const {
    photos = [],
    slotCount = 4,
    layout = 'strip',
    frame = 'fr-classic',
    ticketOrientation = 'sideways',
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
  const isSidewaysSingle = displayCount === 1 && layout === 'strip' && ticketOrientation !== 'portrait'
  const effectiveBg = bgColor === '#ffffff' ? '#fff3ec' : bgColor
  const darkBg = bgColor === '#111111'
  const coral = '#c94a42'
  const titleInk = (headerBg && headerBg.toLowerCase() !== '#111111')
    ? headerBg
    : (headerColor && headerColor.toLowerCase() !== '#ffffff' ? headerColor : (darkBg ? '#f5f5f5' : '#1c1917'))
  const subInk = botColor || (darkBg ? '#dddddd' : '#3a2b28')

  const hasHeader = Boolean(topText && topText.trim())
  const hasBotText = Boolean(botText && botText.trim())
  const hasDateText = Boolean(dateText && dateText.trim())
  const ticketTitle = hasHeader ? topText.toUpperCase() : 'THEATER TICKET'

  const pad = isSidewaysSingle ? 12 : Math.max(8, Math.min(14, padding))
  const slotGap = Math.max(5, Math.min(12, spacing))
  const innerPad = 9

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

  let totalLogicalH = 0
  let photoW = 0
  let photoH = 0
  let uprightSlots = []
  let gridH = 0
  const stubBoxH = 112

  if (isSidewaysSingle) {
    photoW = baseW - pad * 2
    photoH = photoW * 0.75
    totalLogicalH = pad + photoH + 9 + stubBoxH + 10 + 32 + pad
  } else {
    const frameW = baseW - pad * 2
    const innerW = frameW - innerPad * 2
    const computed = computeCanvasLayoutSlots({
      layout,
      displayCount,
      innerTrackW: innerW,
      spacing: slotGap,
      startX: pad + innerPad,
      startY: 0,
      fm,
    })
    uprightSlots = computed.slots
    gridH = computed.gridBlockH
    const topH = 30 + (hasBotText ? 15 : 0)
    const botH = 66
    totalLogicalH = pad * 2 + 20 + topH + 8 + gridH + 10 + botH
  }

  const safeMaxScale = Math.max(4, Math.floor(3960 / Math.max(baseW, totalLogicalH)))
  const renderScale = Math.min(8, Math.max(scale, safeMaxScale))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(baseW * renderScale)
  canvas.height = Math.round(totalLogicalH * renderScale)
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'

  const bunnySvg = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 200 200"><defs><linearGradient id="pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ff4d6d"/><stop offset="100%" stop-color="#ffd166"/></linearGradient><radialGradient id="cg"><stop offset="0%" stop-color="#fff"/><stop offset="100%" stop-color="#ffd166"/></radialGradient></defs>${Array.from({ length: 10 }, (_, i) => `<ellipse cx="100" cy="45" rx="12" ry="40" fill="url(#pg)" opacity="0.85" transform="rotate(${i * 36} 100 100)"/>`).join('')}<circle cx="100" cy="100" r="18" fill="url(#cg)"/></svg>`
  const bunnyUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(bunnySvg)}`

  const [loadedImgs, bunnyImg] = await Promise.all([
    Promise.all(activePhotos.map((p) => (p?.url ? loadImage(p.url).catch(() => null) : null))),
    loadImage(bunnyUrl).catch(() => null),
  ])

  ctx.save()
  ctx.scale(renderScale, renderScale)

  const outerR = Math.max(0, radius)
  roundedRectPath(ctx, 0, 0, baseW, totalLogicalH, outerR)
  ctx.save()
  ctx.clip()

  drawStripBackground(ctx, effectiveBg, baseW, totalLogicalH, 1)

  if (isSidewaysSingle) {
    // Photo at top
    ctx.save()
    roundedRectPath(ctx, pad, pad, photoW, photoH, Math.max(3, radius))
    ctx.clip()
    ctx.fillStyle = '#f3e7e0'
    ctx.fillRect(pad, pad, photoW, photoH)
    if (loadedImgs[0]) {
      ctx.save()
      ctx.translate(pad + photoW / 2, pad + photoH / 2)
      ctx.rotate(Math.PI / 2)
      drawImageCover(ctx, loadedImgs[0], -photoH / 2, -photoW / 2, photoH, photoW)
      ctx.restore()
    }
    ctx.restore()
    ctx.strokeStyle = coral
    ctx.lineWidth = 1.5
    roundedRectPath(ctx, pad, pad, photoW, photoH, Math.max(3, radius))
    ctx.stroke()

    // Middle Sideways Stub Box
    const sy = pad + photoH + 9
    const sw = baseW - pad * 2
    ctx.strokeStyle = coral
    ctx.lineWidth = 1.5
    roundedRectPath(ctx, pad, sy, sw, stubBoxH, 6)
    ctx.stroke()

    // Left Table (rotated 90deg text)
    const tw = (sw - 18) * 0.46
    const tx = pad + 6
    const ty = sy + 6
    const th = stubBoxH - 12
    roundedRectPath(ctx, tx, ty, tw, th, 4)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(tx, ty + th * 0.56)
    ctx.lineTo(tx + tw, ty + th * 0.56)
    ctx.moveTo(tx + tw / 2, ty + th * 0.56)
    ctx.lineTo(tx + tw / 2, ty + th)
    ctx.lineWidth = 1
    ctx.stroke()

    const drawVertText = (txt, cx, cy, font, color) => {
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(Math.PI / 2)
      ctx.fillStyle = color
      ctx.font = font
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(txt, 0, 0)
      ctx.restore()
    }

    drawVertText(hasDateText ? dateText.slice(0, 12) : 'TODAY', tx + tw * 0.62, ty + th * 0.28, '700 8px "Cinzel", Georgia, serif', subInk)
    drawVertText('PICO', tx + tw * 0.3, ty + th * 0.28, '700 7px "Cinzel", Georgia, serif', subInk)
    drawVertText('ROW 38', tx + tw * 0.25, ty + th * 0.78, '700 7.5px "Cinzel", Georgia, serif', subInk)
    drawVertText('SEAT A45', tx + tw * 0.75, ty + th * 0.78, '700 7.5px "Cinzel", Georgia, serif', subInk)

    // Right Vertical Rotated Title + Stars + Calligraphic Script
    const rightCenterX = tx + tw + (sw - 12 - tw) / 2
    drawVertText(ticketTitle.slice(0, 16), rightCenterX + 13, sy + stubBoxH / 2, '900 13px "Cinzel", Georgia, serif', titleInk)
    drawVertText('★ ★ ★', rightCenterX - 2, sy + stubBoxH / 2, '700 8px sans-serif', coral)
    if (hasBotText) {
      drawVertText(botText.slice(0, 18), rightCenterX - 16, sy + stubBoxH / 2, '400 15px "Great Vibes", Georgia, cursive', subInk)
    }

    // Perforation + Barcode
    const tearY = sy + stubBoxH + 6
    ctx.save()
    ctx.strokeStyle = coral
    ctx.globalAlpha = 0.65
    ctx.lineWidth = 1.2
    ctx.setLineDash([4, 3])
    ctx.beginPath()
    ctx.moveTo(pad, tearY)
    ctx.lineTo(baseW - pad, tearY)
    ctx.stroke()
    ctx.restore()

    const totalBarW = TICKET_BARS.reduce((acc, w) => acc + w + 1, 0)
    const targetW = 144
    const bScale = targetW / totalBarW
    let bx = baseW / 2 - targetW / 2
    const by = tearY + 6
    ctx.fillStyle = darkBg ? '#f3f3f3' : '#1c1917'
    TICKET_BARS.forEach((w, idx) => {
      if (idx % 2 === 0) ctx.fillRect(bx, by, w * bScale, 30)
      bx += (w + 1) * bScale
    })
  } else {
    // Upright Double-Bordered Serif Cinema Ticket
    const frameW = baseW - pad * 2
    const frameH = totalLogicalH - pad * 2
    ctx.strokeStyle = coral
    ctx.lineWidth = 1.5
    roundedRectPath(ctx, pad, pad, frameW, frameH, 4)
    ctx.stroke()
    ctx.lineWidth = 0.85
    roundedRectPath(ctx, pad + 3.5, pad + 3.5, frameW - 7, frameH - 7, 3)
    ctx.stroke()

    let cy = pad + 11
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    ctx.fillStyle = titleInk
    ctx.font = '900 14.5px "Cinzel", Georgia, serif'
    ctx.fillText(ticketTitle.slice(0, 18), baseW / 2, cy)
    cy += 18
    ctx.fillStyle = coral
    ctx.font = '700 8px sans-serif'
    ctx.fillText('★ ★ ★', baseW / 2, cy)
    cy += 11
    if (hasBotText) {
      ctx.fillStyle = subInk
      ctx.font = '400 15.5px "Great Vibes", Georgia, cursive'
      ctx.fillText(botText.slice(0, 26), baseW / 2, cy)
      cy += 16
    }

    for (let i = 0; i < displayCount; i++) {
      const slot = uprightSlots[i]
      const sx = slot.fx + (isCustomFrame ? fm.borderW + fm.padSide : 0)
      const sy = cy + slot.fy + (isCustomFrame ? fm.borderW + fm.padTop : 0)
      const slotW = slot.photoW
      const slotH = slot.photoH

      if (isCustomFrame) {
        drawFrameBackdropCanvas(ctx, { frame, fx: slot.fx, fy: cy + slot.fy, fw: slot.fw, fh: slot.fh, frameRadii, scale: 1 })
      }

      ctx.save()
      roundedRectPath(ctx, sx, sy, slotW, slotH, innerRadii)
      ctx.clip()
      ctx.fillStyle = '#f3e7e0'
      ctx.fillRect(sx, sy, slotW, slotH)
      if (loadedImgs[i]) {
        drawImageCover(ctx, loadedImgs[i], sx, sy, slotW, slotH)
      }
      ctx.restore()

      if (isCustomFrame) {
        drawFrameStrokeCanvas(ctx, { frame, fm, fx: slot.fx, fy: cy + slot.fy, fw: slot.fw, fh: slot.fh, frameRadii })
      } else {
        ctx.strokeStyle = coral
        ctx.lineWidth = 1
        roundedRectPath(ctx, sx, sy, slotW, slotH, Math.max(2, radius))
        ctx.stroke()
      }
    }

    let by = cy + gridH + 8

    ctx.save()
    ctx.strokeStyle = coral
    ctx.globalAlpha = 0.65
    ctx.lineWidth = 1.2
    ctx.setLineDash([4, 3])
    ctx.beginPath()
    ctx.moveTo(pad + innerPad, by)
    ctx.lineTo(baseW - pad - innerPad, by)
    ctx.stroke()
    ctx.restore()

    by += 6
    ctx.fillStyle = titleInk
    ctx.font = '900 12px Georgia, "Times New Roman", serif'
    ctx.fillText(ticketTitle.slice(0, 18), baseW / 2, by)
    ctx.fillStyle = coral
    ctx.font = '700 7.5px sans-serif'
    ctx.fillText('★ ★ ★', baseW / 2, by + 14)

    const stX = pad + innerPad
    const stY = by + 25
    const stW = frameW - innerPad * 2
    const stH = 26
    ctx.strokeStyle = coral
    ctx.lineWidth = 1
    roundedRectPath(ctx, stX, stY, stW, stH, 3)
    ctx.stroke()
    const col1 = stW * 0.48
    const col2 = stW * 0.74
    ctx.beginPath()
    ctx.moveTo(stX + col1, stY)
    ctx.lineTo(stX + col1, stY + stH)
    ctx.moveTo(stX + col2, stY)
    ctx.lineTo(stX + col2, stY + stH)
    ctx.stroke()

    ctx.fillStyle = subInk
    ctx.textBaseline = 'middle'
    ctx.font = '700 7.5px Georgia, serif'
    ctx.fillText(hasDateText ? dateText.slice(0, 14) : 'ADMIT ONE', stX + col1 / 2, stY + 8)
    ctx.font = '700 6.5px Georgia, serif'
    ctx.fillText('PICO CINEMA', stX + col1 / 2 + (bunnyImg ? 4 : 0), stY + 19)
    if (bunnyImg) ctx.drawImage(bunnyImg, stX + col1 / 2 - 26, stY + 14.5, 8, 8)

    ctx.font = '600 6px Georgia, serif'
    ctx.fillText('ROW', stX + (col1 + col2) / 2, stY + 7)
    ctx.fillText('SEAT', stX + (col2 + stW) / 2, stY + 7)
    ctx.font = '800 8.5px Georgia, serif'
    ctx.fillText('38', stX + (col1 + col2) / 2, stY + 18)
    ctx.fillText('A45', stX + (col2 + stW) / 2, stY + 18)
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
  ctx.strokeStyle = darkBg ? '#333333' : '#ebd9cf'
  ctx.lineWidth = 1.5
  roundedRectPath(ctx, 0.75, 0.75, baseW - 1.5, totalLogicalH - 1.5, outerR)
  ctx.stroke()

  ctx.restore()
  if (bw) {
    applyBWFilterToCanvas(canvas)
  }
  return canvas
}

export function TheaterTicketThumb() {
  return (
    <div className="w-10 h-full bg-[#fff3ec] border border-[#c94a42] shadow-sm p-1 flex flex-col justify-between items-center">
      <div className="text-[5px] font-serif font-black tracking-tight text-[#1c1917] leading-none">TICKET</div>
      <div className="w-full flex-1 border border-[#c94a42] p-0.5 flex flex-col gap-0.5 my-0.5">
        <div className="flex-1 bg-[#fdece4]" />
        <div className="flex-1 bg-[#fdece4]" />
      </div>
      <div className="w-full border-t border-dashed border-[#c94a42]" />
      <div className="text-[4.5px] font-bold text-[#c94a42] leading-none">★★★</div>
    </div>
  )
}

export const theaterTicketTemplate = {
  id: 'theater-ticket',
  name: 'TICKET',
  Component: TheaterTicketStrip,
  renderCanvas: renderTheaterTicketCanvas,
  Thumb: TheaterTicketThumb,
}
