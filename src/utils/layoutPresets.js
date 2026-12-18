export const EDITORIAL_LAYOUTS = [
  { id: 'wide-1', label: 'F · Wide 1', slots: 1 },
  { id: 'wide-2', label: 'G · Wide 2', slots: 2 },
  { id: 'bento-h', label: 'H · Bento 4', slots: 4 },
  { id: 'bento-i', label: 'I · L-Shape 3', slots: 3 },
  { id: 'bento-j', label: 'J · Top-L 3', slots: 3 },
  { id: 'bento-k', label: 'K · Half 2', slots: 2 },
]

export function isWideLayout(layout) {
  return layout === 'grid' || EDITORIAL_LAYOUTS.some((l) => l.id === layout)
}

export function getStripGridConfig(layout) {
  switch (layout) {
    case 'grid':
      return { isGrid: true, templateCols: 'repeat(2, 1fr)' }
    case 'wide-1':
      return { isGrid: true, templateCols: '1fr' }
    case 'wide-2':
      return { isGrid: true, templateCols: 'repeat(2, 1fr)' }
    case 'bento-h':
      return { isGrid: true, templateCols: 'repeat(6, 1fr)' }
    case 'bento-i':
    case 'bento-j':
    case 'bento-k':
      return { isGrid: true, templateCols: 'repeat(2, 1fr)' }
    default:
      return { isGrid: false, templateCols: undefined }
  }
}

export function getSlotGridPlacement(layout, i) {
  switch (layout) {
    case 'bento-h':
      if (i === 0) return { gridColumn: '1 / span 4', gridRow: '1' }
      if (i === 1) return { gridColumn: '1 / span 2', gridRow: '2' }
      if (i === 2) return { gridColumn: '3 / span 2', gridRow: '2' }
      return { gridColumn: '5 / span 2', gridRow: '2' }
    case 'bento-i':
      if (i === 0) return { gridColumn: '1', gridRow: '1' }
      if (i === 1) return { gridColumn: '1', gridRow: '2' }
      return { gridColumn: '2', gridRow: '2' }
    case 'bento-j':
      if (i === 0) return { gridColumn: '1', gridRow: '1' }
      if (i === 1) return { gridColumn: '2', gridRow: '1' }
      return { gridColumn: '1', gridRow: '2' }
    case 'bento-k':
      return { gridColumn: '1', gridRow: String(i + 1) }
    default:
      return {}
  }
}

export function computeCanvasLayoutSlots({
  layout,
  displayCount,
  innerTrackW,
  spacing,
  startX,
  startY,
  fm,
}) {
  const frameOverheadW = fm.margin * 2 + fm.borderW * 2 + fm.padSide * 2
  const frameOverheadH = fm.margin * 2 + fm.borderW * 2 + fm.padTop + fm.padBot

  const makeSlot = (cellX, cellY, cellW) => {
    const fw = cellW - fm.margin * 2
    const pw = Math.max(10, cellW - frameOverheadW)
    const ph = pw * 0.75
    const fh = ph + fm.borderW * 2 + fm.padTop + fm.padBot
    const cellH = ph + frameOverheadH
    return { cellX, cellY, cellW, cellH, fx: cellX + fm.margin, fy: cellY + fm.margin, fw, fh, photoW: pw, photoH: ph }
  }

  if (layout === 'bento-h') {
    // 6-col grid: row 0 has 1 slot spanning 4 cols; row 1 has 3 slots spanning 2 cols each
    const colW = (innerTrackW - spacing * 5) / 6
    const topCellW = colW * 4 + spacing * 3
    const botCellW = colW * 2 + spacing
    const topSlot = makeSlot(startX, startY, topCellW)
    const row2Y = startY + topSlot.cellH + spacing
    const slots = [topSlot]
    for (let k = 0; k < Math.min(3, displayCount - 1); k++) {
      slots.push(makeSlot(startX + k * (botCellW + spacing), row2Y, botCellW))
    }
    const last = slots[slots.length - 1]
    return { slots, gridBlockH: last.cellY + last.cellH - startY }
  }

  if (layout === 'bento-i' || layout === 'bento-j' || layout === 'bento-k' || layout === 'grid' || layout === 'wide-2') {
    const cellW = (innerTrackW - spacing) / 2
    const coords =
      layout === 'bento-i'
        ? [[0, 0], [0, 1], [1, 1]]
        : layout === 'bento-j'
          ? [[0, 0], [1, 0], [0, 1]]
          : layout === 'bento-k'
            ? [[0, 0], [0, 1]]
            : null

    const sample = makeSlot(startX, startY, cellW)
    const slots = []
    let maxRow = 0
    for (let i = 0; i < displayCount; i++) {
      const [col, row] = coords ? (coords[i] || [i % 2, Math.floor(i / 2)]) : [i % 2, Math.floor(i / 2)]
      if (row > maxRow) maxRow = row
      slots.push(makeSlot(startX + col * (cellW + spacing), startY + row * (sample.cellH + spacing), cellW))
    }
    const rows = maxRow + 1
    return { slots, gridBlockH: rows * sample.cellH + Math.max(0, rows - 1) * spacing }
  }

  // 'wide-1' or 'strip'
  const cellW = innerTrackW
  const sample = makeSlot(startX, startY, cellW)
  const slots = []
  for (let i = 0; i < displayCount; i++) {
    slots.push(makeSlot(startX, startY + i * (sample.cellH + spacing), cellW))
  }
  return { slots, gridBlockH: displayCount * sample.cellH + Math.max(0, displayCount - 1) * spacing }
}
