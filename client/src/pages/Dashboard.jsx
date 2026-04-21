import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import Editor from '@monaco-editor/react'
import {
  AlertCircle,
  CheckCircle,
  FileCode,
  Loader,
  Play,
  Sparkles,
  Upload,
  Wand2
} from 'lucide-react'
import { analyzeService } from '../services/api'
import { useSocket } from '../context/SocketContext'
import toast from 'react-hot-toast'

const LANGUAGES = [
  { id: 'javascript', name: 'JavaScript', extension: '.js' },
  { id: 'typescript', name: 'TypeScript', extension: '.ts' },
  { id: 'python', name: 'Python', extension: '.py' },
  { id: 'java', name: 'Java', extension: '.java' },
  { id: 'cpp', name: 'C++', extension: '.cpp' }
]

const SEED_DATA = {
  javascript: {
    human: `function processUserData(users) {
  const results = [];
  for (let i = 0; i < users.length; i++) {
    const user = users[i];
    if (user.active && user.age > 18) {
      const processed = {
        id: user._id,
        name: user.name.toUpperCase(),
        email: user.email.toLowerCase(),
        score: calculateScore(user)
      };
      results.push(processed);
    }
  }
  return results.sort((a, b) => b.score - a.score);
}

function calculateScore(user) {
  let score = 0;
  if (user.purchases) score += user.purchases.length * 5;
  if (user.reviews) score += user.reviews.length * 2;
  return score;
}

module.exports = { processUserData };`,
    ai: `function processUserData(users) {
  return users
    .filter(user => user.active && user.age > 18)
    .map(user => ({
      id: user._id,
      name: user.name.toUpperCase(),
      email: user.email.toLowerCase(),
      score: (user.purchases?.length || 0) * 5 + (user.reviews?.length || 0) * 2
    }))
    .sort((a, b) => b.score - a.score);
}

module.exports = { processUserData };`,
    hybrid: `function processUserData(users) {
  const activeUsers = users.filter(u => u.active && u.age > 18);
  const results = [];

  for (const user of activeUsers) {
    results.push({
      id: user._id,
      name: user.name.toUpperCase(),
      email: user.email.toLowerCase(),
      score: calculateScore(user)
    });
  }

  return results.sort((a, b) => b.score - a.score);
}

function calculateScore(user) {
  return (user.purchases?.length || 0) * 5;
}

module.exports = { processUserData };`
  },
  python: {
    human: `def process_user_data(users):
    results = []
    for user in users:
        if user.get('active') and user.get('age', 0) > 18:
            processed = {
                'id': user['_id'],
                'name': user['name'].upper(),
                'email': user['email'].lower(),
                'score': calculate_score(user)
            }
            results.append(processed)

    results.sort(key=lambda x: x['score'], reverse=True)
    return results

def calculate_score(user):
    score = 0
    if 'purchases' in user:
        score += len(user['purchases']) * 5
    if 'reviews' in user:
        score += len(user['reviews']) * 2
    return score`,
    ai: `def process_user_data(users):
    return sorted(
        [
            {
                'id': u['_id'],
                'name': u['name'].upper(),
                'email': u['email'].lower(),
                'score': calculate_score(u)
            }
            for u in users
            if u.get('active') and u.get('age', 0) > 18
        ],
        key=lambda x: x['score'],
        reverse=True
    )

def calculate_score(user):
    return (len(user.get('purchases', [])) * 5 + len(user.get('reviews', [])) * 2)`,
    hybrid: `def process_user_data(users):
    active_users = [u for u in users if u.get('active') and u.get('age', 0) > 18]
    results = []

    for user in active_users:
        results.append({
            'id': user['_id'],
            'name': user['name'].upper(),
            'email': user['email'].lower(),
            'score': calculate_score(user)
        })

    return sorted(results, key=lambda x: x['score'], reverse=True)

def calculate_score(user):
    return len(user.get('purchases', [])) * 5`
  }
}

const analysisLayers = [
  { name: 'AST analysis', weight: '30%', color: 'bg-neural-purple', description: 'Structure and control-flow fingerprints' },
  { name: 'Stylometry', weight: '25%', color: 'bg-neural-blue', description: 'Naming patterns and coding rhythm' },
  { name: 'Perplexity', weight: '30%', color: 'bg-neural-cyan', description: 'Token predictability and smoothness' },
  { name: 'Behavior', weight: '15%', color: 'bg-neural-pink', description: 'Interaction and context signals' }
]

