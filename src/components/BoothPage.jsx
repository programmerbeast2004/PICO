import { useState, useRef, useCallback, useEffect } from 'react'
import { useCamera } from '../hooks/useCamera.js'
import { usePhotos } from '../hooks/usePhotos.js'
import { FILTERS, DELAYS, SPEECH_MSGS } from '../utils/constants.js'
import { PillBtn, ComicCard, SliderRow } from './UI.jsx'
import Bunny from './Bunny.jsx'

const SATURATION_PRESETS = [
  { id: 'soft',   label: 'Soft',   val: 75 },
  { id: 'normal', label: 'Std',    val: 100 },
  { id: 'vivid',  label: 'Vivid',  val: 132 },
  { id: 'pop',    label: 'Pop',    val: 160 },
]

const SHARPNESS_PRESETS = [
  { id: 'off',   label: 'Off',   amount: 0,    svgId: null },
  { id: 'crisp', label: 'Crisp', amount: 0.35, svgId: 'pico-sharpen-crisp' },
  { id: 'hd',    label: 'HD',    amount: 0.72, svgId: 'pico-sharpen-hd' },
]

/* Fast 3x3 unsharp-mask sharpen pass applied to captured high-res PNG canvas */
function applyCanvasSharpen(ctx, w, h, amount) {
  if (!amount || amount <= 0) return
  const imgData = ctx.getImageData(0, 0, w, h)
  const src = imgData.data
  const out = new Uint8ClampedArray(src)
  const kCenter = 1 + 4 * amount
  const kSide = -amount

  for (let y = 1; y < h - 1; y++) {
    const row = y * w
    for (let x = 1; x < w - 1; x++) {
      const i = (row + x) * 4
      const up = ((row - w) + x) * 4
      const dn = ((row + w) + x) * 4
      const lt = i - 4
      const rt = i + 4

      out[i]     = src[i] * kCenter     + (src[up] + src[dn] + src[lt] + src[rt]) * kSide
      out[i + 1] = src[i + 1] * kCenter + (src[up + 1] + src[dn + 1] + src[lt + 1] + src[rt + 1]) * kSide
      out[i + 2] = src[i + 2] * kCenter + (src[up + 2] + src[dn + 2] + src[lt + 2] + src[rt + 2]) * kSide
    }
  }
  imgData.data.set(out)
  ctx.putImageData(imgData, 0, 0)
}

/* Reusable lightweight photographic grain tile for 90s film & Polaroid captures */
function drawFilmGrain(ctx, w, h, alpha = 0.08) {
  const tile = document.createElement('canvas')
  tile.width = 140
  tile.height = 140
  const tctx = tile.getContext('2d')
  const img = tctx.createImageData(140, 140)
  const d = img.data
  for (let i = 0; i < d.length; i += 4) {
    const v = Math.floor(96 + Math.random() * 128)
    d[i] = v
    d[i + 1] = v
    d[i + 2] = v
    d[i + 3] = 255
  }
  tctx.putImageData(img, 0, 0)
  const pat = ctx.createPattern(tile, 'repeat')
  if (!pat) return
  ctx.save()
  ctx.globalCompositeOperation = 'overlay'
  ctx.globalAlpha = alpha
  ctx.fillStyle = pat
  ctx.fillRect(0, 0, w, h)
  ctx.restore()
}

