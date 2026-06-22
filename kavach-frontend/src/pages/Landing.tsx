import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Shield,
  VideoOff,
  Banknote,
  Network,
  Phone,
  Map,
  AlertTriangle,
  Search,
  Zap,
  ShieldCheck,
} from 'lucide-react'

function useCountUp(target: number, duration = 2000) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    let start = 0
    const steps = Math.max(1, Math.floor(duration / 20))
    const increment = target / steps
    const timer = setInterval(() => {
      start += increment
      if (start >= target) {
        setCount(target)
        clearInterval(timer)
      } else {
        setCount(start)
      }
    }, 20)
    return () => clearInterval(timer)
  }, [target, duration])

  return count
}

function StatCard({
  value,
  label,
}: {
  value: string
  label: string
}) {
  return (
    <div className="relative glass rounded-xl border border-red-900/50 p-6 text-center">
      <div className="absolute top-3 right-3 w-2.5 h-2.5 rounded-full bg-red-500 pulse-ring" />
      <div className="text-3xl md:text-4xl font-extrabold text-red-400">{value}</div>
      <div className="text-sm text-slate-400 mt-2">{label}</div>
    </div>
  )
}

const MODULES = [
  { path: '/scam-detector', icon: Phone, name: 'Scam Detector', desc: 'Real-time digital arrest scam detection with AI.' },
  { path: '/currency-checker', icon: Banknote, name: 'Currency Check', desc: 'Identify counterfeit notes from a single photo.' },
  { path: '/fraud-network', icon: Network, name: 'Fraud Network', desc: 'Map criminal rings using graph analysis.' },
  { path: '/crime-map', icon: Map, name: 'Crime Map', desc: 'Geo-spatial hotspots and resource deployment.' },
  { path: '/citizen-shield', icon: Shield, name: 'Citizen Shield', desc: 'Fraud protection for citizens in 12 languages.' },
]

