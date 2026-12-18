function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    if (!src.startsWith('data:') && !src.startsWith('blob:')) {
      img.crossOrigin = 'anonymous'
    }
    img.onload = async () => {
      if (typeof img.decode === 'function') {
        try {
          await img.decode()
        } catch (_) {}
      }
      resolve(img)
    }
    img.onerror = (err) => reject(err)
    img.src = src
  })
}

function roundedRectPath(ctx, x, y, w, h, radii) {
  const [tl, tr, br, bl] = Array.isArray(radii) ? radii : [radii, radii, radii, radii]
  const clampR = (r) => Math.max(0, Math.min(r, w / 2, h / 2))
  const rTL = clampR(tl)
  const rTR = clampR(tr)
  const rBR = clampR(br)
  const rBL = clampR(bl)

  ctx.beginPath()
  ctx.moveTo(x + rTL, y)
  ctx.lineTo(x + w - rTR, y)
  if (rTR > 0) ctx.quadraticCurveTo(x + w, y, x + w, y + rTR)
  ctx.lineTo(x + w, y + h - rBR)
  if (rBR > 0) ctx.quadraticCurveTo(x + w, y + h, x + w - rBR, y + h)
  ctx.lineTo(x + rBL, y + h)
  if (rBL > 0) ctx.quadraticCurveTo(x, y + h, x, y + h - rBL)
  ctx.lineTo(x, y + rTL)
  if (rTL > 0) ctx.quadraticCurveTo(x, y, x + rTL, y)
  ctx.closePath()
}

function drawImageCover(ctx, img, dx, dy, dw, dh) {
  const sw0 = img.naturalWidth || img.width
  const sh0 = img.naturalHeight || img.height
  if (!sw0 || !sh0) return

  const srcRatio = sw0 / sh0
  const dstRatio = dw / dh
  let sx = 0
  let sy = 0
  let sw = sw0
  let sh = sh0

  if (srcRatio > dstRatio) {
    sw = sh0 * dstRatio
    sx = (sw0 - sw) / 2
  } else if (srcRatio < dstRatio) {
    sh = sw0 / dstRatio
    sy = (sh0 - sh) / 2
  }

  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh)
}

function drawStripBackground(ctx, bgColor, w, h, scale) {
  if (bgColor === 'stripe') {
    const tile = document.createElement('canvas')
    const step = 10 * Math.SQRT2 * scale
    tile.width = Math.max(8, Math.round(step))
    tile.height = Math.max(8, Math.round(step))
    const tctx = tile.getContext('2d')
    tctx.fillStyle = '#ffffff'
    tctx.fillRect(0, 0, tile.width, tile.height)
    tctx.strokeStyle = '#f0ece0'
    tctx.lineWidth = 5 * scale
    for (let offset = -tile.height; offset <= tile.width + tile.height; offset += tile.width) {
      tctx.beginPath()
      tctx.moveTo(offset, tile.height)
      tctx.lineTo(offset + tile.height, 0)
      tctx.stroke()
    }
    const pattern = ctx.createPattern(tile, 'repeat')
    ctx.fillStyle = pattern || '#ffffff'
    ctx.fillRect(0, 0, w, h)
    return
  }

  if (bgColor === 'dots') {
    ctx.fillStyle = '#f5f5f5'
    ctx.fillRect(0, 0, w, h)
    const step = 8 * scale
    ctx.fillStyle = '#bbbbbb'
    for (let y = step * 0.5; y < h; y += step) {
      for (let x = step * 0.5; x < w; x += step) {
        ctx.beginPath()
        ctx.arc(x, y, 0.9 * scale, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    return
  }

  if (bgColor === 'hatch') {
    ctx.fillStyle = '#fafafa'
    ctx.fillRect(0, 0, w, h)
    const step = 8 * scale
    ctx.strokeStyle = '#dddddd'
    ctx.lineWidth = Math.max(1, scale)
    for (let x = step; x < w; x += step) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, h)
      ctx.stroke()
    }
    for (let y = step; y < h; y += step) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(w, y)
      ctx.stroke()
    }
    return
  }

  ctx.fillStyle = bgColor || '#ffffff'
  ctx.fillRect(0, 0, w, h)
}

