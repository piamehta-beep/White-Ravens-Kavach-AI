import { useState, useEffect } from 'react'
import { checkBackendHealth } from '../services/api'

export function useBackendStatus() {
  const [isOnline, setIsOnline] = useState<boolean | null>(null)

  useEffect(() => {
    let mounted = true

    const check = async () => {
      try {
        await checkBackendHealth()
        if (mounted) setIsOnline(true)
      } catch {
        if (mounted) setIsOnline(false)
      }
    }

    check()
    const interval = setInterval(check, 30000)

    return () => {
      mounted = false
      clearInterval(interval)
    }
  }, [])

  return { isOnline }
}
