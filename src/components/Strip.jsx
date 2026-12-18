import Bunny from './Bunny.jsx'
import { getTemplateById } from '../templates/index.jsx'
import { getStripGridConfig, getSlotGridPlacement } from '../utils/layoutPresets.js'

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

export default function Strip(props) {
  const {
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
  } = props

  const activeTpl = getTemplateById(template)
  if (activeTpl?.Component) {
    const TemplateComponent = activeTpl.Component
    return <TemplateComponent {...props} />
  }

  const displayCount = Math.min(slotCount, 4)
  const activePhotos = photos.slice(0, displayCount)
  const bg           = stripBgStyle(bgColor)
  const darkBg       = bgColor === '#111111'
  const filter       = bw ? 'grayscale(1) contrast(1.1)' : 'none'
  const { isGrid, templateCols } = getStripGridConfig(layout)
  const hasHeader    = Boolean(topText && topText.trim())
  const hasBotText   = Boolean(botText && botText.trim())
  const hasDateText  = Boolean(dateText && dateText.trim())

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
          gridTemplateColumns: templateCols,
          flexDirection: isGrid ? undefined : 'column',
          gap: spacing,
          width: '100%',
        }}
      >
        {Array.from({ length: displayCount }).map((_, i) => {
          const photo = activePhotos[i]
          const placement = getSlotGridPlacement(layout, i)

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