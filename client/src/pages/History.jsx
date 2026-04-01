import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Clock, Code, ArrowRight, Loader } from 'lucide-react'
import { analyzeService } from '../services/api'

export default function History() {
  const [analyses, setAnalyses] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState(null)

  useEffect(() => {
    fetchHistory()
  }, [page])

  const fetchHistory = async () => {
    try {
      setLoading(true)
      const response = await analyzeService.getHistory(page, 10)
      setAnalyses(response.data.analyses)
      setPagination(response.data.pagination)
    } catch (error) {
      console.error('Failed to fetch history:', error)
    } finally {
      setLoading(false)
    }
  }

  const getScoreColor = (score) => {
    if (score === null) return 'text-gray-500'
    if (score < 30) return 'text-green-500'
    if (score < 70) return 'text-amber-500'
    return 'text-red-500'
  }

  const getLabel = (score) => {
    if (score === null) return 'Processing'
    if (score < 30) return 'Human Written'
    if (score < 70) return 'Hybrid'
    return 'AI Generated'
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Analysis History</h1>
        <p className="text-gray-400 mt-1">View your past code analysis results</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <Loader className="w-8 h-8 text-neural-purple animate-spin" />
        </div>
      ) : analyses.length === 0 ? (
        <div className="card text-center py-16">
          <Code className="w-16 h-16 text-gray-700 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-300 mb-2">No analyses yet</h3>
          <p className="text-gray-500 mb-6">Start by analyzing your first code snippet</p>
          <Link to="/dashboard" className="btn-primary inline-flex items-center gap-2">
            Go to Analyzer <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {analyses.map((analysis) => (
              <Link
                key={analysis.id}
                to={`/results/${analysis.id}`}
                className="card flex items-center justify-between hover:border-neural-purple/50 transition-all duration-200 group"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold ${
                    analysis.status === 'completed' 
                      ? 'bg-gray-800 text-white' 
                      : analysis.status === 'failed'
                      ? 'bg-red-500/20 text-red-500'
                      : 'bg-neural-purple/20 text-neural-purple'
                  }`}>
                    {analysis.status === 'processing' ? (
                      <Loader className="w-6 h-6 animate-spin" />
                    ) : analysis.status === 'failed' ? (
                      '!'
                    ) : (
                      Math.round(analysis.result?.score || 0)
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold text-white group-hover:text-neural-purple transition-colors">
                        {analysis.fileName || 'Untitled'}
                      </h3>
                      <span className="px-2 py-0.5 bg-gray-800 rounded text-xs text-gray-400">
                        {analysis.language.toUpperCase()}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 mt-1 text-sm text-gray-400">
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {new Date(analysis.createdAt).toLocaleDateString()}
                      </span>
                      {analysis.processingTime && (
                        <span>{analysis.processingTime}ms</span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  {analysis.status === 'completed' && (
                    <div className="text-right">
                      <p className={`font-semibold ${getScoreColor(analysis.result?.score)}`}>
                        {getLabel(analysis.result?.score)}
                      </p>
                      <p className="text-sm text-gray-500">
                        {analysis.result?.score?.toFixed(0)}% AI
                      </p>
                    </div>
                  )}
                  <ArrowRight className="w-5 h-5 text-gray-600 group-hover:text-neural-purple transition-colors" />
                </div>
              </Link>
            ))}
          </div>

          {pagination && pagination.pages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 bg-gray-800 text-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-700 transition-colors"
              >
                Previous
              </button>
              <span className="px-4 py-2 text-gray-400">
                Page {page} of {pagination.pages}
              </span>
              <button
                onClick={() => setPage(p => Math.min(pagination.pages, p + 1))}
                disabled={page === pagination.pages}
                className="px-4 py-2 bg-gray-800 text-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-700 transition-colors"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