/* Bake authentic analog optical layers (90s curtain vignette, slow-shutter haze, Polaroid curve) */
function applyAnalogOverlay(ctx, v, sx, sy, sw, sh, outW, outH, filterId, isMirrored = false, dx = 0, dy = 0, dw = outW, dh = outH) {
  if (filterId === 'pf-haze') {
    // 90s Wong Kar-wai slow-shutter double-exposure smear + warm amber sunset glow
    ctx.save()
    ctx.globalCompositeOperation = 'screen'
    ctx.globalAlpha = 0.42
    if ('filter' in ctx) ctx.filter = 'blur(5px) sepia(0.55) saturate(2.1) brightness(1.08)'
    if (isMirrored) {
      ctx.translate(outW, 0)
      ctx.scale(-1, 1)
    }
    ctx.drawImage(v, sx, sy, sw, sh, dx - dw * 0.022, dy + dh * 0.006, dw * 1.03, dh * 1.01)
    ctx.globalAlpha = 0.24
    ctx.drawImage(v, sx, sy, sw, sh, dx + dw * 0.014, dy - dh * 0.005, dw * 1.01, dh * 1.01)
    ctx.restore()

    // Warm sunset streak light leak on left
    const leak = ctx.createLinearGradient(0, 0, outW * 0.65, outH * 0.4)
    leak.addColorStop(0, 'rgba(255, 118, 36, 0.26)')
    leak.addColorStop(0.55, 'rgba(255, 165, 92, 0.08)')
    leak.addColorStop(1, 'rgba(255, 165, 92, 0)')
    ctx.save()
    ctx.globalCompositeOperation = 'screen'
    ctx.fillStyle = leak
    ctx.fillRect(0, 0, outW, outH)
    ctx.restore()

    drawFilmGrain(ctx, outW, outH, 0.09)
  } else if (filterId === 'pf-90s') {
    // Soft vintage 90s photobooth vignette + silver-gelatin film grain
    const vig = ctx.createRadialGradient(
      outW * 0.5, outH * 0.48, outW * 0.3,
      outW * 0.5, outH * 0.5, outW * 0.72
    )
    vig.addColorStop(0, 'rgba(32, 24, 18, 0)')
    vig.addColorStop(0.75, 'rgba(28, 22, 16, 0.14)')
    vig.addColorStop(1, 'rgba(16, 12, 8, 0.42)')
    ctx.save()
    ctx.fillStyle = vig
    ctx.fillRect(0, 0, outW, outH)
    ctx.restore()

    drawFilmGrain(ctx, outW, outH, 0.11)
  } else if (filterId === 'pf-polaroid') {
    // Instant film lifted milky highlights + subtle cool-warm vignette
    ctx.save()
    ctx.globalCompositeOperation = 'screen'
    ctx.fillStyle = 'rgba(246, 236, 212, 0.1)'
    ctx.fillRect(0, 0, outW, outH)
    ctx.restore()

    const vig = ctx.createRadialGradient(
      outW * 0.5, outH * 0.5, outW * 0.34,
      outW * 0.5, outH * 0.5, outW * 0.72
    )
    vig.addColorStop(0, 'rgba(18, 42, 48, 0)')
    vig.addColorStop(1, 'rgba(22, 34, 38, 0.24)')
    ctx.save()
    ctx.fillStyle = vig
    ctx.fillRect(0, 0, outW, outH)
    ctx.restore()

    drawFilmGrain(ctx, outW, outH, 0.06)
  }
}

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
function ShootBtn({ icon, label, onClick, disabled, className = '' }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => { if (!disabled) onClick() }}
      className={`pico-btn pico-btn-lg flex-1 !bg-[#000000] !py-2.5 !px-3 !text-xs sm:!text-[13px] ${className}`}
    >
      {icon}
      <span>{label}</span>
    </button>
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
    wideAngle,
    toggleWideAngle,
  } = useCamera()
  const isMirrored = facingMode !== 'environment'
  const canvasRef = useRef(null)
  const ghostVideoRef = useRef(null)
  const [photos, setPhotos] = usePhotos()

  const [filter, setFilter]       = useState(FILTERS[0])
  const [delay, setDelay]         = useState(0)
  const [shooting, setShooting]   = useState(false)
  const [countdown, setCountdown] = useState(null)
  const [speech, setSpeech]       = useState('')
  const [flash, setFlash]         = useState(false)
  const [seqDots, setSeqDots]       = useState(-1)
  const [brightness, setBrightness] = useState(100)
  const [contrast, setContrast]     = useState(100)
  const [saturation, setSaturation] = useState(100)
  const [sharpness, setSharpness]   = useState(SHARPNESS_PRESETS[0])
  const [liked, setLiked]           = useState(false)

  const globalFilter = bw ? 'grayscale(1) contrast(1.15)' : 'none'
  const colorFilterParts = []
  if (filter?.css && filter.css !== 'none') colorFilterParts.push(filter.css)
  if (brightness !== 100) colorFilterParts.push(`brightness(${brightness}%)`)
  if (contrast !== 100) colorFilterParts.push(`contrast(${contrast}%)`)
  if (saturation !== 100) colorFilterParts.push(`saturate(${saturation}%)`)
  if (bw) colorFilterParts.push('grayscale(1)')
  const canvasFilter = colorFilterParts.length > 0 ? colorFilterParts.join(' ') : 'none'
  const liveParts = sharpness.svgId ? [...colorFilterParts, `url(#${sharpness.svgId})`] : colorFilterParts
  const videoFilter = liveParts.length > 0 ? liveParts.join(' ') : 'none'

  const resetAdjustments = () => {
    setBrightness(100)
    setContrast(100)
    setSaturation(100)
    setSharpness(SHARPNESS_PRESETS[0])
  }
  const hasAdjusted = brightness !== 100 || contrast !== 100 || saturation !== 100 || sharpness.amount > 0

  // Sync secondary double-exposure stream cleanly when 90s Haze is active
  useEffect(() => {
    const gv = ghostVideoRef.current
    const mv = videoRef.current
    if (!gv || !mv) return
    if (filter?.id === 'pf-haze' && mv.srcObject && !error) {
      if (gv.srcObject !== mv.srcObject) {
        gv.srcObject = mv.srcObject
      }
      gv.play?.().catch(() => {})
    }
  }, [filter?.id, ready, error, facingMode, videoRef])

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

    const targetAspect = 4 / 3
    const videoAspect = vw / vh

    let sx = 0
    let sy = 0
    let sWidth = vw
    let sHeight = vh

    if (!wideAngle) {
      // Standard 1x: centered 4:3 crop to fill photobooth slot without stretching
      if (videoAspect > targetAspect) {
        sWidth = vh * targetAspect
        sx = (vw - sWidth) / 2
      } else {
        sHeight = vw / targetAspect
        sy = (vh - sHeight) / 2
      }
    }

    // Preserve full native crop resolution (up to 3200x2400 lossless PNG)
    const rawW = Math.round(sWidth)
    const outW = Math.min(3200, Math.max(1440, rawW))
    const outH = Math.round(outW * 0.75)

    // Destination rect inside 4:3 canvas (full bleed for 1x, contain-fit for 0.5x Wide so edges never get cropped)
    let dx = 0
    let dy = 0
    let dw = outW
    let dh = outH
    if (wideAngle) {
      if (videoAspect > targetAspect) {
        dh = outW / videoAspect
        dy = (outH - dh) / 2
      } else if (videoAspect < targetAspect) {
        dw = outH * videoAspect
        dx = (outW - dw) / 2
      }
    }

    c.width  = outW
    c.height = outH
    const ctx = c.getContext('2d')
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.fillStyle = '#111111'
    ctx.fillRect(0, 0, outW, outH)
    if ('filter' in ctx) {
      ctx.filter = canvasFilter
    }

    // Mirror front/selfie camera horizontally so user's left stays on the left
    ctx.save()
    if (isMirrored) {
      ctx.translate(outW, 0)
      ctx.scale(-1, 1)
    }
    ctx.drawImage(v, sx, sy, sWidth, sHeight, dx, dy, dw, dh)
    ctx.restore()

    if (sharpness.amount > 0) {
      if ('filter' in ctx) ctx.filter = 'none'
      applyCanvasSharpen(ctx, outW, outH, sharpness.amount)
    }
    if ('filter' in ctx) ctx.filter = 'none'
    applyAnalogOverlay(ctx, v, sx, sy, sWidth, sHeight, outW, outH, filter?.id, isMirrored, dx, dy, dw, dh)
    return c.toDataURL('image/png')
  }, [videoRef, canvasFilter, sharpness.amount, filter?.id, isMirrored, wideAngle])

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

  const uploadInputRef = useRef(null)
  const [dragOverFrame, setDragOverFrame] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadNotice, setUploadNotice] = useState('')

  const showUploadNotice = (msg) => {
    setUploadNotice(msg)
    setTimeout(() => setUploadNotice(prev => (prev === msg ? '' : prev)), 3200)
  }

  const handleUpload = async (files) => {
    if (!files?.length || uploading) return
    const remaining = Math.max(0, 4 - photos.length)
    if (remaining <= 0) {
      showUploadNotice('Max 4 photos reached (4/4) — remove one to upload more ♡')
      return
    }
    const allImageFiles = Array.from(files).filter(f => !f.type || f.type.startsWith('image/'))
    if (!allImageFiles.length) return
    const imageFiles = allImageFiles.slice(0, remaining)
    const wasCapped = allImageFiles.length > remaining

    setUploading(true)
    const processed = await Promise.all(
      imageFiles.map(
        file =>
          new Promise(resolve => {
            const reader = new FileReader()
            reader.onload = e => {
              const img = new Image()
              img.onload = () => {
                // Center-crop any uploaded image to exactly 4:3 up to 3200x2400 in lossless PNG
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
                const outW = Math.min(3200, Math.max(1440, Math.round(sw)))
                const outH = Math.round(outW * 0.75)
                const c = document.createElement('canvas')
                c.width = outW
                c.height = outH
                const ctx = c.getContext('2d')
                ctx.imageSmoothingEnabled = true
                ctx.imageSmoothingQuality = 'high'
                ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH)
                resolve({ url: c.toDataURL('image/png'), filter: 'pf-none', label: 'Uploaded' })
              }
              img.onerror = () => resolve(null)
              img.src = e.target.result
            }
            reader.onerror = () => resolve(null)
            reader.readAsDataURL(file)
          })
      )
    )

    const valid = processed.filter(Boolean)
    if (valid.length > 0) {
      setPhotos(p => [...p, ...valid].slice(0, 4))
      if (wasCapped) {
        showUploadNotice(`Max 4 photos — added ${valid.length} to fill remaining ${remaining === 1 ? 'slot' : 'slots'} ♡`)
      }
    }
    setUploading(false)
  }

  return (
    <main className="max-w-[1340px] mx-auto px-3 sm:px-6 py-2 sm:py-2.5 lg:min-h-[calc(100dvh-76px)] flex flex-col justify-center" style={{ filter: globalFilter }}>
      {/* SVG Live Sharpness Convolution Filters */}
      <svg width="0" height="0" className="absolute pointer-events-none" aria-hidden="true">
        <defs>
          <filter id="pico-sharpen-crisp">
            <feConvolveMatrix
              order="3"
              preserveAlpha="true"
              kernelMatrix="0 -0.35 0 -0.35 2.4 -0.35 0 -0.35 0"
            />
          </filter>
          <filter id="pico-sharpen-hd">
            <feConvolveMatrix
              order="3"
              preserveAlpha="true"
              kernelMatrix="0 -0.72 0 -0.72 3.88 -0.72 0 -0.72 0"
            />
          </filter>
        </defs>
      </svg>

      <div className="booth-layout">

        {/* ── Camera column ── */}
        <div className="booth-camera-col mx-auto">

          {/* Concentric Comic-Polaroid Live Camera Photo Frame (Centered & Balanced) */}
          <div
            className="w-full mx-auto bg-white border-[3px] border-ink transition-all duration-200 p-2.5 sm:p-3"
            style={{
              borderRadius: 22,
              outline: '1.5px solid rgba(17,17,17,0.1)',
              outlineOffset: '-6px',
              boxShadow: '6px 6px 0 #111',
              boxSizing: 'border-box',
            }}
          >
            {/* Live Camera Viewport (True 4:3 Photobooth Ratio — Concentric Corners + Drag-Drop Upload) */}
            <div
              className="relative w-full overflow-hidden bg-[#111] border-[2.5px] border-ink"
              style={{
                borderRadius: 12,
                aspectRatio: '4/3',
              }}
              onDragOver={(e) => {
                if (photos.length < 4) {
                  e.preventDefault()
                  setDragOverFrame(true)
                }
              }}
              onDragLeave={() => setDragOverFrame(false)}
              onDrop={(e) => {
                e.preventDefault()
                setDragOverFrame(false)
                if (photos.length < 4) handleUpload(e.dataTransfer.files)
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
                    objectFit: wideAngle ? 'contain' : 'cover',
                    display: 'block',
                    filter: videoFilter,
                    transform: isMirrored ? 'scaleX(-1)' : undefined,
                  }}
                />
              )}

              {/* Live 90s Haze Slow-Shutter Double Exposure Ghost Layer */}
              {!error && filter?.id === 'pf-haze' && (
                <>
                  <video
                    ref={ghostVideoRef}
                    autoPlay
                    playsInline
                    muted
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: wideAngle ? 'contain' : 'cover',
                      transform: isMirrored
                        ? 'scaleX(-1) translate(-14px, 3px) scale(1.03)'
                        : 'translate(-14px, 3px) scale(1.03)',
                      opacity: 0.44,
                      mixBlendMode: 'screen',
                      filter: 'blur(3.5px) sepia(0.55) saturate(2.1) brightness(1.08)',
                    }}
                  />
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        'linear-gradient(105deg, rgba(255,118,36,0.26) 0%, rgba(255,165,92,0.07) 52%, transparent 82%)',
                      mixBlendMode: 'screen',
                    }}
                    aria-hidden="true"
                  />
                </>
              )}

              {/* Live 90s Booth Vintage Vignette + Border Grain Texture */}
              {!error && filter?.id === 'pf-90s' && (
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'radial-gradient(ellipse at 50% 48%, rgba(32,24,18,0) 46%, rgba(28,22,16,0.16) 78%, rgba(14,10,6,0.44) 100%)',
                    boxShadow: 'inset 0 0 18px rgba(17,12,8,0.45)',
                  }}
                  aria-hidden="true"
                />
              )}

              {/* Live Polaroid Instant-Film Lifted Matte Highlights + Corner Falloff */}
              {!error && filter?.id === 'pf-polaroid' && (
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'radial-gradient(ellipse at 50% 50%, rgba(246,236,212,0.08) 45%, rgba(22,34,38,0.24) 100%)',
                  }}
                  aria-hidden="true"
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

              {/* Wide-Angle (0.5x / 1x) Lens Toggle (works across all devices) */}
              {ready && !error && !shooting && (
                <button
                  type="button"
                  onClick={toggleWideAngle}
                  disabled={switching}
                  aria-pressed={wideAngle}
                  aria-label={wideAngle ? 'Switch to standard 1x lens' : 'Switch to 0.5x wide-angle lens'}
                  title={wideAngle ? 'Switch to Standard 1× Lens' : 'Switch to 0.5× Wide-Angle'}
                  className={`absolute bottom-3 left-3 z-20 inline-flex items-center gap-1.5 border px-3 py-1.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider cursor-pointer backdrop-blur-sm transition-all active:scale-95 disabled:opacity-50 ${
                    wideAngle
                      ? 'bg-[#fdeef4] text-[#111111] border-[#111111] shadow-[2px_2px_0_#111111]'
                      : 'bg-black/75 hover:bg-black text-white border-white/50'
                  }`}
                  style={{ fontFamily: "'Outfit', 'Plus Jakarta Sans', system-ui, sans-serif" }}
                >
                  <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M15 3h6v6" />
                    <path d="M9 21H3v-6" />
                    <path d="m21 3-7 7" />
                    <path d="m3 21 7-7" />
                  </svg>
                  <span>{wideAngle ? '0.5× Wide' : '1× Lens'}</span>
                </button>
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

              {/* Drag-and-drop overlay when dragging photos onto the camera frame */}
              {dragOverFrame && (
                <div className="absolute inset-0 z-40 bg-ink/75 backdrop-blur-xs flex flex-col items-center justify-center gap-2 border-4 border-dashed border-white rounded-[10px] pointer-events-none">
                  <span className="font-bangers text-2xl tracking-widest text-white">DROP TO ADD PHOTO</span>
                  <span className="font-caveat text-sm text-white/85">auto-cropped to 4:3 ♡</span>
                </div>
              )}

              {/* Camera error (graceful Upload fallback) */}
              {error && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#111] px-6 text-center">
                  <div className="animate-float"><Bunny size={82} /></div>
                  <div className="font-caveat text-[#ddd] text-lg leading-snug">
                    Camera access needed — or upload your own photos!
                  </div>
                  <button
                    type="button"
                    disabled={photos.length >= 4}
                    onClick={() => uploadInputRef.current?.click()}
                    className="pico-btn pico-btn-sm is-active"
                  >
                    <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="17 8 12 3 7 8" />
                      <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                    <span>UPLOAD PHOTOS ({photos.length}/4)</span>
                  </button>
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

            {/* Frame Bottom Social Bar — Balanced Left / True Centered Dots / Right */}
            <div className="pt-2.5 pb-0.5 px-1.5 grid grid-cols-3 items-center select-none">
              {/* Left: Like / Comment / Send icons */}
              <div className="flex items-center gap-2.5 justify-self-start">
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

              {/* Center: True Centered 4-shot Carousel Dots */}
              <div className="justify-self-center flex items-center gap-1.5 px-3 py-1 rounded-full bg-paper2/80 border border-ink/20">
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
              <div className="flex items-center justify-self-end">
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

          {/* Hidden multi-file input for graceful upload */}
          <input
            ref={uploadInputRef}
            type="file"
            accept="image/*"
            multiple
            style={{ display: 'none' }}
            onChange={(e) => {
              handleUpload(e.target.files)
              e.target.value = ''
            }}
          />

          {/* Compact Single-Row Shoot & Upload Action Bar (Dark Black, Crisp SVG Icons) */}
          <div className="booth-shoot-row flex gap-2 w-full">
            <ShootBtn
              icon={
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
              }
              label="SNAP ONE"
              disabled={shooting || switching || !ready || photos.length >= 4}
              onClick={snapOne}
            />
            <ShootBtn
              icon={
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="2" y="2" width="20" height="20" rx="2" />
                  <line x1="7" y1="2" x2="7" y2="22" />
                  <line x1="17" y1="2" x2="17" y2="22" />
                  <line x1="2" y1="12" x2="22" y2="12" />
                </svg>
              }
              label={photos.length === 0 ? 'SNAP ALL 4' : `SNAP ALL (${4 - photos.length})`}
              disabled={shooting || switching || !ready || photos.length >= 4}
              onClick={snapAll}
            />
            <button
              type="button"
              disabled={shooting || uploading || photos.length >= 4}
              onClick={() => uploadInputRef.current?.click()}
              title={photos.length >= 4 ? 'Maximum 4 photos reached' : `Upload up to ${4 - photos.length} photo${4 - photos.length === 1 ? '' : 's'}`}
              className="pico-btn pico-btn-lg !bg-[#000000] shrink-0 !py-2.5 !px-3.5 !text-xs sm:!text-[13px]"
            >
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              <span>
                {uploading
                  ? 'ADDING...'
                  : photos.length >= 4
                    ? 'MAX (4/4)'
                    : `UPLOAD (${4 - photos.length})`}
              </span>
            </button>
          </div>

          <div className="font-caveat text-[11.5px] text-ink3 text-center w-full leading-none">
            {uploadNotice ? (
              <span className="font-bold text-ink">{uploadNotice}</span>
            ) : delay === 0 ? (
              '✦ Instant mode · or drag photos onto the frame ♡'
            ) : (
              `✦ ${delay}s timer · or drag photos onto the frame ♡`
            )}
          </div>
        </div>

        {/* ── Compact Zero-Scroll Controls column ── */}
        <div className="booth-controls-col mx-auto">

          {/* Filters */}
          <ComicCard style={{ padding: '0.68rem 0.78rem', borderRadius: 6, boxShadow: '4px 4px 0 #111' }}>
            <div className="flex items-center justify-between pb-1 mb-2" style={{ borderBottom: '2px solid #111' }}>
              <span className="font-bangers text-[13px] tracking-widest">🎨 CAMERA FILTER</span>
              <span className="font-caveat text-xs font-bold text-ink3">{filter.label}</span>
            </div>
            <div className="booth-filter-grid">
              {FILTERS.map(f => (
                <PillBtn
                  key={f.id}
                  active={filter.id === f.id}
                  onClick={() => setFilter(f)}
                  className="w-full !min-h-[30px] !py-1 !px-1.5 !text-[10.5px] !tracking-[0.6px]"
                >
                  {f.label}
                </PillBtn>
              ))}
            </div>
          </ComicCard>

          {/* Adjustments: Compact Brightness/Contrast Sliders + Saturation & Sharpness Buttons */}
          <ComicCard style={{ padding: '0.68rem 0.78rem', borderRadius: 6, boxShadow: '4px 4px 0 #111' }}>
            <div className="flex items-center justify-between pb-1 mb-2" style={{ borderBottom: '2px solid #111' }}>
              <span className="font-bangers text-[13px] tracking-widest">✦ ADJUSTMENTS</span>
              {hasAdjusted && (
                <button
                  type="button"
                  onClick={resetAdjustments}
                  className="text-[10px] font-extrabold uppercase tracking-wider underline text-ink3 hover:text-ink cursor-pointer bg-transparent border-none p-0"
                >
                  Reset
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 mb-2">
              <div className="[&>div]:!mb-0">
                <SliderRow label="Light" value={brightness} min={50} max={160} onChange={setBrightness} emoji="☀️" />
              </div>
              <div className="[&>div]:!mb-0">
                <SliderRow label="Contrast" value={contrast} min={50} max={200} onChange={setContrast} emoji="◑" />
              </div>
            </div>

            {/* Saturation Buttons */}
            <div className="mb-2">
              <div className="flex items-center justify-between mb-1">
                <span className="font-caveat text-xs font-bold text-ink3">🌈 Saturation</span>
                <span className="text-[10.5px] font-extrabold text-ink">{saturation}%</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {SATURATION_PRESETS.map(s => (
                  <PillBtn
                    key={s.id}
                    active={saturation === s.val}
                    onClick={() => setSaturation(s.val)}
                    className="w-full !min-h-[28px] !py-1 !px-1 !text-[10px] !tracking-[0.5px]"
                  >
                    {s.label}
                  </PillBtn>
                ))}
              </div>
            </div>

            {/* Sharpness Buttons */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="font-caveat text-xs font-bold text-ink3">🔍 Sharpness</span>
                <span className="text-[10.5px] font-extrabold text-ink">{sharpness.label}</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {SHARPNESS_PRESETS.map(sh => (
                  <PillBtn
                    key={sh.id}
                    active={sharpness.id === sh.id}
                    onClick={() => setSharpness(sh)}
                    className="w-full !min-h-[28px] !py-1 !px-1 !text-[10px] !tracking-[0.5px]"
                  >
                    {sh.label}
                  </PillBtn>
                ))}
              </div>
            </div>
          </ComicCard>

          {/* Compact Countdown Timer */}
          <ComicCard style={{ padding: '0.6rem 0.78rem', borderRadius: 6, boxShadow: '4px 4px 0 #111' }}>
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="font-bangers text-[13px] tracking-widest">⏱ TIMER</span>
              <div className="flex gap-1.5 flex-wrap">
                {DELAYS.map(d => (
                  <PillBtn
                    key={d}
                    active={delay === d}
                    onClick={() => setDelay(d)}
                    className="!min-h-[28px] !py-1 !px-2.5 !text-[10.5px]"
                  >
                    {d === 0 ? 'Instant' : `${d}s`}
                  </PillBtn>
                ))}
              </div>
            </div>
          </ComicCard>

          {/* Compact 4-Slot Film Strip Tray */}
          <ComicCard style={{ padding: '0.68rem 0.78rem', borderRadius: 6, boxShadow: '4px 4px 0 #111' }}>
            <div className="flex items-center justify-between pb-1 mb-2" style={{ borderBottom: '2px solid #111' }}>
              <span className="font-bangers text-[13px] tracking-widest">🖼 FILM TRAY ({photos.length}/4)</span>
              {photos.length > 0 && (
                <button
                  type="button"
                  onClick={() => setPhotos([])}
                  className="text-[10px] font-extrabold uppercase tracking-wider text-red-600 hover:underline cursor-pointer bg-transparent border-none p-0"
                >
                  ✕ Clear all
                </button>
              )}
            </div>

            <div className="grid grid-cols-4 gap-2">
              {[0, 1, 2, 3].map((slotIdx) => {
                const p = photos[slotIdx]
                if (!p) {
                  return (
                    <div
                      key={slotIdx}
                      className="border-2 border-dashed border-ink/25 bg-paper2/50 flex flex-col items-center justify-center text-ink3 select-none"
                      style={{ aspectRatio: '4/3', borderRadius: 4 }}
                    >
                      <span className="font-bangers text-xs opacity-50">{slotIdx + 1}</span>
                    </div>
                  )
                }
                return (
                  <div key={slotIdx} className="relative animate-pop">
                    <img
                      src={p.url}
                      alt={`Photo ${slotIdx + 1}`}
                      className="w-full border-[2px] border-ink block"
                      style={{ aspectRatio: '4/3', objectFit: 'cover', borderRadius: 4 }}
                    />
                    <button
                      type="button"
                      aria-label={`Remove photo ${slotIdx + 1}`}
                      onClick={() => setPhotos(prev => prev.filter((_, idx) => idx !== slotIdx))}
                      className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-black text-white border border-black cursor-pointer text-[9px] font-bold flex items-center justify-center hover:bg-red-600 transition-colors"
                      style={{ borderRadius: '0px', boxShadow: '1.5px 1.5px 0 #000' }}
                    >
                      ✕
                    </button>
                  </div>
                )
              })}
            </div>

            {photos.length > 0 && (
              <button
                type="button"
                onClick={() => navigate('studio')}
                className="pico-btn pico-btn-sm is-active w-full mt-2.5"
              >
                <span>🎞 OPEN STUDIO ({photos.length}/4 READY) →</span>
              </button>
            )}
          </ComicCard>
        </div>
      </div>

      <style>{`
        @keyframes countPop { 0%{ transform: scale(0.2); opacity: 0; } 50%{ transform: scale(1.35); opacity: 1; } 75%{ transform: scale(0.9); } 100%{ transform: scale(1); } }
        @keyframes flashIn  { 0%{ opacity: 1; } 100%{ opacity: 0; } }
      `}</style>
    </main>
  )
}
