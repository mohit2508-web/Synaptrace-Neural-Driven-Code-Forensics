import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Clock, Code, Loader, Sparkles } from 'lucide-react'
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
    if (score === null) return 'text-slate-500'
    if (score < 30) return 'text-emerald-300'
    if (score < 70) return 'text-amber-300'
    return 'text-rose-300'
  }

  const getTone = (score) => {
    if (score === null) return 'border-white/10 bg-white/5'
    if (score < 30) return 'border-emerald-400/20 bg-emerald-500/10'
    if (score < 70) return 'border-amber-400/20 bg-amber-500/10'
    return 'border-rose-400/20 bg-rose-500/10'
  }

  const getLabel = (score) => {
    if (score === null) return 'Processing'
    if (score < 30) return 'Human written'
    if (score < 70) return 'Hybrid'
    return 'AI generated'
  }

  const completedAnalyses = analyses.filter((analysis) => analysis.status === 'completed')
  const averageScore = completedAnalyses.length
    ? Math.round(
        completedAnalyses.reduce((total, analysis) => total + (analysis.result?.score || 0), 0) /
          completedAnalyses.length
      )
    : 0

  return (
    <div className="space-y-8">
      <section className="spotlight-panel">
        <div className="relative z-10 grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <div className="section-eyebrow mb-5">
              <Sparkles className="h-4 w-4" />
              Analysis archive
            </div>
            <h1 className="text-4xl font-bold text-white md:text-5xl">Track how each submission scored over time.</h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-300">
              Review past verdicts, monitor processing status, and reopen detailed reports whenever you need more context.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="stat-card">
              <p className="text-sm text-slate-400">Total analyses</p>
              <p className="mt-2 text-3xl font-semibold text-white">{pagination?.total || analyses.length}</p>
            </div>
            <div className="stat-card">
              <p className="text-sm text-slate-400">Completed</p>
              <p className="mt-2 text-3xl font-semibold text-white">{completedAnalyses.length}</p>
            </div>
            <div className="stat-card">
              <p className="text-sm text-slate-400">Average AI score</p>
              <p className="mt-2 text-3xl font-semibold text-white">{averageScore}%</p>
            </div>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="card flex h-72 items-center justify-center">
          <Loader className="h-8 w-8 animate-spin text-neural-purple" />
        </div>
      ) : analyses.length === 0 ? (
        <div className="card py-16 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-white/10 bg-white/5">
            <Code className="h-10 w-10 text-slate-600" />
          </div>
          <h2 className="mt-6 text-2xl font-semibold text-white">No analyses yet</h2>
          <p className="mx-auto mt-3 max-w-md text-slate-400">
            Your history will appear here after the first authenticity check runs.
          </p>
          <Link to="/dashboard" className="btn-primary mt-8">
            Go to analyzer
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {analyses.map((analysis) => (
              <Link
                key={analysis.id}
                to={`/results/${analysis.id}`}
                className="card group flex flex-col gap-5 p-5 transition-all duration-300 hover:border-neural-blue/20 hover:bg-slate-900/90 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border text-base font-semibold ${getTone(
                      analysis.result?.score ?? null
                    )}`}
                  >
                    {analysis.status === 'processing' ? (
                      <Loader className="h-6 w-6 animate-spin text-neural-purple" />
                    ) : analysis.status === 'failed' ? (
                      '!'
                    ) : (
                      Math.round(analysis.result?.score || 0)
                    )}
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="text-lg font-semibold text-white transition-colors group-hover:text-neural-cyan">
                        {analysis.fileName || 'Untitled snippet'}
                      </h3>
                      <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.2em] text-slate-400">
                        {analysis.language.toUpperCase()}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-slate-400">
                      <span className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        {new Date(analysis.createdAt).toLocaleDateString()}
                      </span>
                      {analysis.processingTime && <span>{analysis.processingTime}ms</span>}
                      <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.18em] text-slate-500">
                        {analysis.status}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 lg:justify-end">
                  {analysis.status === 'completed' ? (
                    <div className="text-left lg:text-right">
                      <p className={`text-base font-semibold ${getScoreColor(analysis.result?.score)}`}>
                        {getLabel(analysis.result?.score)}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {analysis.result?.score?.toFixed(0)}% AI confidence
                      </p>
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500">Open to inspect progress</p>
                  )}

                  <ArrowRight className="h-5 w-5 text-slate-600 transition-colors group-hover:text-neural-cyan" />
                </div>
              </Link>
            ))}
          </div>

          {pagination && pagination.pages > 1 && (
            <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
              <button
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page === 1}
                className="btn-secondary disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>
              <span className="text-sm text-slate-400">
                Page {page} of {pagination.pages}
              </span>
              <button
                onClick={() => setPage((current) => Math.min(pagination.pages, current + 1))}
                disabled={page === pagination.pages}
                className="btn-secondary disabled:cursor-not-allowed disabled:opacity-50"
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
