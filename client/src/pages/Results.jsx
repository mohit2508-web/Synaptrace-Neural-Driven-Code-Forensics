import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Brain, Activity, Code, Clock, Loader } from 'lucide-react'
import { analyzeService } from '../services/api'
import { Chart as ChartJS, ArcElement, Tooltip, Legend, RadialLinearScale } from 'chart.js'
import { Doughnut } from 'react-chartjs-2'

ChartJS.register(ArcElement, Tooltip, Legend, RadialLinearScale)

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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader className="w-8 h-8 text-neural-purple animate-spin" />
      </div>
    )
  }

  if (!result) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-400">Result not found</p>
        <Link to="/dashboard" className="text-neural-purple hover:underline mt-2 inline-block">
          Go back to dashboard
        </Link>
      </div>
    )
  }

  const getScoreColor = (score) => {
    if (score < 30) return '#22c55e'
    if (score < 70) return '#f59e0b'
    return '#ef4444'
  }

  const getLabelColor = (label) => {
    if (label.includes('Human')) return 'text-green-500'
    if (label.includes('AI') || label.includes('Definitively')) return 'text-red-500'
    return 'text-amber-500'
  }

  const getVerdict = (score, label) => {
    if (score < 40) {
      return { text: 'VERDICT: This code appears to be HUMAN-WRITTEN', color: 'text-green-500', bgColor: 'bg-green-500/10', borderColor: 'border-green-500/50' }
    } else if (score >= 70) {
      return { text: 'VERDICT: This code appears to be AI-GENERATED', color: 'text-red-500', bgColor: 'bg-red-500/10', borderColor: 'border-red-500/50' }
    } else {
      return { text: 'VERDICT: This code shows MIXED characteristics', color: 'text-amber-500', bgColor: 'bg-amber-500/10', borderColor: 'border-amber-500/50' }
    }
  }

  const chartData = {
    labels: ['AST', 'Stylometry', 'Perplexity', 'Behavior'],
    datasets: [
      {
        data: [
          result.breakdown.ast,
          result.breakdown.stylometry,
          result.breakdown.perplexity,
          result.breakdown.behavior
        ],
        backgroundColor: [
          'rgba(139, 92, 246, 0.8)',
          'rgba(59, 130, 246, 0.8)',
          'rgba(6, 182, 212, 0.8)',
          'rgba(236, 72, 153, 0.8)'
        ],
        borderWidth: 0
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
          color: '#9ca3af',
          padding: 20,
          font: { size: 12 }
        }
      }
    },
    cutout: '65%'
  }

  return (
    <div className="space-y-6">
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Analyzer
      </Link>

      <div className={`p-4 rounded-xl border-2 ${getVerdict(result.score, result.label).borderColor} ${getVerdict(result.score, result.label).bgColor}`}>
        <p className={`text-xl font-bold text-center ${getVerdict(result.score, result.label).color}`}>
          {getVerdict(result.score, result.label).text}
        </p>
        <div className="mt-3">
          <div className="flex justify-between text-sm mb-1">
            <span className="text-green-500">Human Written</span>
            <span className="text-red-500">AI Generated</span>
          </div>
          <div className="h-4 bg-gray-800 rounded-full overflow-hidden flex">
            <div 
              className="h-full bg-gradient-to-r from-green-500 to-red-500"
              style={{ width: `${result.score}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>0%</span>
            <span>Score: {Math.round(result.score)}%</span>
            <span>100%</span>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-bold text-white">Analysis Result</h1>
              <span className="px-3 py-1 bg-gray-800 rounded-full text-sm text-gray-400">
                {analysis.language.toUpperCase()}
              </span>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              <div className="flex flex-col items-center">
                <div className="relative w-48 h-48">
                  <Doughnut data={chartData} options={chartOptions} />
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-5xl font-bold" style={{ color: getScoreColor(result.score) }}>
                      {Math.round(result.score)}
                    </span>
                    <span className="text-sm text-gray-400">Score</span>
                  </div>
                </div>
                <div className={`mt-4 px-4 py-2 rounded-full text-lg font-semibold ${getLabelColor(result.label)} bg-opacity-10`}
                     style={{ backgroundColor: `${getScoreColor(result.score)}20` }}>
                  {result.label}
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white">Breakdown</h3>
                {[
                  { name: 'AST Analysis', value: result.breakdown.ast, icon: Code, color: 'text-neural-purple' },
                  { name: 'Stylometry', value: result.breakdown.stylometry, icon: Activity, color: 'text-neural-blue' },
                  { name: 'Perplexity', value: result.breakdown.perplexity, icon: Brain, color: 'text-neural-cyan' },
                  { name: 'Behavior', value: result.breakdown.behavior, icon: Clock, color: 'text-neural-pink' }
                ].map((item) => {
                  const Icon = item.icon
                  return (
                    <div key={item.name} className="flex items-center gap-4">
                      <Icon className={`w-5 h-5 ${item.color}`} />
                      <div className="flex-1">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-400">{item.name}</span>
                          <span className="text-white font-medium">{Math.round(item.value)}%</span>
                        </div>
                        <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${item.color.replace('text-', 'bg-')} rounded-full`}
                            style={{ width: `${item.value}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {result.details && (
            <div className="card">
              <h3 className="text-lg font-semibold text-white mb-4">Detailed Analysis</h3>
              
              {result.details.ast_details && (
                <div className="mb-6 p-4 bg-gray-800/50 rounded-lg">
                  <h4 className="text-sm font-medium text-neural-purple mb-3">AST Analysis</h4>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Depth</span>
                      <p className="text-white font-medium">{result.details.ast_details.depth}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Nodes</span>
                      <p className="text-white font-medium">{result.details.ast_details.node_count}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Branching</span>
                      <p className="text-white font-medium">{result.details.ast_details.avg_branching.toFixed(2)}</p>
                    </div>
                  </div>
                  {result.details.ast_details.patterns_found?.length > 0 && (
                    <div className="mt-3">
                      <span className="text-gray-500 text-sm">Patterns Found:</span>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {result.details.ast_details.patterns_found.slice(0, 5).map((pattern, i) => (
                          <span key={i} className="px-2 py-1 bg-neural-purple/20 text-neural-purple text-xs rounded">
                            {pattern.substring(0, 30)}...
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {result.details.stylometry_details && (
                <div className="mb-6 p-4 bg-gray-800/50 rounded-lg">
                  <h4 className="text-sm font-medium text-neural-blue mb-3">Stylometry Analysis</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Variable Randomness</span>
                      <p className="text-white font-medium">{(result.details.stylometry_details.variable_randomness * 100).toFixed(0)}%</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Naming Consistency</span>
                      <p className="text-white font-medium">{(result.details.stylometry_details.naming_consistency * 100).toFixed(0)}%</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Comment Density</span>
                      <p className="text-white font-medium">{(result.details.stylometry_details.comment_density * 100).toFixed(0)}%</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Nesting Score</span>
                      <p className="text-white font-medium">{(result.details.stylometry_details.nesting_score * 100).toFixed(0)}%</p>
                    </div>
                  </div>
                </div>
              )}

              {result.details.perplexity_details && (
                <div className="p-4 bg-gray-800/50 rounded-lg">
                  <h4 className="text-sm font-medium text-neural-cyan mb-3">Perplexity Analysis</h4>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Avg Perplexity</span>
                      <p className="text-white font-medium">{result.details.perplexity_details.avg_perplexity.toFixed(2)}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Token Count</span>
                      <p className="text-white font-medium">{result.details.perplexity_details.token_count}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Smoothness</span>
                      <p className="text-white font-medium">{(result.details.perplexity_details.smoothness_score * 100).toFixed(0)}%</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="card">
            <h3 className="text-lg font-semibold text-white mb-4">Recommendations</h3>
            <div className="space-y-3">
              {result.recommendations?.map((rec, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-gray-800/50 rounded-lg">
                  <div className="w-6 h-6 rounded-full neural-gradient flex items-center justify-center flex-shrink-0 text-xs font-bold">
                    {index + 1}
                  </div>
                  <p className="text-sm text-gray-300">{rec}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold text-white mb-4">Analysis Info</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-400">Language</span>
                <span className="text-white">{analysis.language.toUpperCase()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Processing Time</span>
                <span className="text-white">{analysis.processingTime}ms</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Analyzed At</span>
                <span className="text-white">{new Date(analysis.createdAt).toLocaleString()}</span>
              </div>
            </div>
          </div>

          <Link to="/dashboard" className="btn-primary w-full text-center block">
            Analyze Another
          </Link>
        </div>
      </div>
    </div>
  )
}
