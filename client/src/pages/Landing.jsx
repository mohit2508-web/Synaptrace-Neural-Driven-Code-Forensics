import { Link } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  Brain,
  CheckCircle,
  Code,
  GitBranch,
  Shield,
  Sparkles,
  Zap
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const features = [
  {
    icon: Code,
    title: 'AST fingerprinting',
    description: 'Map control flow, node depth, and structural repetition to catch generated patterns.',
    accent: 'text-neural-purple',
    glow: 'from-neural-purple/20 to-transparent'
  },
  {
    icon: Activity,
    title: 'Stylometry signals',
    description: 'Compare naming rhythm, comment density, and nesting style for authorship clues.',
    accent: 'text-neural-blue',
    glow: 'from-neural-blue/20 to-transparent'
  },
  {
    icon: Zap,
    title: 'Perplexity scoring',
    description: 'Measure token smoothness and predictability that often reveal machine generation.',
    accent: 'text-neural-cyan',
    glow: 'from-neural-cyan/20 to-transparent'
  },
  {
    icon: Shield,
    title: 'Behavioral context',
    description: 'Blend input timing and forensic metadata into one final confidence score.',
    accent: 'text-neural-pink',
    glow: 'from-neural-pink/20 to-transparent'
  }
]

const stats = [
  { value: '95%', label: 'Detection accuracy' },
  { value: '10K+', label: 'Code submissions analyzed' },
  { value: '4', label: 'Independent analysis layers' },
  { value: '<2s', label: 'Average verdict turnaround' }
]

const workflow = [
  { step: '01', title: 'Paste or upload code', description: 'Drop in a snippet from your repo, pull request, or assignment.' },
  { step: '02', title: 'Run the engine', description: 'Synaptrace scores structure, style, perplexity, and behavior in parallel.' },
  { step: '03', title: 'Inspect the signal mix', description: 'See whether the code leans human, AI, or a mixed drafting pattern.' },
  { step: '04', title: 'Share the report', description: 'Use the verdict and recommendations to guide review or compliance work.' }
]

const languages = ['JavaScript', 'TypeScript', 'Python', 'Java', 'C++']