function getFrameRadii(frame, userRadius) {
  if (frame === 'fr-rounded') return [12, 12, 12, 12]
  if (frame === 'fr-scallop') return [20, 4, 20, 4]
  const r = userRadius > 0 ? Math.max(0, userRadius - 3) : 0
  return [r, r, r, r]
}

function getFrameMetrics(frame) {
  switch (frame) {
    case 'fr-double':
      return { margin: 4, padTop: 2, padSide: 2, padBot: 2, borderW: 2.5 }
    case 'fr-polaroid':
      return { margin: 0, padTop: 3, padSide: 3, padBot: 20, borderW: 2.5 }
    case 'fr-shadow':
      return { margin: 2, padTop: 2, padSide: 2, padBot: 2, borderW: 2.5 }
    case 'fr-dashed':
    case 'fr-dotted':
      return { margin: 0, padTop: 2, padSide: 2, padBot: 2, borderW: 2.5 }
    case 'fr-classic':
    case 'fr-rounded':
    case 'fr-scallop':
    default:
      return { margin: 0, padTop: 2, padSide: 2, padBot: 2, borderW: 3 }
  }
}

async function getBunnyImage() {
  const outerPetals = Array.from({ length: 10 }, (_, i) => {
    const angle = (i * 360) / 10
    return `<ellipse cx="100" cy="45" rx="12" ry="40" fill="url(#petalGrad)" opacity="0.85" transform="rotate(${angle} 100 100)" />`
  }).join('')
  const innerPetals = Array.from({ length: 6 }, (_, i) => {
    const angle = (i * 360) / 6
    return `<ellipse cx="100" cy="65" rx="8" ry="28" fill="url(#innerGrad)" opacity="0.9" transform="rotate(${angle} 100 100)" />`
  }).join('')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="132" height="132" viewBox="0 0 200 200" fill="none">
    <circle cx="100" cy="100" r="70" fill="url(#softGlow)" opacity="0.25" />
    <g>${outerPetals}</g>
    <g>${innerPetals}</g>
    <circle cx="100" cy="100" r="18" fill="url(#coreGrad)" />
    <defs>
      <radialGradient id="softGlow"><stop offset="0%" stop-color="#ffd166" /><stop offset="100%" stop-color="#ff4d6d" /></radialGradient>
      <linearGradient id="petalGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ff4d6d" /><stop offset="100%" stop-color="#ffd166" /></linearGradient>
      <linearGradient id="innerGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ff758f" /><stop offset="100%" stop-color="#ffe066" /></linearGradient>
      <radialGradient id="coreGrad"><stop offset="0%" stop-color="#ffffff" /><stop offset="100%" stop-color="#ffd166" /></radialGradient>
    </defs>
  </svg>`
  const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  return loadImage(dataUrl)
}

function applyBWFilterToCanvas(canvas) {
  const ctx = canvas.getContext('2d')
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const d = imgData.data
  const contrast = 1.1
  for (let i = 0; i < d.length; i += 4) {
    const lum = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]
    const v = Math.min(255, Math.max(0, (lum - 128) * contrast + 128))
    d[i] = d[i + 1] = d[i + 2] = v
  }
  ctx.putImageData(imgData, 0, 0)
}

/**
 * Pure High-DPI Native Canvas Renderer for PICO photobooth strips & 2x2 cards.
 * Zero DOM cloning distortion, zero fractional scaling blur, 100% locked 4:3 photo aspect,
 * razor-sharp vector borders/frames, and print-ready crispness at any zoom level.
 */
function drawPixelQCanvas(ctx, x, y, px, color = '#e11d48') {
  const rows = [
    [1, 1, 1],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [1, 0, 1, 0, 1],
    [1, 1, 0, 1, 0],
    [0, 1, 1, 0, 1],
  ]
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
  void rows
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

export async function renderStripToCanvas(stripProps, { scale = 6, refWidth } = {}) {
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready
    } catch (_) {}
  }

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
    template = 'none',
  } = stripProps || {}

  const isGrid = layout === 'grid'
  const baseW = isGrid ? 285 : 205
  const displayCount = Math.min(slotCount, 4)
  const activePhotos = photos.slice(0, displayCount)

  if (template === 'queen-hearts') {
    const outerPad = 18
    const innerPad = 5
    const qGap = 7
    const cols = isGrid ? 2 : 1
    const rows = isGrid ? Math.ceil(displayCount / 2) : displayCount
    const frameW = baseW - outerPad * 2
    const innerTrackW = frameW - innerPad * 2
    const slotW = isGrid ? (innerTrackW - qGap) / 2 : innerTrackW
    const slotH = slotW * 0.75
    const frameH = innerPad * 2 + rows * slotH + Math.max(0, rows - 1) * qGap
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
      const col = isGrid ? i % cols : 0
      const row = isGrid ? Math.floor(i / cols) : i
      const sx = outerPad + innerPad + col * (slotW + qGap)
      const sy = outerPad + innerPad + row * (slotH + qGap)

      ctx.save()
      roundedRectPath(ctx, sx, sy, slotW, slotH, 7)
      ctx.clip()
      ctx.fillStyle = '#f4f1ec'
      ctx.fillRect(sx, sy, slotW, slotH)
      const img = loadedImgs[i]
      if (img) {
        drawImageCover(ctx, img, sx, sy, slotW, slotH)
      }
      ctx.restore()

      ctx.strokeStyle = '#e11d48'
      ctx.lineWidth = 1.25
      roundedRectPath(ctx, sx, sy, slotW, slotH, 7)
      ctx.stroke()
    }

    // Top-left & Bottom-right corner masks + Pixel Q ♥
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
    const heartsY = displayCount === 1
      ? outerPad + frameH - 6
      : isGrid
        ? outerPad + frameH / 2 - 6
        : outerPad + ((dividerAfterIdx + 1) / displayCount) * frameH - 6
    const heartPx = 1.55
    const heartW = 9 * heartPx
    const heartGap = 3
    const totalHeartsW = heartW * 3 + heartGap * 2
    const startHX = baseW / 2 - totalHeartsW / 2

    if (displayCount === 1 || isGrid) {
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
  const darkBg = bgColor === '#111111'
  const outerBorder = 3
  const fm = getFrameMetrics(frame)

  const hasHeader = Boolean(topText && topText.trim())
  const hasBotText = Boolean(botText && botText.trim())
  const hasDateText = Boolean(dateText && dateText.trim())

  // Header box height (matches Strip.jsx header styling)
  const headerFontSize = 0.92 * 16 // 14.72px
  const headerH = hasHeader ? Math.round(headerFontSize * 1.25 + 12 + 2.5) : 0 // text + 6px top/bot padding + border
  const headerGap = hasHeader ? spacing : padding

  // Photo slot sizing
  const innerTrackW = baseW - outerBorder * 2 - padding * 2
  const cols = isGrid ? 2 : 1
  const rows = isGrid ? Math.ceil(displayCount / 2) : displayCount
  const slotW = isGrid ? (innerTrackW - spacing) / 2 : innerTrackW
  const frameOuterW = slotW - fm.margin * 2
  const photoW = Math.max(10, frameOuterW - fm.borderW * 2 - fm.padSide * 2)
  // Strict 4:3 aspect ratio mathematically enforced
  const photoH = photoW * 0.75
  const frameOuterH = photoH + fm.borderW * 2 + fm.padTop + fm.padBot
  const cellH = frameOuterH + fm.margin * 2

  const gridBlockH = rows * cellH + Math.max(0, rows - 1) * spacing

  // Footer sizing
  const footerTopGap = spacing / 2
  const botLineH = hasBotText ? 18 : 0
  const dateLineH = hasDateText ? 16 : 0
  const bunnyH = 25
  const footerH = footerTopGap + botLineH + dateLineH + bunnyH + 6

  // Total logical strip height (mirrors Strip.jsx flex-col gap: spacing)
  const totalLogicalH =
    outerBorder * 2 +
    headerH +
    headerGap + // header bottom margin or top padding when header hidden
    gridBlockH +
    spacing + // flex gap before footer
    footerH +
    padding // bottom container padding

  // Auto-maximize safe HiDPI export scale (up to 8x within cross-browser 4096px canvas limit)
  const safeMaxScale = Math.max(4, Math.floor(3960 / Math.max(baseW, totalLogicalH)))
  const renderScale = Math.min(8, Math.max(scale, safeMaxScale))

  const canvas = document.createElement('canvas')
  canvas.width = Math.round(baseW * renderScale)
  canvas.height = Math.round(totalLogicalH * renderScale)
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'

  // Decode all photos + bunny watermark in parallel
  const [loadedImgs, bunnyImg] = await Promise.all([
    Promise.all(activePhotos.map((p) => (p?.url ? loadImage(p.url).catch(() => null) : null))),
    getBunnyImage().catch(() => null),
  ])

  ctx.save()
  ctx.scale(renderScale, renderScale)

  // Clip outer strip container
  const outerR = Math.max(0, radius)
  roundedRectPath(ctx, outerBorder / 2, outerBorder / 2, baseW - outerBorder, totalLogicalH - outerBorder, outerR)
  ctx.save()
  ctx.clip()

  // 1. Background
  drawStripBackground(ctx, bgColor, baseW, totalLogicalH, 1)

  // 2. Header Banner
  const innerX = outerBorder
  const innerW = baseW - outerBorder * 2
  if (hasHeader) {
    ctx.fillStyle = headerBg || '#111111'
    ctx.fillRect(innerX, outerBorder, innerW, headerH)

    ctx.strokeStyle = '#111111'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(innerX, outerBorder + headerH - 1.25)
    ctx.lineTo(innerX + innerW, outerBorder + headerH - 1.25)
    ctx.stroke()

    // Header text with Bangers + 5px tracking
    ctx.fillStyle = headerColor || '#ffffff'
    ctx.font = `400 ${headerFontSize}px "Bangers", sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    if ('letterSpacing' in ctx) {
      ctx.letterSpacing = '5px'
    }
    ctx.fillText(topText.toUpperCase(), baseW / 2 + 2.5, outerBorder + (headerH - 2.5) / 2 + 1)
    if ('letterSpacing' in ctx) {
      ctx.letterSpacing = '0px'
    }
  }

  // 3. Render Photo Slots & Crisp Vector Frames
  const slotsStartY = outerBorder + headerH + headerGap
  const frameRadii = getFrameRadii(frame, radius)

  for (let i = 0; i < displayCount; i++) {
    const col = isGrid ? i % 2 : 0
    const row = isGrid ? Math.floor(i / 2) : i
    const cellX = outerBorder + padding + col * (slotW + spacing)
    const cellY = slotsStartY + row * (cellH + spacing)

    const fx = cellX + fm.margin
    const fy = cellY + fm.margin
    const fw = frameOuterW
    const fh = frameOuterH

    // Frame shadow (fr-shadow / fr-polaroid)
    if (frame === 'fr-shadow') {
      ctx.fillStyle = '#111111'
      ctx.fillRect(fx + 4, fy + 4, fw, fh)
    } else if (frame === 'fr-polaroid') {
      ctx.save()
      ctx.shadowColor = 'rgba(0,0,0,0.18)'
      ctx.shadowBlur = 0
      ctx.shadowOffsetX = 2 * scale
      ctx.shadowOffsetY = 3 * scale
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(fx, fy, fw, fh)
      ctx.restore()
    }

    // Frame white paper card fill
    ctx.save()
    roundedRectPath(ctx, fx, fy, fw, fh, frameRadii)
    ctx.fillStyle = '#ffffff'
    ctx.fill()
    ctx.restore()

    // Photo slot geometry inside frame
    const px = fx + fm.borderW + fm.padSide
    const py = fy + fm.borderW + fm.padTop
    const innerR = frameRadii.map((r) => Math.max(0, r - 3))

    ctx.save()
    roundedRectPath(ctx, px, py, photoW, photoH, innerR)
    ctx.clip()

    const img = loadedImgs[i]
    if (img) {
      drawImageCover(ctx, img, px, py, photoW, photoH)
    } else {
      ctx.fillStyle = '#eeeeee'
      ctx.fillRect(px, py, photoW, photoH)
      ctx.fillStyle = '#cccccc'
      ctx.font = '400 13px "Bangers", sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('EMPTY', px + photoW / 2, py + photoH / 2)
    }
    ctx.restore()

    // Frame Border Stroke
    ctx.save()
    ctx.strokeStyle = '#111111'
    ctx.lineWidth = fm.borderW
    if (frame === 'fr-dashed') {
      ctx.setLineDash([6, 4])
    } else if (frame === 'fr-dotted') {
      ctx.lineCap = 'round'
      ctx.setLineDash([0.5, 5])
    }
    roundedRectPath(ctx, fx + fm.borderW / 2, fy + fm.borderW / 2, fw - fm.borderW, fh - fm.borderW, frameRadii)
    ctx.stroke()

    if (frame === 'fr-double') {
      ctx.setLineDash([])
      ctx.lineWidth = 2
      const offset = 3
      roundedRectPath(
        ctx,
        fx - offset,
        fy - offset,
        fw + offset * 2,
        fh + offset * 2,
        frameRadii.map((r) => (r > 0 ? r + offset : 0))
      )
      ctx.stroke()
    }
    ctx.restore()
  }

  // 4. Footer Text & Bunny Watermark
  let footerY = slotsStartY + gridBlockH + spacing + footerTopGap
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'

  if (hasBotText) {
    ctx.fillStyle = botColor || (darkBg ? '#bbbbbb' : '#555555')
    ctx.font = '600 13.5px "Caveat", cursive'
    ctx.fillText(botText, baseW / 2, footerY)
    footerY += botLineH
  }

  if (hasDateText) {
    ctx.save()
    ctx.fillStyle = botColor || (darkBg ? '#888888' : '#999999')
    if (botColor) ctx.globalAlpha = 0.82
    ctx.font = '400 11.5px "Caveat", cursive'
    ctx.fillText(dateText, baseW / 2, footerY)
    ctx.restore()
    footerY += dateLineH
  }

  if (bunnyImg) {
    ctx.save()
    ctx.globalAlpha = 0.22
    const bSize = 22
    ctx.drawImage(bunnyImg, baseW / 2 - bSize / 2, footerY + 2, bSize, bSize)
    ctx.restore()
  }

  // 5. Stickers (normalized from live strip DOM width so placements match on every device)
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
    ctx.shadowColor = 'rgba(0,0,0,0.2)'
    ctx.shadowOffsetX = 1 * scale
    ctx.shadowOffsetY = 2 * scale
    ctx.fillText(s.emoji, -ew / 2, -eh / 2)
    ctx.restore()
  }

  ctx.restore() // end outer clip

  // Outer 3px Crisp Ink Border on top
  ctx.strokeStyle = '#111111'
  ctx.lineWidth = outerBorder
  roundedRectPath(ctx, outerBorder / 2, outerBorder / 2, baseW - outerBorder, totalLogicalH - outerBorder, outerR)
  ctx.stroke()

  ctx.restore() // end scale transform

  if (bw) {
    applyBWFilterToCanvas(canvas)
  }

  return canvas
}

