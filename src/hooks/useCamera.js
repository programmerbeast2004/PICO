import { useState, useEffect, useRef, useCallback } from 'react'

export function useCamera() {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const mountedRef = useRef(true)

  const [ready, setReady] = useState(false)
  const [error, setError] = useState(false)
  const [switching, setSwitching] = useState(false)
  const [facingMode, setFacingMode] = useState('user')
  const [cameras, setCameras] = useState([])
  const [activeDeviceId, setActiveDeviceId] = useState(null)
  const [supportsMultiFacing, setSupportsMultiFacing] = useState(false)
  const [wideAngle, setWideAngle] = useState(false)

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
  }, [])

  const refreshDevices = useCallback(async () => {
    if (!navigator.mediaDevices?.enumerateDevices) return []
    try {
      const all = await navigator.mediaDevices.enumerateDevices()
      const videoInputs = all.filter((d) => d.kind === 'videoinput')
      if (mountedRef.current) {
        setCameras(videoInputs)
      }
      return videoInputs
    } catch (_) {
      return []
    }
  }, [])

  const acquireStream = useCallback(async (constraintsList) => {
    for (const constraints of constraintsList) {
      try {
        const s = await navigator.mediaDevices.getUserMedia(constraints)
        if (s) return s
      } catch (_) {}
    }
    return null
  }, [])

  const attachStream = useCallback(async (stream, fallbackFacing, applyWide = false) => {
    if (!mountedRef.current) {
      stream.getTracks().forEach((t) => t.stop())
      return
    }
    streamRef.current = stream
    if (videoRef.current) {
      videoRef.current.srcObject = stream
      try {
        await videoRef.current.play()
      } catch (_) {}
    }

    const track = stream.getVideoTracks()[0]
    const settings = track?.getSettings?.() || {}
    const caps = track?.getCapabilities?.() || {}

    if (caps.zoom && typeof caps.zoom.min === 'number' && typeof caps.zoom.max === 'number' && caps.zoom.min < caps.zoom.max) {
      const targetZoom = applyWide
        ? caps.zoom.min
        : Math.max(caps.zoom.min, Math.min(caps.zoom.max, 1))
      try {
        await track.applyConstraints({ advanced: [{ zoom: targetZoom }] })
      } catch (_) {}
    }

    if (Array.isArray(caps.facingMode) && caps.facingMode.length > 1) {
      setSupportsMultiFacing(true)
    }

    if (settings.deviceId) {
      setActiveDeviceId(settings.deviceId)
    }

    if (settings.facingMode === 'user' || settings.facingMode === 'environment') {
      setFacingMode(settings.facingMode)
    } else if (fallbackFacing) {
      setFacingMode(fallbackFacing)
    }

    await refreshDevices()
    setError(false)
    setReady(true)
  }, [refreshDevices])

  useEffect(() => {
    mountedRef.current = true

    async function initCamera() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError(true)
        return
      }

      // Prioritize native high-res 4:3 sensor resolution first (avoids 16:9->4:3 double-crop loss), then Full HD / HD fallbacks
      const initialConstraints = [
        { video: { facingMode: 'user', width: { ideal: 2560, min: 1280 }, height: { ideal: 1920, min: 960 }, aspectRatio: { ideal: 4 / 3 } }, audio: false },
        { video: { facingMode: 'user', width: { ideal: 1920, min: 1280 }, height: { ideal: 1080, min: 720 } }, audio: false },
        { video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false },
        { video: { facingMode: 'user' }, audio: false },
        { video: { facingMode: 'environment', width: { ideal: 2560, min: 1280 }, height: { ideal: 1920, min: 960 }, aspectRatio: { ideal: 4 / 3 } }, audio: false },
        { video: { facingMode: 'environment', width: { ideal: 1920, min: 1280 }, height: { ideal: 1080, min: 720 } }, audio: false },
        { video: true, audio: false },
      ]

      const stream = await acquireStream(initialConstraints)
      if (!mountedRef.current) {
        stream?.getTracks().forEach((t) => t.stop())
        return
      }

      if (stream) {
        await attachStream(stream, 'user')
      } else {
        setError(true)
      }
    }

    initCamera()

    const handleDeviceChange = () => {
      refreshDevices()
    }
    navigator.mediaDevices?.addEventListener?.('devicechange', handleDeviceChange)

    return () => {
      mountedRef.current = false
      navigator.mediaDevices?.removeEventListener?.('devicechange', handleDeviceChange)
      stopStream()
    }
  }, [acquireStream, attachStream, refreshDevices, stopStream])

  const switchCamera = useCallback(async () => {
    if (switching || !navigator.mediaDevices?.getUserMedia) return { switched: false }
    setSwitching(true)

    const prevFacing = facingMode
    const prevDeviceId = activeDeviceId
    const nextFacing = prevFacing === 'user' ? 'environment' : 'user'

    // Stop active stream tracks first so mobile hardware releases the camera cleanly
    stopStream()

    // 1. Try explicit facingMode switch (mobile phones, tablets, 2-in-1 laptops)
    let nextStream = await acquireStream([
      { video: { facingMode: { exact: nextFacing }, width: { ideal: 2560, min: 1280 }, height: { ideal: 1920, min: 960 }, aspectRatio: { ideal: 4 / 3 } }, audio: false },
      { video: { facingMode: { exact: nextFacing }, width: { ideal: 1920, min: 1280 }, height: { ideal: 1080, min: 720 } }, audio: false },
      { video: { facingMode: { exact: nextFacing }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false },
      { video: { facingMode: { exact: nextFacing } }, audio: false },
    ])

    // 2. Fallback: cycle through enumerated videoinput devices (desktop multi-webcam or labeled rear lenses)
    if (!nextStream && cameras.length > 1) {
      const currentIdx = cameras.findIndex((c) => c.deviceId && c.deviceId === prevDeviceId)
      const ordered = currentIdx >= 0
        ? [...cameras.slice(currentIdx + 1), ...cameras.slice(0, currentIdx)]
        : cameras.filter((c) => c.deviceId !== prevDeviceId)

      for (const cam of ordered) {
        if (!cam.deviceId) continue
        nextStream = await acquireStream([
          { video: { deviceId: { exact: cam.deviceId }, width: { ideal: 2560, min: 1280 }, height: { ideal: 1920, min: 960 }, aspectRatio: { ideal: 4 / 3 } }, audio: false },
          { video: { deviceId: { exact: cam.deviceId }, width: { ideal: 1920, min: 1280 }, height: { ideal: 1080, min: 720 } }, audio: false },
          { video: { deviceId: { exact: cam.deviceId } }, audio: false },
        ])
        if (nextStream) break
      }
    }

    if (nextStream) {
      await attachStream(nextStream, nextFacing, wideAngle)
      setSwitching(false)
      return { switched: true, facingMode: nextFacing }
    }

    // Restore previous camera gracefully if device only permits one working feed
    const restoreConstraints = prevDeviceId
      ? [
          { video: { deviceId: { exact: prevDeviceId }, width: { ideal: 1920, min: 1280 }, height: { ideal: 1080, min: 720 } }, audio: false },
          { video: { deviceId: { exact: prevDeviceId } }, audio: false },
          { video: { facingMode: prevFacing }, audio: false },
          { video: true, audio: false },
        ]
      : [
          { video: { facingMode: prevFacing }, audio: false },
          { video: true, audio: false },
        ]

    const restored = await acquireStream(restoreConstraints)
    if (restored) {
      await attachStream(restored, prevFacing, wideAngle)
    } else {
      setError(true)
    }
    setSwitching(false)
    return { switched: false }
  }, [switching, facingMode, activeDeviceId, cameras, wideAngle, stopStream, acquireStream, attachStream])

  const toggleWideAngle = useCallback(async () => {
    if (switching || !navigator.mediaDevices?.getUserMedia) return
    const nextWide = !wideAngle
    setWideAngle(nextWide)

    const currentTrack = streamRef.current?.getVideoTracks?.()[0]
    const caps = currentTrack?.getCapabilities?.() || {}
    const hasOpticalZoom =
      caps.zoom &&
      typeof caps.zoom.min === 'number' &&
      typeof caps.zoom.max === 'number' &&
      caps.zoom.min < 1

    if (hasOpticalZoom) {
      const targetZoom = nextWide
        ? caps.zoom.min
        : Math.max(caps.zoom.min, Math.min(caps.zoom.max, 1))
      try {
        await currentTrack.applyConstraints({ advanced: [{ zoom: targetZoom }] })
        return
      } catch (_) {}
    }

    // Otherwise re-acquire with wide 16:9 sensor FOV (or ultrawide rear lens if present) vs standard 4:3
    setSwitching(true)
    const prevFacing = facingMode
    const prevDeviceId = activeDeviceId
    const ultraCam = nextWide && prevFacing === 'environment'
      ? cameras.find((c) => /ultra|0\.5|wide/i.test(c.label || '') && c.deviceId)
      : null

    stopStream()

    const targetAspect = nextWide ? 16 / 9 : 4 / 3
    const constraintsList = []
    if (ultraCam?.deviceId) {
      constraintsList.push(
        { video: { deviceId: { exact: ultraCam.deviceId }, width: { ideal: 2560, min: 1280 }, height: { ideal: 1440, min: 720 }, aspectRatio: { ideal: targetAspect } }, audio: false },
        { video: { deviceId: { exact: ultraCam.deviceId } }, audio: false }
      )
    }
    if (prevDeviceId && !ultraCam) {
      constraintsList.push(
        { video: { deviceId: { exact: prevDeviceId }, width: { ideal: 2560, min: 1280 }, height: { ideal: nextWide ? 1440 : 1920, min: 720 }, aspectRatio: { ideal: targetAspect } }, audio: false },
        { video: { deviceId: { exact: prevDeviceId }, width: { ideal: 1920, min: 1280 }, height: { ideal: 1080, min: 720 } }, audio: false },
        { video: { deviceId: { exact: prevDeviceId } }, audio: false }
      )
    }
    constraintsList.push(
      { video: { facingMode: prevFacing, width: { ideal: 1920, min: 1280 }, height: { ideal: nextWide ? 1080 : 1440, min: 720 }, aspectRatio: { ideal: targetAspect } }, audio: false },
      { video: { facingMode: prevFacing }, audio: false },
      { video: true, audio: false }
    )

    const nextStream = await acquireStream(constraintsList)
    if (nextStream) {
      await attachStream(nextStream, prevFacing, nextWide)
    } else {
      setError(true)
    }
    setSwitching(false)
  }, [switching, wideAngle, facingMode, activeDeviceId, cameras, stopStream, acquireStream, attachStream])

  const canSwitchCamera = cameras.length > 1 || supportsMultiFacing

  return {
    videoRef,
    ready,
    error,
    switching,
    facingMode,
    cameras,
    canSwitchCamera,
    switchCamera,
    wideAngle,
    toggleWideAngle,
  }
}