export default function Landing() {
  const navigate = useNavigate()
  const complaints = useCountUp(1140000)
  const fraudAmount = useCountUp(1776)
  const increase = useCountUp(60)

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* NAVBAR */}
      <nav className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center">
              <Shield className="w-5 h-5" />
            </div>
            <span className="font-bold text-lg tracking-wide">KAVACH AI</span>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm text-slate-300">
            <button onClick={() => navigate('/scam-detector')} className="hover:text-white">Scam Detector</button>
            <button onClick={() => navigate('/currency-checker')} className="hover:text-white">Currency</button>
            <button onClick={() => navigate('/fraud-network')} className="hover:text-white">Network</button>
            <button onClick={() => navigate('/crime-map')} className="hover:text-white">Crime Map</button>
            <button onClick={() => navigate('/citizen-shield')} className="hover:text-white">Citizen Shield</button>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/login')}
              className="text-sm text-slate-300 hover:text-white px-3 py-2"
            >
              Sign In
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-lg text-sm font-medium"
            >
              Enter Command Center
            </button>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section
        className="relative overflow-hidden"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 0%, rgba(30,64,175,0.25), transparent 60%), linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
          backgroundSize: 'auto, 40px 40px, 40px 40px',
        }}
      >
        <div className="max-w-7xl mx-auto px-6 py-24 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-900/40 border border-blue-700 text-blue-300 text-xs mb-6">
            <Zap className="w-3.5 h-3.5" /> ET AI Hackathon 2026 — Problem Statement 6
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight">
            Defeating Digital Fraud
          </h1>
          <h2 className="text-3xl md:text-5xl font-bold text-blue-400 mt-2">
            Before It Strikes
          </h2>
          <p className="max-w-2xl mx-auto text-slate-300 mt-6 text-lg">
            KAVACH AI is a digital public safety platform that detects digital
            arrest scams, counterfeit currency, and fraud networks in real time —
            protecting citizens and empowering law enforcement across India.
          </p>
          <p className="text-orange-300 mt-4 text-xl font-semibold">सुरक्षा, हर कदम पर</p>
          <div className="flex items-center justify-center gap-4 mt-8 flex-wrap">
            <button
              onClick={() => navigate('/dashboard')}
              className="bg-blue-600 hover:bg-blue-500 px-6 py-3 rounded-lg font-semibold glow-blue"
            >
              Enter Command Center
            </button>
            <button
              onClick={() => navigate('/citizen-shield')}
              className="bg-slate-800 hover:bg-slate-700 border border-slate-700 px-6 py-3 rounded-lg font-semibold"
            >
              Citizen Protection
            </button>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard
            value={`${(complaints / 1000000).toFixed(2)}M+`}
            label="Cybercrime Complaints 2023"
          />
          <StatCard
            value={`₹${Math.round(fraudAmount).toLocaleString('en-IN')} Cr`}
            label="Digital Arrest Fraud (9 months 2024)"
          />
          <StatCard value={`${Math.round(increase)}%`} label="Year-over-year increase" />
        </div>
      </section>

      {/* PROBLEM */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center mb-10">The Threat Landscape</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass rounded-xl p-6 border border-slate-800">
            <VideoOff className="w-10 h-10 text-red-400 mb-4" />
            <h3 className="text-xl font-bold mb-3">Digital Arrest Scams</h3>
            <ul className="text-sm text-slate-300 space-y-2 list-disc list-inside">
              <li>Fraudsters impersonate CBI, ED and police on video calls</li>
              <li>Victims are "digitally arrested" and isolated for hours</li>
              <li>₹1,776 Cr lost in just 9 months of 2024</li>
            </ul>
          </div>
          <div className="glass rounded-xl p-6 border border-slate-800">
            <Banknote className="w-10 h-10 text-orange-400 mb-4" />
            <h3 className="text-xl font-bold mb-3">Counterfeit Currency</h3>
            <ul className="text-sm text-slate-300 space-y-2 list-disc list-inside">
              <li>Fake Indian currency notes (FICN) flood markets</li>
              <li>Bank tellers lack instant verification tools</li>
              <li>Funds terrorism and organised crime</li>
            </ul>
          </div>
          <div className="glass rounded-xl p-6 border border-slate-800">
            <Network className="w-10 h-10 text-yellow-400 mb-4" />
            <h3 className="text-xl font-bold mb-3">Fraud Networks</h3>
            <ul className="text-sm text-slate-300 space-y-2 list-disc list-inside">
              <li>Organised rings span states and mule accounts</li>
              <li>Hidden links go undetected across complaints</li>
              <li>Investigators lack a unified intelligence view</li>
            </ul>
          </div>
        </div>
      </section>

      {/* SOLUTION */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center mb-3">KAVACH: 5 AI Modules</h2>
        <p className="text-center text-slate-400 mb-10">One platform. Five lines of defence.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {MODULES.map((m) => {
            const Icon = m.icon
            return (
              <button
                key={m.path}
                onClick={() => navigate(m.path)}
                className="glass rounded-xl p-5 border border-slate-800 text-left hover:border-blue-500 hover:glow-blue transition-all"
              >
                <Icon className="w-8 h-8 text-blue-400 mb-3" />
                <h3 className="font-bold mb-1">{m.name}</h3>
                <p className="text-xs text-slate-400">{m.desc}</p>
              </button>
            )
          })}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center mb-10">How It Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass rounded-xl p-6 border border-blue-800 text-center">
            <Search className="w-10 h-10 text-blue-400 mx-auto mb-4" />
            <div className="text-blue-400 font-bold text-lg">Step 1 — DETECT</div>
            <p className="text-sm text-slate-300 mt-2">
              AI analyses calls, messages, images and complaints in real time.
            </p>
          </div>
          <div className="glass rounded-xl p-6 border border-orange-800 text-center">
            <Zap className="w-10 h-10 text-orange-400 mx-auto mb-4" />
            <div className="text-orange-400 font-bold text-lg">Step 2 — DISRUPT</div>
            <p className="text-sm text-slate-300 mt-2">
              Flag numbers, map networks and alert authorities instantly.
            </p>
          </div>
          <div className="glass rounded-xl p-6 border border-green-800 text-center">
            <ShieldCheck className="w-10 h-10 text-green-400 mx-auto mb-4" />
            <div className="text-green-400 font-bold text-lg">Step 3 — DEFEND</div>
            <p className="text-sm text-slate-300 mt-2">
              Empower citizens with multilingual guidance and helplines.
            </p>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-800 bg-slate-950">
        <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-blue-500" />
            <span className="font-semibold">KAVACH AI</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-slate-400">
            <span className="flex items-center gap-1">
              <AlertTriangle className="w-4 h-4 text-orange-400" /> Cybercrime Helpline: 1930
            </span>
            <span>cybercrime.gov.in</span>
          </div>
          <div className="text-xs text-slate-500">Built for ET AI Hackathon 2026</div>
        </div>
      </footer>
    </div>
  )
}
