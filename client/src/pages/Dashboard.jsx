import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import Editor from '@monaco-editor/react'
import { Upload, FileCode, Play, Loader, AlertCircle, CheckCircle } from 'lucide-react'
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

const DEFAULT_CODE = `// Paste or upload your code here to analyze
// Or click a sample below to get started
`

export default function Dashboard() {
  const [code, setCode] = useState('')
  const [language, setLanguage] = useState('javascript')
  const [analyzing, setAnalyzing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [analysisId, setAnalysisId] = useState(null)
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
        const lang = LANGUAGES.find(l => l.extension === `.${ext}`)
        if (lang) {
          setLanguage(lang.id)
        }
      }
    }
    reader.readAsText(file)
  }

  const analyzeCode = async () => {
    const trimmedCode = (code || '').trim()
    if (!trimmedCode) {
      toast.error('Please enter some code to analyze')
      return
    }

    setAnalyzing(true)
    setProgress(0)

    try {
      const response = await analyzeService.submit(trimmedCode, language)
      console.log('Analysis submitted:', response)
      const { analysisId: newAnalysisId } = response.data

      setAnalysisId(newAnalysisId)
      joinAnalysis(newAnalysisId)

      const handleProgress = ({ analysisId: id, progress: prog }) => {
        if (id === newAnalysisId) {
          setProgress(prog)
        }
      }

      const handleComplete = ({ analysisId: id, result }) => {
        if (id === newAnalysisId) {
          toast.success('Analysis complete!')
          leaveAnalysis(newAnalysisId)
          navigate(`/results/${id}`)
        }
      }

      const handleError = ({ analysisId: id, error }) => {
        if (id === newAnalysisId) {
          toast.error(error)
          setAnalyzing(false)
          leaveAnalysis(newAnalysisId)
        }
      }

      onAnalysisProgress(handleProgress)
      onAnalysisComplete(handleComplete)
      onAnalysisError(handleError)

      const pollStatus = async () => {
        try {
          const statusResponse = await analyzeService.getStatus(newAnalysisId)
          const { status, progress: prog, result } = statusResponse.data

          setProgress(prog)

          if (status === 'completed') {
            toast.success('Analysis complete!')
            navigate(`/results/${newAnalysisId}`)
            setAnalyzing(false)
            return true
          } else if (status === 'failed') {
            toast.error('Analysis failed')
            setAnalyzing(false)
            return true
          } else if (status === 'processing' && prog < 95) {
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Code Analyzer</h1>
          <p className="text-gray-400 mt-1">Analyze code to detect AI-generated content</p>
        </div>
        <div className="flex items-center gap-4">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="input-field w-40"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.id} value={lang.id}>
                {lang.name}
              </option>
            ))}
          </select>
          <label className="btn-primary cursor-pointer flex items-center gap-2">
            <Upload className="w-5 h-5" />
            Upload File
            <input
              type="file"
              accept=".js,.ts,.py,.java,.cpp,.c,.jsx,.tsx"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="card p-0 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 bg-gray-900/50 border-b border-gray-800">
              <div className="flex items-center gap-2">
                <FileCode className="w-5 h-5 text-neural-purple" />
                <span className="text-sm text-gray-300">Code Editor</span>
              </div>
              <span className="text-xs text-gray-500">
                {code.split('\n').length} lines
              </span>
            </div>
            <div className="h-[500px]">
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
                  wordWrap: 'on'
                }}
              />
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card">
            <h3 className="text-lg font-semibold text-white mb-4">Analysis Settings</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Language</label>
                <div className="flex flex-wrap gap-2">
                  {LANGUAGES.map((lang) => (
                    <button
                      key={lang.id}
                      onClick={() => setLanguage(lang.id)}
                      className={`px-3 py-2 rounded-lg text-sm transition-all ${
                        language === lang.id
                          ? 'bg-neural-purple text-white'
                          : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                      }`}
                    >
                      {lang.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold text-white mb-4">Analysis Layers</h3>
            <div className="space-y-3">
              {[
                { name: 'AST Analysis', weight: '30%', color: 'bg-neural-purple' },
                { name: 'Stylometry', weight: '25%', color: 'bg-neural-blue' },
                { name: 'Perplexity', weight: '30%', color: 'bg-neural-cyan' },
                { name: 'Behavior', weight: '15%', color: 'bg-neural-pink' }
              ].map((layer) => (
                <div key={layer.name} className="flex items-center justify-between">
                  <span className="text-gray-300">{layer.name}</span>
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${layer.color}`} />
                    <span className="text-sm text-gray-400">{layer.weight}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card bg-gradient-to-r from-neural-purple/10 to-neural-blue/10 border-neural-purple/20">
            <h3 className="text-lg font-semibold text-white mb-4">Try Sample Code</h3>
            <p className="text-sm text-gray-400 mb-4">Click to load sample code, then analyze it</p>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => loadSeedData('human')}
                className="px-3 py-2 rounded-lg text-sm bg-green-500/20 text-green-400 hover:bg-green-500/30 transition-all border border-green-500/30"
              >
                Human Written
              </button>
              <button
                onClick={() => loadSeedData('ai')}
                className="px-3 py-2 rounded-lg text-sm bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-all border border-red-500/30"
              >
                AI Generated
              </button>
              <button
                onClick={() => loadSeedData('hybrid')}
                className="px-3 py-2 rounded-lg text-sm bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30 transition-all border border-yellow-500/30"
              >
                Hybrid
              </button>
            </div>
            {language !== 'javascript' && language !== 'python' && (
              <p className="text-xs text-gray-500 mt-2">Samples available for JavaScript & Python only</p>
            )}
          </div>

          <button
            onClick={analyzeCode}
            disabled={analyzing || !code.trim()}
            className="btn-primary w-full flex items-center justify-center gap-2 py-4"
          >
            {analyzing ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                Analyzing... {progress}%
              </>
            ) : (
              <>
                <Play className="w-5 h-5" />
                Analyze Code
              </>
            )}
          </button>

          {analyzing && (
            <div className="card">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400">Progress</span>
                <span className="text-sm text-neural-purple">{progress}%</span>
              </div>
              <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                <div
                  className="h-full neural-gradient transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="mt-4 space-y-2">
                {['Parsing AST', 'Analyzing Stylometry', 'Calculating Perplexity', 'Finalizing'].map(
                  (step, index) => {
                    const stepProgress = ((index + 1) / 4) * 100
                    const isComplete = progress >= stepProgress
                    const isActive = progress >= (index / 4) * 100 && progress < stepProgress
                    return (
                      <div key={step} className="flex items-center gap-2 text-sm">
                        {isComplete ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : isActive ? (
                          <Loader className="w-4 h-4 text-neural-purple animate-spin" />
                        ) : (
                          <div className="w-4 h-4 rounded-full border-2 border-gray-600" />
                        )}
                        <span className={isActive || isComplete ? 'text-gray-300' : 'text-gray-500'}>
                          {step}
                        </span>
                      </div>
                    )
                  }
                )}
              </div>
            </div>
          )}

          <div className="card bg-amber-500/5 border-amber-500/20">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-medium text-amber-500">Note</h4>
                <p className="text-xs text-gray-400 mt-1">
                  Analysis works best with complete code snippets. Longer, real-world code 
                  samples produce more accurate results.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
