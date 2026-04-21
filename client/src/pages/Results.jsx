import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  Activity,
  ArrowLeft,
  Brain,
  Clock,
  Code,
  Loader,
  Sparkles
} from 'lucide-react'
import { analyzeService } from '../services/api'
import { Chart as ChartJS, ArcElement, Tooltip, Legend, RadialLinearScale } from 'chart.js'
import { Doughnut } from 'react-chartjs-2'

ChartJS.register(ArcElement, Tooltip, Legend, RadialLinearScale)

const BREAKDOWN_ITEMS = [
  { key: 'ast', name: 'AST analysis', icon: Code, color: 'text-neural-purple', bar: 'bg-neural-purple' },
  { key: 'stylometry', name: 'Stylometry', icon: Activity, color: 'text-neural-blue', bar: 'bg-neural-blue' },
  { key: 'perplexity', name: 'Perplexity', icon: Brain, color: 'text-neural-cyan', bar: 'bg-neural-cyan' },
  { key: 'behavior', name: 'Behavior', icon: Clock, color: 'text-neural-pink', bar: 'bg-neural-pink' }
]

export default function Results() {
  const { id } = useParams()
  const [result, setResult] = useState(null)
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchResult()
  }, [id])

  const fetchResult = async () => {
    try {
      const response = await analyzeService.getResult(id)
      setAnalysis(response.data.analysis)
      setResult(response.data.analysis.result)
    } catch (error) {
      console.error('Failed to fetch result:', error)
    } finally {
      setLoading(false)
    }
  }

  const getVerdict = (score) => {
    if (score < 40) {
      return {
        title: 'Human-leaning code signature',
        copy: 'The structural and stylistic signals lean closer to typical human-authored code.',
        tone: 'border-emerald-400/20 bg-emerald-500/10 text-emerald-200'
      }
    }

    if (score >= 70) {
      return {
        title: 'AI-leaning code signature',
        copy: 'Multiple layers align with generated-code behavior strongly enough to raise confidence.',
        tone: 'border-rose-400/20 bg-rose-500/10 text-rose-200'
      }
    }

    return {
      title: 'Mixed authorship signal',
      copy: 'The result suggests blended patterns that may come from heavy assistance or iterative editing.',
      tone: 'border-amber-400/20 bg-amber-500/10 text-amber-200'
    }
  }

  if (loading) {
    return (
      <div className="card flex h-96 items-center justify-center">
        <Loader className="h-8 w-8 animate-spin text-neural-purple" />
      </div>
    )
  }

  if (!result || !analysis) {
    return (
      <div className="card py-20 text-center">
        <p className="text-slate-400">Result not found.</p>
        <Link to="/dashboard" className="mt-3 inline-block text-neural-cyan hover:text-cyan-300">
          Go back to analyzer
        </Link>
      </div>
    )
  }

  const verdict = getVerdict(result.score)
  const breakdownEntries = BREAKDOWN_ITEMS.map((item) => ({
    ...item,
    value: result.breakdown?.[item.key] || 0
  }))

  const chartData = {
    labels: breakdownEntries.map((item) => item.name),
    datasets: [
      {
        data: breakdownEntries.map((item) => item.value),
        backgroundColor: [
          'rgba(139, 92, 246, 0.82)',
          'rgba(59, 130, 246, 0.82)',
          'rgba(34, 211, 238, 0.82)',
          'rgba(236, 72, 153, 0.82)'
        ],
        borderColor: 'rgba(15, 23, 42, 0.9)',
        borderWidth: 4
      }
    ]
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#94a3b8',
          padding: 18,
          font: { size: 12 }
        }
      }
    },
    cutout: '68%'
  }

  return (
    <div className="space-y-8">
      <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm text-slate-400 transition-colors hover:text-white">
        <ArrowLeft className="h-4 w-4" />
        Back to analyzer
      </Link>

      <section className="spotlight-panel">
        <div className="relative z-10 grid gap-8 lg:grid-cols-[1.08fr_0.92fr]">
          <div>
            <div className="section-eyebrow mb-5">
              <Sparkles className="h-4 w-4" />
              Analysis verdict
            </div>
            <h1 className="text-4xl font-bold text-white md:text-5xl">{verdict.title}</h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-300">{verdict.copy}</p>

            <div className={`mt-8 inline-flex rounded-full border px-4 py-2 text-sm font-medium ${verdict.tone}`}>
              {result.label}
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="stat-card">
                <p className="text-sm text-slate-400">AI confidence</p>
                <p className="mt-2 text-3xl font-semibold text-white">{Math.round(result.score)}%</p>
              </div>
              <div className="stat-card">
                <p className="text-sm text-slate-400">Language</p>
                <p className="mt-2 text-3xl font-semibold text-white">{analysis.language.toUpperCase()}</p>
              </div>
              <div className="stat-card">
                <p className="text-sm text-slate-400">Processing time</p>
                <p className="mt-2 text-3xl font-semibold text-white">{analysis.processingTime}ms</p>
              </div>
            </div>
          </div>

          <div className="card border border-white/10 bg-slate-950/60">
            <div className="flex items-center justify-between">
              <span className="text-sm uppercase tracking-[0.26em] text-slate-500">Confidence meter</span>
              <span className="text-sm font-medium text-slate-300">{Math.round(result.score)} / 100</span>
            </div>

            <div className="mt-6 h-5 overflow-hidden rounded-full bg-slate-900">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-500"
                style={{ width: `${result.score}%` }}
              />
            </div>

            <div className="mt-3 flex justify-between text-xs uppercase tracking-[0.22em] text-slate-500">
              <span>Human</span>
              <span>AI</span>
            </div>

            <div className="mt-8 rounded-[28px] border border-white/10 bg-white/5 p-5">
              <div className="h-[18rem]">
                <Doughnut data={chartData} options={chartOptions} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.45fr_0.85fr]">
        <div className="space-y-6">
          <section className="card">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-semibold text-white">Layer breakdown</h2>
                <p className="mt-2 text-slate-400">Each signal contributes differently to the final authenticity score.</p>
              </div>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.2em] text-slate-400">
                {analysis.language.toUpperCase()}
              </span>
            </div>

            <div className="space-y-4">
              {breakdownEntries.map((item) => {
                const Icon = item.icon

                return (
                  <div key={item.key} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <div className="mb-3 flex items-center gap-3">
                      <div className={`rounded-2xl border border-white/10 bg-slate-950/60 p-2.5 ${item.color}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-4">
                          <p className="font-medium text-white">{item.name}</p>
                          <span className="text-sm font-semibold text-slate-200">{Math.round(item.value)}%</span>
                        </div>
                      </div>
                    </div>
                    <div className="h-3 overflow-hidden rounded-full bg-slate-900">
                      <div className={`h-full rounded-full ${item.bar}`} style={{ width: `${item.value}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          {result.details && (
            <section className="card">
              <div className="mb-6">
                <h2 className="text-2xl font-semibold text-white">Detailed evidence</h2>
                <p className="mt-2 text-slate-400">Low-level measurements that shaped the verdict.</p>
              </div>

              <div className="space-y-5">
                {result.details.ast_details && (
                  <div className="rounded-[24px] border border-white/10 bg-white/5 p-5">
                    <h3 className="text-lg font-semibold text-neural-purple">AST analysis</h3>
                    <div className="mt-4 grid gap-4 sm:grid-cols-3">
                      <div>
                        <p className="text-sm text-slate-500">Depth</p>
                        <p className="mt-1 text-xl font-semibold text-white">{result.details.ast_details.depth}</p>
                      </div>
                      <div>
                        <p className="text-sm text-slate-500">Nodes</p>
                        <p className="mt-1 text-xl font-semibold text-white">{result.details.ast_details.node_count}</p>
                      </div>
                      <div>
                        <p className="text-sm text-slate-500">Average branching</p>
                        <p className="mt-1 text-xl font-semibold text-white">
                          {result.details.ast_details.avg_branching.toFixed(2)}
                        </p>
                      </div>
                    </div>

                    {result.details.ast_details.patterns_found?.length > 0 && (
                      <div className="mt-4">
                        <p className="text-sm text-slate-500">Patterns found</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {result.details.ast_details.patterns_found.slice(0, 5).map((pattern, index) => (
                            <span
                              key={`${pattern}-${index}`}
                              className="rounded-full border border-neural-purple/20 bg-neural-purple/10 px-3 py-1 text-xs text-neural-purple"
                            >
                              {pattern.substring(0, 30)}...
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {result.details.stylometry_details && (
                  <div className="rounded-[24px] border border-white/10 bg-white/5 p-5">
                    <h3 className="text-lg font-semibold text-neural-blue">Stylometry</h3>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div>
                        <p className="text-sm text-slate-500">Variable randomness</p>
                        <p className="mt-1 text-xl font-semibold text-white">
                          {(result.details.stylometry_details.variable_randomness * 100).toFixed(0)}%
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-slate-500">Naming consistency</p>
                        <p className="mt-1 text-xl font-semibold text-white">
                          {(result.details.stylometry_details.naming_consistency * 100).toFixed(0)}%
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-slate-500">Comment density</p>
                        <p className="mt-1 text-xl font-semibold text-white">
                          {(result.details.stylometry_details.comment_density * 100).toFixed(0)}%
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-slate-500">Nesting score</p>
                        <p className="mt-1 text-xl font-semibold text-white">
                          {(result.details.stylometry_details.nesting_score * 100).toFixed(0)}%
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {result.details.perplexity_details && (
                  <div className="rounded-[24px] border border-white/10 bg-white/5 p-5">
                    <h3 className="text-lg font-semibold text-neural-cyan">Perplexity</h3>
                    <div className="mt-4 grid gap-4 sm:grid-cols-3">
                      <div>
                        <p className="text-sm text-slate-500">Average perplexity</p>
                        <p className="mt-1 text-xl font-semibold text-white">
                          {result.details.perplexity_details.avg_perplexity.toFixed(2)}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-slate-500">Token count</p>
                        <p className="mt-1 text-xl font-semibold text-white">{result.details.perplexity_details.token_count}</p>
                      </div>
                      <div>
                        <p className="text-sm text-slate-500">Smoothness score</p>
                        <p className="mt-1 text-xl font-semibold text-white">
                          {(result.details.perplexity_details.smoothness_score * 100).toFixed(0)}%
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}
        </div>

        <aside className="space-y-6">
          <section className="card">
            <h2 className="text-xl font-semibold text-white">Recommendations</h2>
            <div className="mt-5 space-y-3">
              {result.recommendations?.map((recommendation, index) => (
                <div key={`${recommendation}-${index}`} className="flex gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-neural-purple to-neural-blue text-xs font-semibold text-white">
                    {index + 1}
                  </div>
                  <p className="text-sm leading-6 text-slate-300">{recommendation}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="card">
            <h2 className="text-xl font-semibold text-white">Analysis info</h2>
            <div className="mt-5 space-y-4 text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="text-slate-400">Language</span>
                <span className="font-medium text-white">{analysis.language.toUpperCase()}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-slate-400">Processing time</span>
                <span className="font-medium text-white">{analysis.processingTime}ms</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-slate-400">Analyzed at</span>
                <span className="text-right font-medium text-white">{new Date(analysis.createdAt).toLocaleString()}</span>
              </div>
            </div>
          </section>

          <Link to="/dashboard" className="btn-primary w-full py-4 text-center">
            Analyze another snippet
          </Link>
        </aside>
      </div>
    </div>
  )
}
