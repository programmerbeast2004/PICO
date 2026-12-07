import { useEffect, useRef, useState } from 'react'

/**
 * Realistic, physics-driven Golden Butterfly with articulated 3D wing flapping,
 * full-page curving flight exploration, and natural perching on the tip of "y" in the tagline.
 */
export default function GoldenButterfly({ containerRef, perchRef }) {
  const butterflyRef = useRef(null)
  const leftWingRef = useRef(null)
  const rightWingRef = useRef(null)
  const shadowRef = useRef(null)
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!mq) return
    setReducedMotion(mq.matches)
    const onChange = (e) => setReducedMotion(e.matches)
    mq.addEventListener?.('change', onChange)
    return () => mq.removeEventListener?.('change', onChange)
  }, [])

  // Compute live coordinates of the upper-right tip of "y" relative to containerRef
  const getPerchPoint = () => {
    const container = containerRef?.current
    const target = perchRef?.current
    if (!container || !target) return null
    const cRect = container.getBoundingClientRect()
    const tRect = target.getBoundingClientRect()
    if (!cRect.width || !tRect.width) return null
    return {
      x: tRect.left - cRect.left + tRect.width * 0.82 + 2,
      y: tRect.top - cRect.top + tRect.height * 0.28 - 13,
    }
  }

  // Static perched fallback when prefers-reduced-motion is active
  useEffect(() => {
    if (!reducedMotion) return
    const placeAtPerch = () => {
      const pt = getPerchPoint()
      if (!butterflyRef.current) return
      if (pt) {
        butterflyRef.current.style.transform =
          `translate3d(${pt.x.toFixed(1)}px, ${pt.y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(-20deg)`
      }
    }
    placeAtPerch()
    window.addEventListener('resize', placeAtPerch)
    return () => window.removeEventListener('resize', placeAtPerch)
  })

  useEffect(() => {
    if (reducedMotion) return

    let rafId = null
    let lastTs = performance.now()

    const getBounds = () => {
      const rect = containerRef?.current?.getBoundingClientRect()
      const w = rect?.width || window.innerWidth
      const h = rect?.height || Math.max(window.innerHeight - 80, 520)
      return { w, h }
    }

    const { w: initW, h: initH } = getBounds()

    // Physics + roam/perch state
    const state = {
      mode: 'roam', // 'roam' | 'approach' | 'perched'
      x: initW * 0.16,
      y: initH * 0.62,
      vx: 44,
      vy: -26,
      heading: 38,
      targetX: initW * 0.78,
      targetY: initH * 0.72,
      nextRetargetAt: 0,
      perchAt: performance.now() + 7000, // Roam full page first, then land on "y"
      perchUntil: 0,
      flapPhase: 0,
      glideUntil: 0,
      quadrantIdx: 0,
    }

    const pickNewTarget = (now, avoidX, avoidY) => {
      const { w, h } = getBounds()
      const padX = Math.max(36, w * 0.06)
      const padY = Math.max(36, h * 0.07)

      // Cycle across broad zones so the butterfly genuinely explores the whole page
      const zones = [
        { minX: 0.58, maxX: 0.92, minY: 0.52, maxY: 0.88 }, // Lower-right (camera & table)
        { minX: 0.08, maxX: 0.42, minY: 0.54, maxY: 0.86 }, // Lower-left (wooden table & daisies)
        { minX: 0.1,  maxX: 0.45, minY: 0.1,  maxY: 0.44 }, // Upper-left (cherry blossom canopy)
        { minX: 0.56, maxX: 0.9,  minY: 0.14, maxY: 0.46 }, // Upper-right (warm bokeh & tagline)
      ]
      const z = zones[state.quadrantIdx % zones.length]
      state.quadrantIdx += 1

      let nx = Math.max(padX, Math.min(w - padX, w * (z.minX + Math.random() * (z.maxX - z.minX))))
      let ny = Math.max(padY, Math.min(h - padY, h * (z.minY + Math.random() * (z.maxY - z.minY))))

      if (avoidX !== undefined && Math.hypot(nx - avoidX, ny - avoidY) < 150) {
        nx = state.x < w / 2 ? w * 0.78 : w * 0.22
        ny = state.y < h / 2 ? h * 0.76 : h * 0.26
      }

      state.targetX = nx
      state.targetY = ny
      state.nextRetargetAt = now + 2400 + Math.random() * 2200

      if (Math.random() < 0.35) {
        state.glideUntil = now + 450 + Math.random() * 500
      }
    }

    // Gentle startled flutter away if pointer moves close
    const onPointerMove = (e) => {
      const el = containerRef?.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const px = e.clientX - rect.left
      const py = e.clientY - rect.top
      const dist = Math.hypot(px - state.x, py - state.y)
      if (dist < 64) {
        const now = performance.now()
        state.mode = 'roam'
        state.perchAt = now + 7500 + Math.random() * 3500
        state.glideUntil = 0
        pickNewTarget(now, px, py)
        const angle = Math.atan2(state.y - py, state.x - px)
        state.vx += Math.cos(angle) * 75
        state.vy += Math.sin(angle) * 75
      }
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000)
      lastTs = now

      const { w, h } = getBounds()
      const perchPt = getPerchPoint()

      // Phase transitions: roam full page -> approach tip of "y" -> rest on "y" -> launch back out
      if (state.mode === 'roam' && now >= state.perchAt && perchPt) {
        state.mode = 'approach'
        state.glideUntil = 0
      } else if (state.mode === 'perched') {
        if (perchPt) {
          state.x += (perchPt.x - state.x) * Math.min(1, dt * 10)
          state.y += (perchPt.y - state.y) * Math.min(1, dt * 10)
        }
        // Gently tilt to sit naturally on the right serif tip of "y"
        const restAngle = -20
        const diff = ((restAngle - state.heading + 540) % 360) - 180
        state.heading += diff * Math.min(1, dt * 6)

        // Slow, peaceful resting wing flex while perched
        state.flapPhase += dt * 3.1
        const flapAngle = 30 + Math.sin(state.flapPhase) * 11

        if (butterflyRef.current) {
          butterflyRef.current.style.transform =
            `translate3d(${state.x.toFixed(1)}px, ${state.y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${state.heading.toFixed(1)}deg) scale(0.96)`
        }
        if (leftWingRef.current) {
          leftWingRef.current.style.transform = `perspective(240px) rotateY(${flapAngle.toFixed(1)}deg)`
        }
        if (rightWingRef.current) {
          rightWingRef.current.style.transform = `perspective(240px) rotateY(${(-flapAngle).toFixed(1)}deg)`
        }
        if (shadowRef.current) {
          const wingSpanScale = 1 - (flapAngle / 100) * 0.45
          shadowRef.current.style.transform = `translate3d(6px, 10px, 0) scaleX(${wingSpanScale.toFixed(2)})`
        }

        rafId = requestAnimationFrame(tick)
        return
      }

      if (state.mode === 'approach') {
        if (!perchPt) {
          state.mode = 'roam'
          state.perchAt = now + 4000
        } else {
          state.targetX = perchPt.x
          state.targetY = perchPt.y
        }
      } else {
        const distToTarget = Math.hypot(state.targetX - state.x, state.targetY - state.y)
        if (now > state.nextRetargetAt || distToTarget < 34) {
          pickNewTarget(now)
        }
      }

      // Smooth organic steering toward target
      const dx = state.targetX - state.x
      const dy = state.targetY - state.y
      const dist = Math.hypot(dx, dy)
      const desiredAngle = Math.atan2(dy, dx)

      if (state.mode === 'approach' && dist < 12) {
        state.mode = 'perched'
        state.vx = 0
        state.vy = 0
        rafId = requestAnimationFrame(tick)
        return
      }

      const wanderAmp = state.mode === 'approach' ? Math.min(0.28, dist / 240) : 0.35
      const wander = Math.sin(now * 0.0024) * 0.65 + Math.cos(now * 0.0041) * 0.35
      const accel = state.mode === 'approach' ? 165 : 145
      state.vx += (Math.cos(desiredAngle + wander * wanderAmp) * accel) * dt
      state.vy += (Math.sin(desiredAngle + wander * wanderAmp) * accel) * dt

      // Air drag & speed limits (soften smoothly when landing onto "y")
      const drag = Math.pow(state.mode === 'approach' && dist < 95 ? 0.14 : 0.28, dt)
      state.vx *= drag
      state.vy *= drag

      const speed = Math.hypot(state.vx, state.vy)
      const maxSpeed = state.mode === 'approach' ? Math.max(46, Math.min(138, dist * 1.35)) : 142
      const minSpeed = state.mode === 'approach' ? 22 : 34
      if (speed > maxSpeed) {
        state.vx = (state.vx / speed) * maxSpeed
        state.vy = (state.vy / speed) * maxSpeed
      } else if (speed < minSpeed && speed > 0.01) {
        state.vx = (state.vx / speed) * minSpeed
        state.vy = (state.vy / speed) * minSpeed
      }

      // Wingbeat frequency couples naturally to flight speed & landing hover
      const isGliding = state.mode === 'roam' && now < state.glideUntil
      const flapFreq = isGliding
        ? 2.6
        : state.mode === 'approach' && dist < 90
          ? 18
          : 11.5 + (speed / 142) * 9.5
      state.flapPhase += dt * flapFreq

      // Subtle up/down lift oscillation synchronized with wing downstroke
      const wingWave = Math.sin(state.flapPhase)
      const liftAmp = state.mode === 'approach' && dist < 70 ? 5 : 16
      const verticalLift = wingWave * liftAmp

      state.x += state.vx * dt
      state.y += (state.vy - verticalLift * 0.35) * dt

      // Keep safely inside full-page margins during free roam
      if (state.mode === 'roam') {
        const margin = 28
        if (state.x < margin) { state.x = margin; state.vx = Math.abs(state.vx) + 18 }
        if (state.x > w - margin) { state.x = w - margin; state.vx = -Math.abs(state.vx) - 18 }
        if (state.y < margin) { state.y = margin; state.vy = Math.abs(state.vy) + 18 }
        if (state.y > h - margin) { state.y = h - margin; state.vy = -Math.abs(state.vy) - 18 }
      }

      // Smoothly bank head toward velocity direction
      const targetDeg = (Math.atan2(state.vy, state.vx) * 180) / Math.PI + 90
      const diff = ((targetDeg - state.heading + 540) % 360) - 180
      state.heading += diff * Math.min(1, dt * 6.5)

      // Subtle depth illusion as butterfly climbs/dips
      const depthScale = state.mode === 'approach' ? 0.96 : 0.94 + Math.sin(now * 0.0013) * 0.09
      const flapAngle = isGliding
        ? 22 + Math.sin(state.flapPhase) * 8
        : 38 + Math.sin(state.flapPhase) * 34

      if (butterflyRef.current) {
        butterflyRef.current.style.transform =
          `translate3d(${state.x.toFixed(1)}px, ${state.y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${state.heading.toFixed(1)}deg) scale(${depthScale.toFixed(3)})`
      }
      if (leftWingRef.current) {
        leftWingRef.current.style.transform = `perspective(240px) rotateY(${flapAngle.toFixed(1)}deg)`
      }
      if (rightWingRef.current) {
        rightWingRef.current.style.transform = `perspective(240px) rotateY(${(-flapAngle).toFixed(1)}deg)`
      }
      if (shadowRef.current) {
        const wingSpanScale = 1 - (flapAngle / 100) * 0.48
        shadowRef.current.style.transform = `translate3d(14px, 24px, 0) scaleX(${wingSpanScale.toFixed(2)})`
      }

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('pointermove', onPointerMove)
    }
  }, [containerRef, perchRef, reducedMotion])

  return (
    <div
      ref={butterflyRef}
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-0 z-30 will-change-transform"
    >
      {/* Soft natural drop shadow drifting beneath */}
      <div
        ref={shadowRef}
        className="absolute inset-0 rounded-full opacity-25 blur-[4px] bg-black/70 pointer-events-none"
        style={{ width: 42, height: 28, margin: 'auto' }}
      />

      <div className="relative flex items-center justify-center w-[68px] h-[60px]">
        {/* Left Wing (Pivots at right/thorax edge) */}
        <svg
          ref={leftWingRef}
          viewBox="0 0 60 110"
          width="32"
          height="58"
          className="origin-right -mr-[2px] will-change-transform"
          style={{ filter: 'drop-shadow(0 2px 3px rgba(120,53,15,0.28))' }}
        >
          <defs>
            <linearGradient id="goldLeftFore" x1="1" y1="0.2" x2="0" y2="0.8">
              <stop offset="0%" stopColor="#FFF7D6" />
              <stop offset="35%" stopColor="#FCD34D" />
              <stop offset="72%" stopColor="#F59E0B" />
              <stop offset="94%" stopColor="#92400E" />
              <stop offset="100%" stopColor="#451A03" />
            </linearGradient>
            <linearGradient id="goldLeftHind" x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="55%" stopColor="#F59E0B" />
              <stop offset="90%" stopColor="#B45309" />
              <stop offset="100%" stopColor="#451A03" />
            </linearGradient>
          </defs>

          {/* Upper Forewing */}
          <path
            d="M59,48 C46,18 24,4 8,10 C1,13 2,34 10,48 C17,58 36,60 59,53 Z"
            fill="url(#goldLeftFore)"
            stroke="#451A03"
            strokeWidth="1.8"
          />
          {/* Lower Hindwing */}
          <path
            d="M59,54 C40,56 18,62 12,74 C7,85 16,102 30,104 C43,106 55,86 59,64 Z"
            fill="url(#goldLeftHind)"
            stroke="#451A03"
            strokeWidth="1.8"
          />
          {/* Delicate Wing Veins */}
          <g stroke="#78350F" strokeWidth="1.15" strokeLinecap="round" fill="none" opacity="0.65">
            <path d="M56,48 C42,32 28,20 12,14" />
            <path d="M56,50 C39,40 24,33 9,28" />
            <path d="M56,52 C38,48 24,46 12,44" />
            <path d="M56,58 C42,66 28,74 17,84" />
            <path d="M56,60 C46,74 37,88 30,98" />
          </g>
          {/* Golden Iridescent Shimmer + Cream Edge Spots */}
          <ellipse cx="32" cy="34" rx="10" ry="5" fill="#FFFFFF" opacity="0.22" transform="rotate(-24 32 34)" />
          <g fill="#FFFBEB" opacity="0.88">
            <circle cx="9" cy="17" r="2" />
            <circle cx="8" cy="28" r="1.8" />
            <circle cx="11" cy="39" r="1.7" />
            <circle cx="16" cy="82" r="1.8" />
            <circle cx="24" cy="95" r="2" />
          </g>
        </svg>

        {/* Center Thorax, Abdomen & Antennae */}
        <svg
          viewBox="0 0 20 90"
          width="11"
          height="50"
          className="relative z-10 -mx-[4px] shrink-0"
        >
          {/* Antennae */}
          <path d="M9,22 C6,13 3,8 1.5,5" stroke="#291406" strokeWidth="1.3" fill="none" strokeLinecap="round" />
          <path d="M11,22 C14,13 17,8 18.5,5" stroke="#291406" strokeWidth="1.3" fill="none" strokeLinecap="round" />
          <circle cx="1.5" cy="5" r="1.2" fill="#451A03" />
          <circle cx="18.5" cy="5" r="1.2" fill="#451A03" />
          {/* Head */}
          <circle cx="10" cy="24" r="3.4" fill="#291406" />
          {/* Thorax */}
          <ellipse cx="10" cy="35" rx="3.8" ry="8" fill="#451A03" />
          {/* Segmented Abdomen */}
          <path d="M7.5,43 C7,58 8,74 10,82 C12,74 13,58 12.5,43 Z" fill="#291406" />
          <ellipse cx="10" cy="34" rx="1.6" ry="4.5" fill="#F59E0B" opacity="0.45" />
        </svg>

        {/* Right Wing (Mirrored, Pivots at left/thorax edge) */}
        <svg
          ref={rightWingRef}
          viewBox="0 0 60 110"
          width="32"
          height="58"
          className="origin-left -ml-[2px] will-change-transform"
          style={{ filter: 'drop-shadow(0 2px 3px rgba(120,53,15,0.28))' }}
        >
          <defs>
            <linearGradient id="goldRightFore" x1="0" y1="0.2" x2="1" y2="0.8">
              <stop offset="0%" stopColor="#FFF7D6" />
              <stop offset="35%" stopColor="#FCD34D" />
              <stop offset="72%" stopColor="#F59E0B" />
              <stop offset="94%" stopColor="#92400E" />
              <stop offset="100%" stopColor="#451A03" />
            </linearGradient>
            <linearGradient id="goldRightHind" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="55%" stopColor="#F59E0B" />
              <stop offset="90%" stopColor="#B45309" />
              <stop offset="100%" stopColor="#451A03" />
            </linearGradient>
          </defs>

          <g transform="scale(-1, 1) translate(-60, 0)">
            {/* Upper Forewing */}
            <path
              d="M59,48 C46,18 24,4 8,10 C1,13 2,34 10,48 C17,58 36,60 59,53 Z"
              fill="url(#goldRightFore)"
              stroke="#451A03"
              strokeWidth="1.8"
            />
            {/* Lower Hindwing */}
            <path
              d="M59,54 C40,56 18,62 12,74 C7,85 16,102 30,104 C43,106 55,86 59,64 Z"
              fill="url(#goldRightHind)"
              stroke="#451A03"
              strokeWidth="1.8"
            />
            {/* Delicate Wing Veins */}
            <g stroke="#78350F" strokeWidth="1.15" strokeLinecap="round" fill="none" opacity="0.65">
              <path d="M56,48 C42,32 28,20 12,14" />
              <path d="M56,50 C39,40 24,33 9,28" />
              <path d="M56,52 C38,48 24,46 12,44" />
              <path d="M56,58 C42,66 28,74 17,84" />
              <path d="M56,60 C46,74 37,88 30,98" />
            </g>
            {/* Golden Shimmer + Cream Edge Spots */}
            <ellipse cx="32" cy="34" rx="10" ry="5" fill="#FFFFFF" opacity="0.22" transform="rotate(-24 32 34)" />
            <g fill="#FFFBEB" opacity="0.88">
              <circle cx="9" cy="17" r="2" />
              <circle cx="8" cy="28" r="1.8" />
              <circle cx="11" cy="39" r="1.7" />
              <circle cx="16" cy="82" r="1.8" />
              <circle cx="24" cy="95" r="2" />
            </g>
          </g>
        </svg>
      </div>
    </div>
  )
}
