import Bunny from './Bunny.jsx'

export function stripBgStyle(bgColor) {
  if (bgColor === 'stripe') return {
    backgroundImage: 'repeating-linear-gradient(45deg,#fff,#fff 5px,#f0ece0 5px,#f0ece0 10px)',
  }
  if (bgColor === 'dots') return {
    backgroundImage: 'radial-gradient(circle,#bbb 0.85px,transparent 0.85px)',
    backgroundSize: '8px 8px',
    backgroundColor: '#f5f5f5',
  }
  if (bgColor === 'hatch') return {
    backgroundImage: 'repeating-linear-gradient(0deg,transparent,transparent 7px,#ddd 7px,#ddd 8px),repeating-linear-gradient(90deg,transparent,transparent 7px,#ddd 7px,#ddd 8px)',
    backgroundColor: '#fafafa',
  }
  return { background: bgColor }
}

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

export default function Strip({
  stripRef,
  photos,
  slotCount,
  layout = 'strip',
  template = 'none',
  topText,
  botText,
  dateText,
  bgColor,
  frame,
  headerBg,
  headerColor,
  botColor,
  spacing,
  padding,
  radius,
  stickers,
  activeSticker,
  onStickerMouseDown,
  onStickerTouchStart,
  onStickerDoubleClick,
  bw,
}) {
  const displayCount = Math.min(slotCount, 4)
  const activePhotos = photos.slice(0, displayCount)
  const bg           = stripBgStyle(bgColor)
  const darkBg       = bgColor === '#111111'
  const filter       = bw ? 'grayscale(1) contrast(1.1)' : 'none'
  const isGrid       = layout === 'grid'
  const hasHeader    = Boolean(topText && topText.trim())
  const hasBotText   = Boolean(botText && botText.trim())
  const hasDateText  = Boolean(dateText && dateText.trim())

  if (template === 'queen-hearts') {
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
            gridTemplateColumns: isGrid ? 'repeat(2, 1fr)' : undefined,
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
            return (
              <div
                key={i}
                className="relative"
                style={{
                  width: '100%',
                  aspectRatio: '4 / 3',
                  borderRadius: 7,
                  border: '1.25px solid #e11d48',
                  overflow: 'hidden',
                  backgroundColor: '#f7f5f2',
                  boxSizing: 'border-box',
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
            )
          })}

          {/* 3 Pixel Hearts Divider */}
          {displayCount === 1 ? (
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

  return (
    <div
      ref={stripRef}
      className="shadow-comic-lg"
      style={{
        width: '100%',
        boxSizing: 'border-box',
        ...bg,
        border: '3px solid #111',
        padding: padding,
        display: 'flex',
        flexDirection: 'column',
        gap: spacing,
        position: 'relative',
        borderRadius: radius,
        userSelect: 'none',
        filter,
        overflow: 'hidden',
      }}
    >
      {/* Header — auto-hidden when empty */}
      {hasHeader && (
        <div
          className="font-bangers text-center tracking-[5px] text-[0.92rem] border-b-[2.5px] border-ink flex-shrink-0"
          style={{
            background: headerBg,
            color: headerColor,
            padding: '6px 4px',
            margin: `-${padding}px -${padding}px 0`,
            borderRadius: `${Math.max(0, radius - 3)}px ${Math.max(0, radius - 3)}px 0 0`,
          }}
        >
          {topText}
        </div>
      )}

      {/* Photo slots container */}
      <div
        style={{
          display: isGrid ? 'grid' : 'flex',
          gridTemplateColumns: isGrid ? 'repeat(2, 1fr)' : undefined,
          flexDirection: isGrid ? undefined : 'column',
          gap: spacing,
          width: '100%',
        }}
      >
        {Array.from({ length: displayCount }).map((_, i) => {
          const photo = activePhotos[i]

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
                ...(customOuterR !== undefined ? { borderRadius: customOuterR } : {}),
                boxSizing: 'border-box',
              }}
            >
              {/* True locked 4:3 container so photos never stretch on any device or zoom level */}
              <div
                className="w-full relative overflow-hidden"
                style={{
                  aspectRatio: '4 / 3',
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
                    <span className="font-bangers text-[0.8rem]" style={{ color: '#ccc' }}>
                      EMPTY
                    </span>
                    <span
                      className="font-bangers absolute top-1 left-2 text-[0.65rem] select-none pointer-events-none"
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

      {/* Footer — each line auto-hides when empty */}
      <div className="flex flex-col items-center gap-1" style={{ marginTop: spacing / 2 }}>
        {hasBotText && (
          <div
            className="font-caveat text-center font-semibold"
            style={{ fontSize: '0.82rem', color: botColor || (darkBg ? '#bbb' : '#555') }}
          >
            {botText}
          </div>
        )}
        {hasDateText && (
          <div
            className="font-caveat text-center"
            style={{
              fontSize: '0.7rem',
              color: botColor || (darkBg ? '#888' : '#999'),
              opacity: botColor ? 0.82 : 1,
            }}
          >
            {dateText}
          </div>
        )}
        <div style={{ marginTop: 3, opacity: 0.22 }}>
          <Bunny size={22} />
        </div>
      </div>

      {/* Sticker layer
          — touchAction is NOT set here so normal scroll still works.
          — Each sticker only blocks its own touch via onTouchStart in StudioPage,
            which sets dragInfo.current, which then lets onMove call preventDefault. */}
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
            /* Do NOT set touchAction:"none" here — that blocks page scroll
               even when the user isn't dragging this sticker.
               Scroll blocking is handled precisely in StudioPage's onMove. */
          }}
        >
          {s.emoji}
        </div>
      ))}
    </div>
  )
}