export async function exportStripBlob(stripProps, { format = 'image/png', quality = 1, scale = 6, refWidth } = {}) {
  const canvas = await renderStripToCanvas(stripProps, { scale, refWidth })
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, format, quality))
  return { blob, canvas }
}

export const PAPER_PRESETS = {
  a4:     { id: 'a4',     label: 'A4',   sub: '210×297mm', wMm: 210,   hMm: 297,   cssSize: 'A4',      safeMm: 6 },
  letter: { id: 'letter', label: 'Letter', sub: '8.5×11"', wMm: 215.9, hMm: 279.4, cssSize: 'letter',  safeMm: 6 },
  '4x6':  { id: '4x6',    label: '4×6"', sub: 'Photo',     wMm: 101.6, hMm: 152.4, cssSize: '4in 6in', safeMm: 2.5 },
  '5x7':  { id: '5x7',    label: '5×7"', sub: 'Photo',     wMm: 127,   hMm: 177.8, cssSize: '5in 7in', safeMm: 3.5 },
}

/**
 * Computes the optimal grid packing for N strip copies onto any physical paper sheet
 * so the full page is utilized cleanly with centered dashed cutting gutters.
 */
export function computeSheetLayout({
  stripWidth,
  stripHeight,
  paperId = 'a4',
  orientation = 'portrait',
  copies = 4,
  showCutLines = true,
}) {
  const preset = PAPER_PRESETS[paperId] || PAPER_PRESETS.a4
  const isLandscape = orientation === 'landscape'
  const paperWmm = isLandscape ? preset.hMm : preset.wMm
  const paperHmm = isLandscape ? preset.wMm : preset.hMm
  const safeMm = preset.safeMm
  const gutterMm = showCutLines ? 5.5 : 3.5

  const availW = paperWmm - safeMm * 2
  const availH = paperHmm - safeMm * 2
  const aspect = stripWidth && stripHeight ? stripWidth / stripHeight : 0.36

  const solveGrid = (n) => {
    let best = null
    for (let cols = 1; cols <= n; cols++) {
      const rows = Math.ceil(n / cols)
      const maxCellW = (availW - (cols - 1) * gutterMm) / cols
      const maxCellH = (availH - (rows - 1) * gutterMm) / rows
      if (maxCellW <= 5 || maxCellH <= 5) continue

      let cellW = maxCellW
      let cellH = cellW / aspect
      if (cellH > maxCellH) {
        cellH = maxCellH
        cellW = cellH * aspect
      }

      const usedArea = n * cellW * cellH
      if (!best || usedArea > best.usedArea) {
        best = { cols, rows, cellW, cellH, usedArea }
      }
    }
    return best
  }

  // Recommend an ideal copy count that fills the full page nicely while keeping strips crisp & readable
  const minReadableW = paperId === '4x6' ? 28 : 38
  let recommendedCopies = 1
  let bestScore = -1
  for (let cand = 1; cand <= 10; cand++) {
    const g = solveGrid(cand)
    if (!g) continue
    if (g.cellW >= minReadableW && g.cols * g.rows === cand) {
      const fillRatio = g.usedArea / (availW * availH)
      // Prefer full clean grids with high utilization & comfortable cut size
      const score = fillRatio + (cand >= 2 ? 0.12 : 0)
      if (score > bestScore) {
        bestScore = score
        recommendedCopies = cand
      }
    }
  }

  const count = Math.max(1, Math.min(16, copies))
  const grid = solveGrid(count) || { cols: 1, rows: 1, cellW: availW, cellH: availW / aspect, usedArea: 0 }
  const { cols, rows, cellW, cellH } = grid

  const totalGridW = cols * cellW + (cols - 1) * gutterMm
  const totalGridH = rows * cellH + (rows - 1) * gutterMm
  const startX = (paperWmm - totalGridW) / 2
  const startY = (paperHmm - totalGridH) / 2

  const cells = []
  for (let i = 0; i < count; i++) {
    const col = i % cols
    const row = Math.floor(i / cols)
    cells.push({
      index: i,
      col,
      row,
      xMm: startX + col * (cellW + gutterMm),
      yMm: startY + row * (cellH + gutterMm),
      wMm: cellW,
      hMm: cellH,
    })
  }

  // Full-sheet dashed cut lines centered inside gutters + outer trim boundaries
  const cutLinesV = []
  const cutLinesH = []
  if (showCutLines) {
    cutLinesV.push(startX - gutterMm / 2)
    for (let c = 1; c < cols; c++) {
      cutLinesV.push(startX + c * cellW + (c - 0.5) * gutterMm)
    }
    cutLinesV.push(startX + totalGridW + gutterMm / 2)

    cutLinesH.push(startY - gutterMm / 2)
    for (let r = 1; r < rows; r++) {
      cutLinesH.push(startY + r * cellH + (r - 0.5) * gutterMm)
    }
    cutLinesH.push(startY + totalGridH + gutterMm / 2)
  }

  const efficiencyPct = Math.min(99, Math.round(((count * cellW * cellH) / (paperWmm * paperHmm)) * 100))

  return {
    paperId,
    preset,
    orientation,
    paperWmm,
    paperHmm,
    safeMm,
    gutterMm,
    cols,
    rows,
    copies: count,
    cellWmm: cellW,
    cellHmm: cellH,
    cells,
    cutLinesV,
    cutLinesH,
    efficiencyPct,
    recommendedCopies,
  }
}

