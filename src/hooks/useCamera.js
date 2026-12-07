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

  const attachStream = useCallback(async (stream, fallbackFacing) => {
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
      await attachStream(nextStream, nextFacing)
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
      await attachStream(restored, prevFacing)
    } else {
      setError(true)
    }
    setSwitching(false)
    return { switched: false }
  }, [switching, facingMode, activeDeviceId, cameras, stopStream, acquireStream, attachStream])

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
  }
}
