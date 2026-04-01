import { useState, useEffect, useCallback } from 'react'
import { analyzeService } from '../services/api'

export const useAnalysis = (analysisId) => {
  const [status, setStatus] = useState('pending')
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchStatus = useCallback(async () => {
    if (!analysisId) return

    try {
      const response = await analyzeService.getStatus(analysisId)
      const { status: newStatus, progress: newProgress, result: newResult } = response.data

      setStatus(newStatus)
      setProgress(newProgress)
      
      if (newResult) {
        setResult(newResult)
      }

      if (newStatus === 'completed' || newStatus === 'failed') {
        setLoading(false)
        return true
      }

      return false
    } catch (err) {
      setError(err.message)
      setLoading(false)
      return true
    }
  }, [analysisId])

  useEffect(() => {
    if (!analysisId) return

    fetchStatus()
    setLoading(true)

    const interval = setInterval(async () => {
      const done = await fetchStatus()
      if (done) {
        clearInterval(interval)
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [analysisId, fetchStatus])

  return { status, progress, result, error, loading, refetch: fetchStatus }
}

export const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => {
      clearTimeout(handler)
    }
  }, [value, delay])

  return debouncedValue
}
