import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json'
  }
})

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export const analyzeService = {
  submit: async (code, language, fileName = null) => {
    const response = await api.post('/analyze', { code, language, fileName })
    return response.data
  },
  
  getResult: async (id) => {
    const response = await api.get(`/analyze/${id}`)
    return response.data
  },
  
  getStatus: async (id) => {
    const response = await api.get(`/analyze/${id}/status`)
    return response.data
  },
  
  getHistory: async (page = 1, limit = 10) => {
    const response = await api.get('/analyze/history', { params: { page, limit } })
    return response.data
  }
}

export default api
