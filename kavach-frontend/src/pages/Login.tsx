import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Shield, ShieldCheck, Banknote, User, Lock, Mail } from 'lucide-react'
import { login, loginAs, type Role } from '../services/auth'

const ROLES: { role: Role; label: string; desc: string; icon: typeof Shield; email: string }[] = [
  { role: 'officer', label: 'Law Enforcement', desc: 'Command center & investigations', icon: ShieldCheck, email: 'officer@kavach.in' },
  { role: 'teller', label: 'Bank Teller', desc: 'Currency verification', icon: Banknote, email: 'teller@kavach.in' },
  { role: 'citizen', label: 'Citizen', desc: 'Fraud protection & helpline', icon: User, email: 'citizen@kavach.in' },
]

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string })?.from || '/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const user = login(email, password)
      toast.success(`Welcome, ${user.name}`)
      navigate(from, { replace: true })
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  const handleQuickLogin = (role: Role) => {
    const user = loginAs(role)
    toast.success(`Signed in as ${user.name}`)
    navigate(role === 'citizen' ? '/citizen-shield' : '/dashboard', { replace: true })
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center px-4 py-10">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 0%, rgba(30,64,175,0.25), transparent 60%), linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
          backgroundSize: 'auto, 40px 40px, 40px 40px',
        }}
      />
      <div className="relative w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-xl bg-blue-600 flex items-center justify-center mb-3">
            <Shield className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-wide">KAVACH AI</h1>
          <p className="text-slate-400 text-sm mt-1">Secure access to the safety platform</p>
        </div>

        <form onSubmit={handleSubmit} className="glass rounded-2xl border border-slate-800 p-6 space-y-4">
          <div>
            <label className="text-sm text-slate-300 mb-1 block">Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@kavach.in"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="text-sm text-slate-300 mb-1 block">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-60 py-2.5 rounded-lg font-semibold glow-blue"
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6">
          <p className="text-center text-xs text-slate-500 mb-3">Quick demo access</p>
          <div className="grid grid-cols-1 gap-2">
            {ROLES.map(({ role, label, desc, icon: Icon }) => (
              <button
                key={role}
                onClick={() => handleQuickLogin(role)}
                className="glass border border-slate-800 hover:border-blue-500 rounded-lg p-3 flex items-center gap-3 text-left transition-all"
              >
                <Icon className="w-6 h-6 text-blue-400 shrink-0" />
                <div>
                  <div className="text-sm font-semibold">{label}</div>
                  <div className="text-xs text-slate-400">{desc}</div>
                </div>
              </button>
            ))}
          </div>
          <p className="text-center text-[11px] text-slate-600 mt-4">
            Demo password for all accounts: <span className="text-slate-400">kavach123</span>
          </p>
        </div>

        <button
          onClick={() => navigate('/')}
          className="w-full text-center text-sm text-slate-400 hover:text-white mt-6"
        >
          ← Back to home
        </button>
      </div>
    </div>
  )
}
