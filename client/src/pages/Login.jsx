import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ArrowRight, Brain, Lock, Mail, ShieldCheck, Sparkles, AlertCircle } from 'lucide-react'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const result = await login(email, password)

    if (result.success) {
      navigate('/dashboard')
    } else {
      setError(result.error)
    }

    setLoading(false)
  }

  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-10">
      <div className="ambient-orb left-[-9rem] top-20 h-80 w-80 bg-neural-purple/20 animate-drift" />
      <div className="ambient-orb right-[-10rem] bottom-10 h-96 w-96 bg-neural-blue/20 animate-drift" />

      <div className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-6xl items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="spotlight-panel hidden lg:block">
          <div className="relative z-10 max-w-xl">
            <Link to="/" className="inline-flex items-center gap-3">
              <div className="relative">
                <Brain className="h-10 w-10 text-neural-purple" />
                <div className="absolute inset-0 rounded-full bg-neural-purple/30 animate-pulse-ring" />
              </div>
              <div>
                <p className="text-xl font-bold text-white">Synaptrace</p>
                <p className="text-xs uppercase tracking-[0.32em] text-slate-500">Neural Code Forensics</p>
              </div>
            </Link>

            <div className="section-eyebrow mt-10">
              <ShieldCheck className="h-4 w-4" />
              Trusted review workspace
            </div>

            <h1 className="mt-6 text-5xl font-bold leading-tight text-white">
              Step back into the console and keep the investigation moving.
            </h1>
            <p className="mt-6 text-lg leading-8 text-slate-300">
              Sign in to review prior analyses, compare forensic signals, and generate cleaner evidence for your code review flow.
            </p>

            <div className="mt-10 space-y-4">
              {[
                'Structured verdicts across AST, stylometry, perplexity, and behavior',
                'Fast access to previous reports and analysis history',
                'A sharper, calmer workspace built for focused review'
              ].map((item) => (
                <div key={item} className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-slate-200">
                  <Sparkles className="mt-0.5 h-4 w-4 text-neural-cyan" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card mx-auto w-full max-w-xl p-8 sm:p-10">
          <div className="mb-8 text-center lg:text-left">
            <Link to="/" className="mb-5 inline-flex items-center gap-3 lg:hidden">
              <Brain className="h-9 w-9 text-neural-purple" />
              <span className="text-lg font-bold text-white">Synaptrace</span>
            </Link>
            <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Welcome back</p>
            <h1 className="mt-3 text-3xl font-bold text-white">Sign in to your workspace</h1>
            <p className="mt-3 text-slate-400">Pick up where you left off and continue analyzing code authenticity.</p>
          </div>

          {error && (
            <div className="mb-6 flex items-center gap-3 rounded-2xl border border-red-400/20 bg-red-500/10 p-4 text-red-200">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span className="text-sm">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">Email address</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field pl-12"
                  placeholder="you@example.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">Password</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pl-12"
                  placeholder="Enter your password"
                  required
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary mt-3 w-full py-3.5">
              {loading ? (
                <>
                  <div className="h-5 w-5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Continue to dashboard
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-between gap-4 text-sm">
            <p className="text-slate-400">
              New here?{' '}
              <Link to="/register" className="font-medium text-neural-cyan hover:text-cyan-300">
                Create an account
              </Link>
            </p>
            <Link to="/dashboard" className="text-slate-500 transition-colors hover:text-slate-300">
              Demo mode
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