export default function Dashboard() {
  const [code, setCode] = useState('')
  const [language, setLanguage] = useState('javascript')
  const [analyzing, setAnalyzing] = useState(false)
  const [progress, setProgress] = useState(0)
  const navigate = useNavigate()
  const { joinAnalysis, leaveAnalysis, onAnalysisProgress, onAnalysisComplete, onAnalysisError } = useSocket()

  const loadSeedData = (type) => {
    const seedCode = SEED_DATA[language]?.[type]

    if (seedCode) {
      setCode(seedCode)
      toast.success(`Loaded ${type} sample code`)
    }
  }

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const content = event.target?.result
      if (typeof content === 'string') {
        setCode(content)
        const ext = file.name.split('.').pop()?.toLowerCase()
        const detectedLanguage = LANGUAGES.find((item) => item.extension === `.${ext}`)
        if (detectedLanguage) {
          setLanguage(detectedLanguage.id)
        }
      }
    }
    reader.readAsText(file)
  }

  const analyzeCode = async () => {
    const trimmedCode = code.trim()
    if (!trimmedCode) {
      toast.error('Please enter some code to analyze')
      return
    }

    setAnalyzing(true)
    setProgress(0)

    try {
      const response = await analyzeService.submit(trimmedCode, language)
      const { analysisId } = response.data

      joinAnalysis(analysisId)

      const handleProgress = ({ analysisId: currentId, progress: currentProgress }) => {
        if (currentId === analysisId) {
          setProgress(currentProgress)
        }
      }

      const handleComplete = ({ analysisId: currentId }) => {
        if (currentId === analysisId) {
          toast.success('Analysis complete!')
          leaveAnalysis(analysisId)
          navigate(`/results/${currentId}`)
        }
      }

      const handleError = ({ analysisId: currentId, error }) => {
        if (currentId === analysisId) {
          toast.error(error)
          setAnalyzing(false)
          leaveAnalysis(analysisId)
        }
      }

      onAnalysisProgress(handleProgress)
      onAnalysisComplete(handleComplete)
      onAnalysisError(handleError)

      const pollStatus = async () => {
        try {
          const statusResponse = await analyzeService.getStatus(analysisId)
          const { status, progress: currentProgress } = statusResponse.data

          setProgress(currentProgress)

          if (status === 'completed') {
            toast.success('Analysis complete!')
            navigate(`/results/${analysisId}`)
            setAnalyzing(false)
            return true
          }

          if (status === 'failed') {
            toast.error('Analysis failed')
            setAnalyzing(false)
            return true
          }

          if (status === 'processing' && currentProgress < 95) {
            setTimeout(pollStatus, 1000)
          }

          return false
        } catch (error) {
          console.error('Status poll error:', error)
          return false
        }
      }

      setTimeout(pollStatus, 500)
    } catch (error) {
      console.error('Analysis error:', error)
      toast.error(error.response?.data?.message || 'Failed to submit analysis')
      setAnalyzing(false)
    }
  }

  const handleEditorChange = useCallback((value) => {
    setCode(typeof value === 'string' ? value : '')
  }, [])

  const lineCount = code ? code.split('\n').length : 0
  const charCount = code.length
  const languageName = LANGUAGES.find((item) => item.id === language)?.name || 'Unknown'

  return (
    <div className="space-y-8">
      <section className="spotlight-panel">
        <div className="relative z-10 grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <div className="section-eyebrow mb-5">
              <Sparkles className="h-4 w-4" />
              Analyzer workspace
            </div>
            <h1 className="text-4xl font-bold text-white md:text-5xl">Run cleaner, faster authenticity checks.</h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-300">
              Upload source files, test curated samples, and inspect progress as the forensic engine builds a verdict.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="stat-card">
                <p className="text-sm text-slate-400">Selected language</p>
                <p className="mt-2 text-2xl font-semibold text-white">{languageName}</p>
              </div>
              <div className="stat-card">
                <p className="text-sm text-slate-400">Lines detected</p>
                <p className="mt-2 text-2xl font-semibold text-white">{lineCount}</p>
              </div>
              <div className="stat-card">
                <p className="text-sm text-slate-400">Characters</p>
                <p className="mt-2 text-2xl font-semibold text-white">{charCount}</p>
              </div>
            </div>
          </div>

          <div className="card flex flex-col justify-between border border-white/10 bg-slate-950/60">
            <div>
              <p className="text-sm uppercase tracking-[0.26em] text-slate-500">Ready-to-run samples</p>
              <h2 className="mt-3 text-2xl font-semibold text-white">Load example code instantly</h2>
              <p className="mt-3 text-slate-400">
                Compare how the engine reacts to clearly human, clearly AI, and mixed drafting styles.
              </p>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <button
                onClick={() => loadSeedData('human')}
                className="rounded-2xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-200 transition-colors hover:bg-emerald-500/20"
              >
                Human sample
              </button>
              <button
                onClick={() => loadSeedData('ai')}
                className="rounded-2xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-200 transition-colors hover:bg-red-500/20"
              >
                AI sample
              </button>
              <button
                onClick={() => loadSeedData('hybrid')}
                className="rounded-2xl border border-amber-400/20 bg-amber-500/10 px-4 py-3 text-sm font-medium text-amber-200 transition-colors hover:bg-amber-500/20"
              >
                Hybrid sample
              </button>
            </div>

            {language !== 'javascript' && language !== 'python' && (
              <p className="mt-4 text-sm text-slate-500">Samples are currently available for JavaScript and Python.</p>
            )}
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.5fr_0.85fr]">
        <section className="card overflow-hidden p-0">
          <div className="flex flex-col gap-4 border-b border-white/10 bg-slate-950/50 px-5 py-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-2.5">
                <FileCode className="h-5 w-5 text-neural-purple" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-white">Code editor</h2>
                <p className="text-sm text-slate-400">Paste source code or upload a file to begin.</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="input-field w-full min-w-[10rem] md:w-auto"
              >
                {LANGUAGES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>

              <label className="btn-secondary cursor-pointer px-4 py-3 text-sm">
                <Upload className="h-4 w-4" />
                Upload file
                <input
                  type="file"
                  accept=".js,.ts,.py,.java,.cpp,.c,.jsx,.tsx"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="flex items-center justify-between px-5 py-3 text-sm text-slate-500">
            <span>{lineCount} lines in view</span>
            <span>{charCount} characters</span>
          </div>

          <div className="h-[560px] bg-[#070b17]">
            <Editor
              height="100%"
              language={language}
              value={code}
              onChange={handleEditorChange}
              theme="vs-dark"
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                lineNumbers: 'on',
                scrollBeyondLastLine: false,
                automaticLayout: true,
                tabSize: 2,
                wordWrap: 'on',
                padding: { top: 18 }
              }}
            />
          </div>
        </section>

        <aside className="space-y-6">
          <div className="card">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-2.5">
                <Wand2 className="h-5 w-5 text-neural-cyan" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">Analysis layers</h3>
                <p className="text-sm text-slate-400">Weighted signals contribute to the final verdict.</p>
              </div>
            </div>

            <div className="space-y-4">
              {analysisLayers.map((layer) => (
                <div key={layer.name} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-medium text-white">{layer.name}</span>
                    <span className="text-sm text-slate-400">{layer.weight}</span>
                  </div>
                  <p className="text-sm leading-6 text-slate-400">{layer.description}</p>
                  <div className="mt-3 h-2 rounded-full bg-slate-900">
                    <div className={`h-full rounded-full ${layer.color}`} style={{ width: layer.weight }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={analyzeCode}
            disabled={analyzing || !code.trim()}
            className="btn-primary w-full py-4 text-base"
          >
            {analyzing ? (
              <>
                <Loader className="h-5 w-5 animate-spin" />
                Analyzing... {progress}%
              </>
            ) : (
              <>
                <Play className="h-5 w-5" />
                Analyze code
              </>
            )}
          </button>

          {analyzing && (
            <div className="card">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-white">Analysis in progress</h3>
                  <p className="text-sm text-slate-400">Live updates arrive as each engine completes.</p>
                </div>
                <span className="rounded-full border border-neural-blue/20 bg-neural-blue/10 px-3 py-1 text-sm font-medium text-blue-200">
                  {progress}%
                </span>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-slate-900">
                <div className="neural-gradient h-full transition-all duration-300" style={{ width: `${progress}%` }} />
              </div>

              <div className="mt-5 space-y-3">
                {['Parsing AST', 'Analyzing stylometry', 'Calculating perplexity', 'Finalizing verdict'].map((step, index) => {
                  const stepProgress = ((index + 1) / 4) * 100
                  const isComplete = progress >= stepProgress
                  const isActive = progress >= (index / 4) * 100 && progress < stepProgress

                  return (
                    <div key={step} className="flex items-center gap-3 rounded-2xl bg-white/5 px-4 py-3 text-sm">
                      {isComplete ? (
                        <CheckCircle className="h-4 w-4 text-emerald-400" />
                      ) : isActive ? (
                        <Loader className="h-4 w-4 animate-spin text-neural-purple" />
                      ) : (
                        <div className="h-4 w-4 rounded-full border border-slate-600" />
                      )}
                      <span className={isComplete || isActive ? 'text-slate-200' : 'text-slate-500'}>{step}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          <div className="card border border-amber-400/10 bg-amber-500/5">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
              <div>
                <h4 className="font-medium text-amber-200">Best results come from fuller context</h4>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Complete snippets and real project code produce more reliable authorship signals than tiny fragments.
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
