import { useState, useRef, useCallback, useEffect } from 'react'
import { useCamera } from '../hooks/useCamera.js'
import { usePhotos } from '../hooks/usePhotos.js'
import { FILTERS, DELAYS, SPEECH_MSGS } from '../utils/constants.js'
import { PillBtn, SectionHead, ComicCard, SliderRow } from './UI.jsx'
import Bunny from './Bunny.jsx'

/* ── Countdown speech bubble ── */
function CountdownOverlay({ count, msg }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center z-30 pointer-events-none">
      {msg && (
        <div className="bubble mb-4 sm:mb-6 animate-pop">{msg}</div>
      )}
      <div
        key={count}
        className="font-bangers text-white animate-count-pop booth-countdown-num"
      >
        {count}
      </div>
    </div>
  )
}

/* ── Cool Double-Bordered Shoot button ── */
function ShootBtn({ label, onClick, disabled, secondary }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => { if (!disabled) onClick() }}
      className={`pico-btn pico-btn-lg flex-1 !py-3 !px-3 !text-xs sm:!text-sm ${secondary ? 'pico-btn-secondary' : ''}`}
    >
      <span>{label}</span>
    </button>
  )
}

/* ── Upload zone ── */
function UploadZone({ onUpload, disabled }) {
  const fileRef = useRef(null)
  const [drag, setDrag] = useState(false)
  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
      aria-label="Upload your own photos — drag or click"
      className={`upload-zone w-full text-center py-3 px-4 ${drag ? 'drag-over' : ''} ${disabled ? 'opacity-40 pointer-events-none' : ''}`}
      onClick={() => !disabled && fileRef.current?.click()}
      onKeyDown={(e) => {
        if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault()
          fileRef.current?.click()
        }
      }}
      onDragOver={(e) => {
        if (e.cancelable) e.preventDefault()
        setDrag(true)
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={e => { e.preventDefault(); setDrag(false); if (!disabled) onUpload(e.dataTransfer.files) }}
    >
      <input
        ref={fileRef} type="file" accept="image/*" multiple
        style={{ display: 'none' }}
        onChange={e => onUpload(e.target.files)}
      />
      <div className="font-caveat text-sm text-ink3 pointer-events-none">
        {drag ? '✦ Drop here! ♡' : '⬆ Upload your own photos — drag or click'}
      </div>
    </div>
  )
}

