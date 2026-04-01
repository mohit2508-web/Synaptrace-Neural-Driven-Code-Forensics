import { createContext, useContext, useEffect, useState } from 'react'
import { io } from 'socket.io-client'
import { useAuth } from './AuthContext'

const SocketContext = createContext()

export const useSocket = () => {
  const context = useContext(SocketContext)
  if (!context) {
    throw new Error('useSocket must be used within SocketProvider')
  }
  return context
}

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null)
  const { user, token } = useAuth()

  useEffect(() => {
    if (user && token) {
      const wsUrl = (import.meta.env.VITE_WS_URL || 'http://localhost:3001').replace(/\/$/, '')
      const newSocket = io(`${wsUrl}`, {
        transports: ['websocket', 'polling'],
        auth: { token },
        path: '/socket.io',
        autoConnect: true,
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000
      })

      newSocket.on('connect', () => {
        console.log('Socket connected')
      })

      newSocket.on('disconnect', () => {
        console.log('Socket disconnected')
      })

      newSocket.on('error', (error) => {
        console.error('Socket error:', error)
      })

      setSocket(newSocket)

      return () => {
        newSocket.close()
      }
    }
  }, [user, token])

  const joinAnalysis = (analysisId) => {
    if (socket) {
      socket.emit('join_analysis', analysisId)
    }
  }

  const leaveAnalysis = (analysisId) => {
    if (socket) {
      socket.emit('leave_analysis', analysisId)
    }
  }

  const onAnalysisProgress = (callback) => {
    if (socket) {
      socket.on('analysis_progress', callback)
    }
  }

  const onAnalysisComplete = (callback) => {
    if (socket) {
      socket.on('analysis_complete', callback)
    }
  }

  const onAnalysisError = (callback) => {
    if (socket) {
      socket.on('analysis_error', callback)
    }
  }

  const value = {
    socket,
    joinAnalysis,
    leaveAnalysis,
    onAnalysisProgress,
    onAnalysisComplete,
    onAnalysisError
  }

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  )
}