/**
 * Renders the full custom multi-strip printable sheet onto a high-DPI canvas
 * with crisp full-page dashed cutting guides and scissor markers.
 */
export function renderCustomPrintSheetToCanvas(stripCanvas, layoutInfo, { showCutLines = true, dpi = 240 } = {}) {
  const pxPerMm = dpi / 25.4
  const w = Math.round(layoutInfo.paperWmm * pxPerMm)
  const h = Math.round(layoutInfo.paperHmm * pxPerMm)

  const sheetCanvas = document.createElement('canvas')
  sheetCanvas.width = w
  sheetCanvas.height = h
  const ctx = sheetCanvas.getContext('2d')

  // Crisp bright paper base
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, w, h)

  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'

  // Draw each strip copy cleanly at locked aspect ratio
  for (const cell of layoutInfo.cells) {
    const cx = cell.xMm * pxPerMm
    const cy = cell.yMm * pxPerMm
    const cw = cell.wMm * pxPerMm
    const ch = cell.hMm * pxPerMm
    ctx.drawImage(stripCanvas, cx, cy, cw, ch)
  }

  // Draw crisp dashed cutting lines across full sheet + individual strip trim guides
  if (showCutLines) {
    ctx.save()

    // Subtle tight dashed trim rectangle around each individual strip
    ctx.strokeStyle = 'rgba(17, 17, 17, 0.28)'
    ctx.lineWidth = Math.max(1, 0.28 * pxPerMm)
    ctx.setLineDash([2.2 * pxPerMm, 1.8 * pxPerMm])
    for (const cell of layoutInfo.cells) {
      const pad = 0.6 * pxPerMm
      ctx.strokeRect(
        cell.xMm * pxPerMm - pad,
        cell.yMm * pxPerMm - pad,
        cell.wMm * pxPerMm + pad * 2,
        cell.hMm * pxPerMm + pad * 2
      )
    }

    // Full-page continuous dashed cutting lines across column/row gutters
    ctx.strokeStyle = '#3f3f46'
    ctx.lineWidth = Math.max(1.2, 0.35 * pxPerMm)
    ctx.setLineDash([3.2 * pxPerMm, 2.4 * pxPerMm])

    const insetEdge = 2.5 * pxPerMm
    for (const xMm of layoutInfo.cutLinesV) {
      const x = xMm * pxPerMm
      ctx.beginPath()
      ctx.moveTo(x, insetEdge)
      ctx.lineTo(x, h - insetEdge)
      ctx.stroke()
    }

    for (const yMm of layoutInfo.cutLinesH) {
      const y = yMm * pxPerMm
      ctx.beginPath()
      ctx.moveTo(insetEdge, y)
      ctx.lineTo(w - insetEdge, y)
      ctx.stroke()
    }

    // Scissor cut indicators along cut lines
    ctx.setLineDash([])
    ctx.fillStyle = '#52525b'
    const iconPx = Math.max(14, Math.round(3.6 * pxPerMm))
    ctx.font = `${iconPx}px "Segoe UI Symbol", "Apple Color Emoji", sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    for (let idx = 0; idx < layoutInfo.cutLinesV.length; idx++) {
      const x = layoutInfo.cutLinesV[idx] * pxPerMm
      ctx.fillText('✂', x, insetEdge + iconPx * 0.55)
    }
    for (let idx = 0; idx < layoutInfo.cutLinesH.length; idx++) {
      const y = layoutInfo.cutLinesH[idx] * pxPerMm
      ctx.fillText('✂', insetEdge + iconPx * 0.55, y)
    }

    // Subtle bottom guide note
    const notePx = Math.max(10, Math.round(2.4 * pxPerMm))
    ctx.font = `700 ${notePx}px "Outfit", sans-serif`
    ctx.fillStyle = '#71717a'
    ctx.textAlign = 'right'
    ctx.textBaseline = 'bottom'
    ctx.fillText(
      `PICO STUDIO · ${layoutInfo.preset.label.toUpperCase()} (${layoutInfo.copies}×) · CUT ALONG DASHED LINES`,
      w - 4 * pxPerMm,
      h - 1.8 * pxPerMm
    )

    ctx.restore()
  }

  return sheetCanvas
}

export async function exportCanvasPngBlob(canvas) {
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png', 1))
}

/**
 * Triggers real native OS / wireless / USB printing for any composed full-page sheet canvas
 * with exact W3C @page physical size & orientation matching the chosen paper preset.
 */
export async function printCanvasSheet(sheetCanvas, { paperId = 'a4', orientation = 'portrait' } = {}) {
  const preset = PAPER_PRESETS[paperId] || PAPER_PRESETS.a4
  const dataUrl = sheetCanvas.toDataURL('image/png')
  const pageSizeCss =
    paperId === '4x6' || paperId === '5x7'
      ? orientation === 'landscape'
        ? `${preset.hMm}mm ${preset.wMm}mm`
        : `${preset.wMm}mm ${preset.hMm}mm`
      : `${preset.cssSize} ${orientation}`

  return new Promise((resolve, reject) => {
    const iframe = document.createElement('iframe')
    iframe.style.position = 'fixed'
    iframe.style.right = '0'
    iframe.style.bottom = '0'
    iframe.style.width = '0'
    iframe.style.height = '0'
    iframe.style.border = '0'
    iframe.style.visibility = 'hidden'
    iframe.setAttribute('aria-hidden', 'true')
    document.body.appendChild(iframe)

    const cleanup = () => {
      setTimeout(() => {
        if (iframe.parentNode) {
          iframe.parentNode.removeChild(iframe)
        }
      }, 1500)
    }

    const doc = iframe.contentDocument || iframe.contentWindow?.document
    if (!doc) {
      cleanup()
      reject(new Error('Unable to initialize print frame'))
      return
    }

    doc.open()
    doc.write(`<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>PICO Custom Print Sheet</title>
    <style>
      @page {
        size: ${pageSizeCss};
        margin: 0;
      }
      * {
        box-sizing: border-box;
        margin: 0;
        padding: 0;
      }
      html, body {
        width: 100%;
        height: 100%;
        background: #ffffff;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
      .sheet-img {
        display: block;
        width: 100%;
        height: 100%;
        max-width: 100vw;
        max-height: 100vh;
        object-fit: contain;
        image-rendering: high-quality;
      }
    </style>
  </head>
  <body>
    <img id="pico-sheet-img" class="sheet-img" src="${dataUrl}" alt="PICO Print Sheet" />
  </body>
</html>`)
    doc.close()

    const win = iframe.contentWindow
    const imgEl = doc.getElementById('pico-sheet-img')

    const trigger = async () => {
      try {
        if (imgEl && typeof imgEl.decode === 'function') {
          await imgEl.decode().catch(() => {})
        }
        if (win) {
          win.addEventListener('afterprint', () => {
            cleanup()
            resolve()
          }, { once: true })
          win.focus()
          win.print()
          setTimeout(() => {
            cleanup()
            resolve()
          }, 5000)
        } else {
          cleanup()
          resolve()
        }
      } catch (err) {
        cleanup()
        reject(err)
      }
    }

    if (imgEl && imgEl.complete) {
      trigger()
    } else if (imgEl) {
      imgEl.onload = trigger
      imgEl.onerror = (err) => {
        cleanup()
        reject(err)
      }
    } else {
      cleanup()
      reject(new Error('Sheet print image failed to mount'))
    }
  })
}
