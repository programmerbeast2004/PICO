import { useState, useEffect, useRef } from 'react'

export function useCamera() {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState(false)

  useEffect(() => {
    let mounted = true

    async function initCamera() {
      // Prioritize Full HD (1080p), then 720p, then native hardware maximum
      const constraintsList = [
        { video: { facingMode: 'user', width: { ideal: 1920, min: 1280 }, height: { ideal: 1080, min: 720 } }, audio: false },
        { video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false },
        { video: { facingMode: 'user' }, audio: false },
        { video: true, audio: false },
      ]

      let stream = null
      for (const constraints of constraintsList) {
        try {
          stream = await navigator.mediaDevices.getUserMedia(constraints)
          if (stream) break
        } catch (_) {}
      }

      if (!mounted) {
        stream?.getTracks().forEach(t => t.stop())
        return
      }

      if (stream) {
        streamRef.current = stream
        if (videoRef.current) {
          videoRef.current.srcObject = stream
        }
        setReady(true)
      } else {
        setError(true)
      }
    }

    if (navigator.mediaDevices?.getUserMedia) {
      initCamera()
    } else {
      setError(true)
    }

    return () => {
      mounted = false
      streamRef.current?.getTracks().forEach(t => t.stop())
    }
  }, [])

  return { videoRef, ready, error }
}