export default function BoothPage({ navigate, bw }) {
  const {
    videoRef,
    ready,
    error,
    switching,
    facingMode,
    canSwitchCamera,
    switchCamera,
  } = useCamera()
  const canvasRef = useRef(null)
  const [photos, setPhotos] = usePhotos()

  const [filter, setFilter]       = useState(FILTERS[0])
  const [delay, setDelay]         = useState(0)
  const [shooting, setShooting]   = useState(false)
  const [countdown, setCountdown] = useState(null)
  const [speech, setSpeech]       = useState('')
  const [flash, setFlash]         = useState(false)
  const [seqDots, setSeqDots]     = useState(-1)
  const [brightness, setBrightness] = useState(100)
  const [contrast, setContrast]   = useState(100)
  const [liked, setLiked]         = useState(false)

  const globalFilter = bw ? 'grayscale(1) contrast(1.15)' : 'none'
  const filterParts = []
  if (filter?.css && filter.css !== 'none') filterParts.push(filter.css)
  if (brightness !== 100) filterParts.push(`brightness(${brightness}%)`)
  if (contrast !== 100) filterParts.push(`contrast(${contrast}%)`)
  if (bw) filterParts.push('grayscale(1)')
  const videoFilter = filterParts.length > 0 ? filterParts.join(' ') : 'none'

  const doCountdown = useCallback((secs) => new Promise(res => {
    if (secs === 0) { res(); return }
    let n = secs
    setSpeech(SPEECH_MSGS[Math.floor(Math.random() * SPEECH_MSGS.length)])
    setCountdown(n)
    const iv = setInterval(() => {
      n--
      if (n <= 0) { clearInterval(iv); setCountdown(null); setSpeech(''); res() }
      else setCountdown(n)
    }, 1000)
  }), [])

  const captureFrame = useCallback(() => {
    const v = videoRef.current
    if (!v) return null
    const c = canvasRef.current
    const vw = v.videoWidth || 1280
    const vh = v.videoHeight || 960

    // Exactly 4:3 aspect ratio crop to perfectly match the photobooth slot without stretching
    const targetAspect = 4 / 3
    const videoAspect = vw / vh

    let sx = 0
    let sy = 0
    let sWidth = vw
    let sHeight = vh

    if (videoAspect > targetAspect) {
      // Wider than 4:3 (e.g. 16:9) -> crop sides symmetrically, keep full height
      sWidth = vh * targetAspect
      sx = (vw - sWidth) / 2
    } else {
      // Taller than 4:3 (e.g. 9:16 mobile portrait) -> crop top/bottom symmetrically
      sHeight = vw / targetAspect
      sy = (vh - sHeight) / 2
    }

    // Preserve full native crop resolution (clamped 1440x1080 .. 2400x1800) in lossless PNG
    const rawW = Math.round(sWidth)
    const outW = Math.min(2400, Math.max(1440, rawW))
    const outH = Math.round(outW * 0.75)

    c.width  = outW
    c.height = outH
    const ctx = c.getContext('2d')
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    if ('filter' in ctx) {
      ctx.filter = videoFilter
    }

    // Draw the centered 4:3 crop from camera video
    ctx.drawImage(v, sx, sy, sWidth, sHeight, 0, 0, outW, outH)
    return c.toDataURL('image/png')
  }, [videoRef, videoFilter])

  const triggerFlash = () => {
    setFlash(true)
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try { navigator.vibrate(15) } catch (_) {}
    }
    setTimeout(() => setFlash(false), 200)
  }

  const snapOne = useCallback(async () => {
    if (shooting || !ready || photos.length >= 4) return
    setShooting(true)
    if (delay > 0) {
      await doCountdown(delay)
    }
    triggerFlash()
    const url = captureFrame()
    if (url) setPhotos(p => (p.length < 4 ? [...p, { url, filter: filter.id, label: filter.label }] : p))
    setShooting(false)
  }, [shooting, ready, photos.length, delay, doCountdown, captureFrame, filter, setPhotos])

  const snapAll = useCallback(async () => {
    if (shooting || !ready || photos.length >= 4) return
    setShooting(true)
    const needed = 4 - photos.length
    const startIndex = photos.length

    for (let i = 0; i < needed; i++) {
      setSeqDots(startIndex + i)
      if (delay > 0) {
        await doCountdown(delay)
      }
      triggerFlash()
      const url = captureFrame()
      if (url) {
        setPhotos(p => (p.length < 4 ? [...p, { url, filter: filter.id, label: filter.label }] : p))
      }
      if (i < needed - 1) {
        // Quick 250ms spacing for instant mode; 400ms for timed mode
        await new Promise(r => setTimeout(r, delay === 0 ? 250 : 400))
      }
    }
    setSeqDots(-1)
    setShooting(false)
  }, [shooting, ready, photos.length, delay, doCountdown, captureFrame, filter, setPhotos])

  const handleUpload = (files) => {
    if (!files?.length) return
    Array.from(files).slice(0, 4 - photos.length).forEach(file => {
      const reader = new FileReader()
      reader.onload = e => {
        const img = new Image()
        img.onload = () => {
          // Center-crop any uploaded image to exactly 4:3 up to 2400x1800 in lossless PNG
          const targetAspect = 4 / 3
          const imgAspect = img.width / img.height
          let sx = 0, sy = 0, sw = img.width, sh = img.height
          if (imgAspect > targetAspect) {
            sw = img.height * targetAspect
            sx = (img.width - sw) / 2
          } else {
            sh = img.width / targetAspect
            sy = (img.height - sh) / 2
          }
          const outW = Math.min(2400, Math.max(1440, Math.round(sw)))
          const outH = Math.round(outW * 0.75)
          const c = document.createElement('canvas')
          c.width = outW
          c.height = outH
          const ctx = c.getContext('2d')
          ctx.imageSmoothingEnabled = true
          ctx.imageSmoothingQuality = 'high'
          ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH)
          const croppedUrl = c.toDataURL('image/png')
          setPhotos(p => p.length < 4 ? [...p, { url: croppedUrl, filter: 'pf-none', label: 'Uploaded' }] : p)
        }
        img.src = e.target.result
      }
      reader.readAsDataURL(file)
    })
  }

  return (
    <main className="max-w-[1100px] mx-auto px-3 sm:px-4 py-4 sm:py-6" style={{ filter: globalFilter }}>
      <div className="booth-layout">

        {/* ── Camera column ── */}
        <div className="booth-camera-col">

          {/* Proper Instagram / Polaroid Live Camera Photo Frame */}
          <div
            className="w-full bg-white border-[3.5px] border-ink transition-all duration-200"
            style={{
              maxWidth: 540,
              borderRadius: 24,
              boxShadow: '7px 7px 0 #111',
              padding: '14px 14px 12px 14px',
              boxSizing: 'border-box',
            }}
          >
            {/* Live Camera Viewport (True 4:3 Photobooth Ratio — What You See Is What You Get) */}
            <div
              className="relative w-full overflow-hidden bg-[#111] border-[2.5px] border-ink"
              style={{
                borderRadius: 16,
                aspectRatio: '4/3',
              }}
            >
              {!error && (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: 'block',
                    filter: videoFilter,
                  }}
                />
              )}

              {/* Scanline */}
              {ready && !error && <div className="scan-line" />}

              {/* Top Live Badge */}
              {ready && !error && (
                <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5 bg-black/60 backdrop-blur-sm border border-white/30 px-2.5 py-1 rounded-full pointer-events-none select-none">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  <span className="font-bangers text-[0.75rem] tracking-[2px] text-white">
                    LIVE {canSwitchCamera ? `· ${facingMode === 'environment' ? 'BACK' : 'FRONT'}` : 'VIEW'}
                  </span>
                </div>
              )}

              {/* Photo count pill in top-right */}
              {ready && !error && (
                <div className="absolute top-3 right-3 z-20 font-caveat font-bold text-xs bg-white/95 text-ink border border-ink px-2.5 py-0.5 rounded-full pointer-events-none select-none shadow-sm">
                  {photos.length}/4 taken
                </div>
              )}

              {/* Flip Front / Back Camera Button (shown automatically on multi-camera devices) */}
              {ready && !error && canSwitchCamera && !shooting && (
                <button
                  type="button"
                  onClick={switchCamera}
                  disabled={switching}
                  aria-label={facingMode === 'user' ? 'Switch to back camera' : 'Switch to front camera'}
                  title={facingMode === 'user' ? 'Switch to Back Camera' : 'Switch to Front Camera'}
                  className="absolute bottom-3 right-3 z-20 inline-flex items-center gap-1.5 bg-black/75 hover:bg-black text-white border border-white/50 px-3 py-1.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider cursor-pointer backdrop-blur-sm transition-transform active:scale-95 disabled:opacity-50"
                  style={{ fontFamily: "'Outfit', 'Plus Jakarta Sans', system-ui, sans-serif" }}
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="14"
                    height="14"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={switching ? 'animate-spin' : ''}
                  >
                    <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                    <path d="M3 3v5h5" />
                    <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
                    <path d="M16 16h5v5" />
                  </svg>
                  <span>{switching ? 'Switching...' : facingMode === 'user' ? 'Back Cam' : 'Front Cam'}</span>
                </button>
              )}

              {/* Camera error */}
              {error && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[#111]">
                  <div className="animate-float"><Bunny size={80} /></div>
                  <div className="font-caveat text-center text-[#aaa] px-6 text-lg">
                    Camera access needed!<br />
                    <span className="text-sm text-[#777]">Allow it in browser settings ♡</span>
                  </div>
                </div>
              )}

              {/* Speech bubble */}
              {speech && countdown !== null && (
                <div className="absolute top-10 left-1/2 -translate-x-1/2 z-30">
                  <div className="bubble animate-pop">{speech}</div>
                </div>
              )}

              {/* Countdown number */}
              {countdown !== null && (
                <CountdownOverlay count={countdown} msg={null} />
              )}

              {/* Flash */}
              {flash && (
                <div className="absolute inset-0 bg-white z-40" style={{ animation: 'flashIn 0.2s ease forwards' }} />
              )}

              {/* Sequence progress dots during shooting */}
              {seqDots >= 0 && (
                <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-2 z-20">
                  {[0, 1, 2, 3].map(i => (
                    <div
                      key={i}
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        border: '2px solid white',
                        background: i <= seqDots ? 'white' : 'transparent',
                        transition: 'background 0.25s',
                      }}
                    />
                  ))}
                </div>
              )}

              <canvas ref={canvasRef} style={{ display: 'none' }} />
            </div>

            {/* Frame Bottom Social Bar (Matches reference image) */}
            <div className="pt-3 pb-1 px-1 flex items-center justify-between select-none">
              {/* Left: Like / Comment / Send icons */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setLiked(v => !v)}
                  className="cursor-pointer transition-transform duration-150 hover:scale-125 active:scale-95 bg-transparent border-none p-1 flex items-center"
                  title="Like"
                  aria-label="Like camera view"
                  aria-pressed={liked}
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="23"
                    height="23"
                    fill={liked ? '#ff2d55' : 'none'}
                    stroke={liked ? '#ff2d55' : '#111'}
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={() => setSpeech('Say cheese! ✨')}
                  className="cursor-pointer transition-transform duration-150 hover:scale-125 active:scale-95 bg-transparent border-none p-1 flex items-center text-ink"
                  title="Comment / Cheerful phrase"
                  aria-label="Show cheerful phrase"
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="22"
                    height="22"
                    fill="none"
                    stroke="#111"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={() => photos.length > 0 && navigate('studio')}
                  className="cursor-pointer transition-transform duration-150 hover:scale-125 active:scale-95 bg-transparent border-none p-1 flex items-center text-ink"
                  title="Send to Studio"
                  aria-label="Send photos to Studio"
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="21"
                    height="21"
                    fill="none"
                    stroke="#111"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="22" y1="2" x2="11" y2="13"/>
                    <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                  </svg>
                </button>
              </div>

              {/* Center: 4-shot Carousel Dots */}
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-paper2/70 border border-ink/20">
                {[0, 1, 2, 3].map(i => {
                  const isFilled = i < photos.length || (seqDots >= 0 && i <= seqDots)
                  const isCurrent = i === photos.length
                  return (
                    <div
                      key={i}
                      style={{
                        width: isFilled ? 8 : 6,
                        height: isFilled ? 8 : 6,
                        borderRadius: '50%',
                        background: isFilled ? '#111' : 'transparent',
                        border: isFilled ? 'none' : '1.8px solid #666',
                        transform: isCurrent && shooting ? 'scale(1.3)' : 'none',
                        transition: 'all 0.2s ease',
                      }}
                    />
                  )
                })}
              </div>

              {/* Right: Bookmark / Save icon */}
              <div className="flex items-center">
                <svg
                  viewBox="0 0 24 24"
                  width="21"
                  height="21"
                  fill={photos.length === 4 ? '#111' : 'none'}
                  stroke="#111"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
                </svg>
              </div>
            </div>
          </div>

          {/* Shoot buttons */}
          <div className="booth-shoot-row flex gap-3 w-full" style={{ maxWidth: 540 }}>
            <ShootBtn
              label="📸 SNAP ONE"
              disabled={shooting || switching || !ready || photos.length >= 4}
              onClick={snapOne}
              secondary={false}
            />
            <ShootBtn
              label={photos.length === 0 ? "🎞 SNAP ALL 4" : `🎞 SNAP REMAINING (${4 - photos.length})`}
              disabled={shooting || switching || !ready || photos.length >= 4}
              onClick={snapAll}
              secondary={true}
            />
          </div>

          {/* Upload */}
          <div className="w-full" style={{ maxWidth: 540 }}>
            <UploadZone onUpload={handleUpload} disabled={photos.length >= 4} />
          </div>

          {/* Instant Studio CTA right under camera on mobile & desktop once photos exist */}
          {photos.length > 0 && (
            <div className="w-full" style={{ maxWidth: 540 }}>
              <button
                type="button"
                onClick={() => navigate('studio')}
                className="pico-btn pico-btn-sm is-active w-full"
              >
                <span>🎞 OPEN STUDIO ({photos.length}/4 READY) →</span>
              </button>
            </div>
          )}

          {/* Tip */}
          <div className="font-caveat text-xs text-ink3 text-center" style={{ maxWidth: 540 }}>
            {delay === 0
              ? '✦ Instant mode active — shots snap immediately without countdown ♡'
              : `✦ Countdown timer set to ${delay}s before each shot ♡`}
          </div>
        </div>

        {/* ── Controls column ── */}
        <div className="booth-controls-col">

          {/* Filters */}
          <ComicCard style={{ padding: '0.9rem', borderRadius: 4 }}>
            <SectionHead>🎨 CAMERA FILTER</SectionHead>
            <div className="booth-filter-grid">
              {FILTERS.map(f => (
                <PillBtn key={f.id} active={filter.id === f.id} onClick={() => setFilter(f)} className="w-full">
                  {f.label}
                </PillBtn>
              ))}
            </div>
          </ComicCard>

          {/* Adjustments */}
          <ComicCard style={{ padding: '0.9rem', borderRadius: 4 }}>
            <SectionHead>✦ ADJUSTMENTS</SectionHead>
            <SliderRow label="Brightness" value={brightness} min={50} max={160} onChange={setBrightness} emoji="☀️" />
            <SliderRow label="Contrast"   value={contrast}   min={50} max={200} onChange={setContrast}   emoji="◑" />
          </ComicCard>

          {/* Timer */}
          <ComicCard style={{ padding: '0.9rem', borderRadius: 4 }}>
            <SectionHead>⏱ COUNTDOWN TIMER</SectionHead>
            <div className="flex gap-2 flex-wrap">
              {DELAYS.map(d => (
                <PillBtn key={d} active={delay === d} onClick={() => setDelay(d)}>
                  {d === 0 ? 'Instant' : `${d}s`}
                </PillBtn>
              ))}
            </div>
          </ComicCard>

          {/* Captured thumbnails */}
          <ComicCard style={{ padding: '0.9rem', borderRadius: 4 }}>
            <SectionHead>🖼 CAPTURED ({photos.length}/4)</SectionHead>
            {photos.length === 0 ? (
              <div className="font-caveat text-ink3 text-center py-4 text-sm">
                No photos yet~<br />snap or upload ♡
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {photos.map((p, i) => (
                  <div key={i} className="relative animate-pop">
                    <img
                      src={p.url} alt={`Photo ${i + 1}`}
                      className="w-full border-[2.5px] border-ink block"
                      style={{ aspectRatio: '4/3', objectFit: 'cover' }}
                    />
                    <span className="font-bangers absolute top-1 left-2 text-[0.65rem] text-black/30">{i + 1}</span>
                    <button
                      type="button"
                      aria-label={`Remove photo ${i + 1}`}
                      onClick={() => setPhotos(prev => prev.filter((_, idx) => idx !== i))}
                      className="absolute top-1 right-1 w-6 h-6 sm:w-5 sm:h-5 bg-black text-white border border-black cursor-pointer text-[0.65rem] font-bold flex items-center justify-center hover:bg-red-600 transition-colors"
                      style={{ borderRadius: '0px', boxShadow: '1.5px 1.5px 0 #000' }}
                    >✕</button>
                    <div className="font-caveat text-[0.68rem] text-center text-ink3 bg-paper2 py-px">{p.label}</div>
                  </div>
                ))}
              </div>
            )}
            {photos.length > 0 && (
              <button
                type="button"
                onClick={() => setPhotos([])}
                className="pico-btn pico-btn-sm w-full mt-3"
              >
                ✕ Clear all photos
              </button>
            )}
          </ComicCard>

          {/* Go to studio */}
          {photos.length > 0 && (
            <button
              type="button"
              onClick={() => navigate('studio')}
              className="pico-btn pico-btn-lg w-full"
            >
              <span>🎞 GO TO STUDIO</span>
            </button>
          )}
        </div>
      </div>

      <style>{`
        @keyframes countPop { 0%{ transform: scale(0.2); opacity: 0; } 50%{ transform: scale(1.35); opacity: 1; } 75%{ transform: scale(0.9); } 100%{ transform: scale(1); } }
        @keyframes flashIn  { 0%{ opacity: 1; } 100%{ opacity: 0; } }
      `}</style>
    </main>
  )
}
