import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { AlertCircle, ArrowRight, Brain, Lock, Mail, Shield, Sparkles, User } from 'lucide-react'

export default function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { register } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setLoading(true)

    const result = await register(name, email, password)

    if (result.success) {
      navigate('/dashboard')
    } else {
      setError(result.error)
    }

    setLoading(false)
  }

  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-10">
      <div className="ambient-orb left-[-9rem] top-16 h-80 w-80 bg-neural-purple/20 animate-drift" />
      <div className="ambient-orb right-[-10rem] bottom-10 h-96 w-96 bg-neural-cyan/20 animate-drift" />

      <div className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-6xl items-center gap-8 lg:grid-cols-[0.96fr_1.04fr]">
        <div className="card mx-auto w-full max-w-xl p-8 sm:p-10 lg:order-2">
          <div className="mb-8 text-center lg:text-left">
            <Link to="/" className="mb-5 inline-flex items-center gap-3 lg:hidden">
              <Brain className="h-9 w-9 text-neural-purple" />
              <span className="text-lg font-bold text-white">Synaptrace</span>
            </Link>
            <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Create account</p>
            <h1 className="mt-3 text-3xl font-bold text-white">Open your analysis workspace</h1>
            <p className="mt-3 text-slate-400">
              Set up your account and start turning uncertain code into clearer forensic evidence.
            </p>
          </div>

          {error && (
            <div className="mb-6 flex items-center gap-3 rounded-2xl border border-red-400/20 bg-red-500/10 p-4 text-red-200">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span className="text-sm">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">Full name</label>
              <div className="relative">
                <User className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field pl-12"
                  placeholder="Jane Reviewer"
                  required
                />
              </div>
            </div>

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

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">Password</label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="input-field pl-12"
                    placeholder="Minimum 6 chars"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">Confirm password</label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="input-field pl-12"
                    placeholder="Repeat password"
                    required
                  />
                </div>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary mt-3 w-full py-3.5">
              {loading ? (
                <>
                  <div className="h-5 w-5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  Create account
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-sm text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-neural-cyan hover:text-cyan-300">
              Sign in
            </Link>
          </p>
        </div>

        <div className="spotlight-panel hidden lg:block lg:order-1">
          <div className="relative z-10 max-w-xl">
            <Link to="/" className="inline-flex items-center gap-3">
              <div className="relative">
                <Brain className="h-10 w-10 text-neural-purple" />
                <div className="absolute inset-0 rounded-full bg-neural-purple/30 animate-pulse-ring" />
              </div>
              <div>
                <p className="text-xl font-bold text-white">Synaptrace</p>
                <p className="text-xs uppercase tracking-[0.32em] text-slate-500">Investigation Ready</p>
              </div>
            </Link>

            <div className="section-eyebrow mt-10">
              <Shield className="h-4 w-4" />
              Built for modern reviewers
            </div>

            <h2 className="mt-6 text-5xl font-bold leading-tight text-white">
              Create a calmer, sharper place to validate suspicious code.
            </h2>
            <p className="mt-6 text-lg leading-8 text-slate-300">
              Teams use Synaptrace to make AI-authorship checks more visual, more explainable, and easier to act on.
            </p>

            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {[
                { label: 'Layered scoring', value: '4 forensic engines' },
                { label: 'Review velocity', value: 'Fast verdicts' },
                { label: 'Language support', value: 'JS, TS, Python, Java, C++' },
                { label: 'Exportable insight', value: 'Recommendations included' }
              ].map((item) => (
                <div key={item.label} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-sm text-slate-400">{item.label}</p>
                  <p className="mt-2 text-lg font-semibold text-white">{item.value}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-slate-200">
              <Sparkles className="h-4 w-4 text-neural-cyan" />
              The workspace now shares the same polished visual language from landing page to results.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