export default function Landing() {
  const { isAuthenticated } = useAuth()
  const secondaryCta = isAuthenticated ? '/dashboard' : '/login'
  const secondaryLabel = isAuthenticated ? 'Open analyzer' : 'Sign in'

  return (
    <div className="relative overflow-hidden">
      <div className="ambient-orb left-[-10rem] top-20 h-80 w-80 bg-neural-purple/20 animate-drift" />
      <div className="ambient-orb right-[-8rem] top-52 h-96 w-96 bg-neural-cyan/20 animate-drift" />

      <nav className="fixed left-0 right-0 top-0 z-50 border-b border-white/5 bg-slate-950/50 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <div className="relative">
              <Brain className="h-9 w-9 text-neural-purple" />
              <div className="absolute inset-0 rounded-full bg-neural-purple/30 animate-pulse-ring" />
            </div>
            <div>
              <p className="text-lg font-bold text-white">Synaptrace</p>
              <p className="text-xs uppercase tracking-[0.32em] text-slate-500">Code Forensics</p>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <Link to="/login" className="btn-secondary px-4 py-2.5 text-sm">
              Login
            </Link>
            <Link to="/register" className="btn-primary px-4 py-2.5 text-sm">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      <section className="relative pt-32">
        <div className="mx-auto grid max-w-7xl gap-16 px-4 pb-20 pt-10 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
          <div className="max-w-3xl">
            <div className="section-eyebrow mb-6">
              <GitBranch className="h-4 w-4" />
              Neural-driven code authenticity analysis
            </div>

            <h1 className="section-heading text-5xl md:text-7xl">
              Forensic confidence for code that feels a little too polished.
            </h1>

            <p className="section-copy mt-6 max-w-2xl">
              Synaptrace turns structural, stylistic, and token-level evidence into a clean verdict,
              so reviewers can spot AI-generated code faster and with more context.
            </p>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Link to="/register" className="btn-primary px-8 py-4 text-base">
                Start analyzing
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link to={secondaryCta} className="btn-secondary px-8 py-4 text-base">
                {secondaryLabel}
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap gap-3">
              {['Instant verdicts', 'Review-friendly reports', 'Built for modern codebases'].map((item) => (
                <div key={item} className="metric-pill">
                  <CheckCircle className="h-3.5 w-3.5 text-neural-cyan" />
                  {item}
                </div>
              ))}
            </div>
          </div>

          <div className="spotlight-panel outline-grid">
            <div className="relative z-10">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Live Analysis Preview</p>
                  <h2 className="mt-2 text-2xl font-semibold text-white">Signal stack</h2>
                </div>
                <div className="rounded-full border border-red-400/20 bg-red-500/10 px-3 py-1 text-sm font-medium text-red-300">
                  AI leaning
                </div>
              </div>

              <div className="mt-8 rounded-[28px] border border-white/10 bg-slate-950/70 p-5">
                <div className="flex items-center justify-between text-sm text-slate-400">
                  <span>Composite confidence</span>
                  <span>87%</span>
                </div>
                <div className="mt-4 h-4 overflow-hidden rounded-full bg-slate-900">
                  <div className="h-full w-[87%] rounded-full bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-500" />
                </div>
                <div className="mt-3 flex justify-between text-xs uppercase tracking-[0.22em] text-slate-500">
                  <span>Human</span>
                  <span>AI</span>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                {[
                  { label: 'AST patterns', value: 92, tone: 'from-neural-purple to-neural-blue' },
                  { label: 'Stylometry', value: 78, tone: 'from-neural-blue to-sky-300' },
                  { label: 'Perplexity', value: 89, tone: 'from-neural-cyan to-cyan-300' },
                  { label: 'Behavior', value: 65, tone: 'from-neural-pink to-fuchsia-300' }
                ].map((item) => (
                  <div key={item.label} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <div className="mb-2 flex items-center justify-between text-sm">
                      <span className="text-slate-300">{item.label}</span>
                      <span className="font-semibold text-white">{item.value}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-900">
                      <div className={`h-full rounded-full bg-gradient-to-r ${item.tone}`} style={{ width: `${item.value}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex items-center gap-3 rounded-2xl border border-emerald-400/10 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
                <Sparkles className="h-4 w-4" />
                Report includes reasoning layers and reviewer guidance, not just a score.
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid gap-4 md:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="stat-card">
              <p className="text-3xl font-bold text-white">{stat.value}</p>
              <p className="mt-2 text-sm text-slate-400">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="mb-14 max-w-2xl">
          <div className="section-eyebrow mb-5">
            <Shield className="h-4 w-4" />
            Detection layers
          </div>
          <h2 className="section-heading text-4xl">A system designed like an investigation, not a gimmick.</h2>
          <p className="section-copy mt-5">
            Each layer looks at a different kind of evidence, which makes the final result more useful than a single-model guess.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {features.map((feature) => {
            const Icon = feature.icon

            return (
              <div key={feature.title} className="card group relative overflow-hidden">
                <div className={`absolute inset-x-0 top-0 h-24 bg-gradient-to-b ${feature.glow} opacity-80`} />
                <div className="relative">
                  <div className={`mb-5 inline-flex rounded-2xl border border-white/10 bg-white/5 p-3 ${feature.accent}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-semibold text-white">{feature.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-slate-400">{feature.description}</p>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section className="border-y border-white/5 bg-slate-950/30">
        <div className="mx-auto grid max-w-7xl gap-16 px-4 py-24 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:px-8">
          <div>
            <div className="section-eyebrow mb-5">
              <Activity className="h-4 w-4" />
              Workflow
            </div>
            <h2 className="section-heading text-4xl">From suspicious snippet to reviewer-ready report in minutes.</h2>
            <p className="section-copy mt-5 max-w-xl">
              The experience is tuned for educators, security teams, and maintainers who need something fast, visual, and defensible.
            </p>
          </div>

          <div className="space-y-4">
            {workflow.map((item) => (
              <div key={item.step} className="card flex gap-4 p-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-neural-purple to-neural-blue text-sm font-bold text-white">
                  {item.step}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">{item.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-slate-400">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="card flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between lg:p-10">
          <div>
            <div className="section-eyebrow mb-5">
              <Code className="h-4 w-4" />
              Language coverage
            </div>
            <h2 className="text-3xl font-bold text-white">Bring in the languages your team actually reviews.</h2>
            <p className="mt-4 max-w-2xl text-slate-400">
              Synaptrace already supports the most common engineering workflows and makes it easy to compare results across submissions.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {languages.map((language) => (
              <div key={language} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200">
                {language}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6 lg:px-8">
        <div className="spotlight-panel text-center">
          <div className="relative z-10">
            <div className="section-eyebrow mx-auto mb-6">
              <Sparkles className="h-4 w-4" />
              Ready when you are
            </div>
            <h2 className="text-4xl font-bold text-white md:text-5xl">Make code review feel less like guesswork.</h2>
            <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-300">
              Start with the demo or create an account and begin running authenticity checks right away.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link to="/register" className="btn-primary px-8 py-4 text-base">
                Create account
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link to={secondaryCta} className="btn-secondary px-8 py-4 text-base">
                {secondaryLabel}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/5 py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-sm text-slate-500 sm:px-6 md:flex-row lg:px-8">
          <div className="flex items-center gap-3">
            <Brain className="h-5 w-5 text-neural-purple" />
            <span className="font-medium text-slate-300">Synaptrace</span>
          </div>
          <p>Neural-driven code forensics for modern review workflows.</p>
        </div>
      </footer>
    </div>
  )
}
