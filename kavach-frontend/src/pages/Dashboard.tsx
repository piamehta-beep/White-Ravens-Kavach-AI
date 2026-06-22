import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import {
  Bell,
  ShieldCheck,
  Network,
  Banknote,
  Phone,
  Map,
  Shield,
  X,
  Search,
} from 'lucide-react'
import Sidebar from '../components/Sidebar'
import {
  getUnreadAlertCount,
  getAlerts,
  getComplaints,
  type Alert,
  type Complaint,
} from '../services/api'
import { MOCK_ALERTS, MOCK_COMPLAINTS, MOCK_STATS } from '../data/mockData'

const TREND_DATA = [
  { day: 'Mon', scams: 32, ficn: 12, networks: 2 },
  { day: 'Tue', scams: 41, ficn: 18, networks: 3 },
  { day: 'Wed', scams: 38, ficn: 15, networks: 2 },
  { day: 'Thu', scams: 52, ficn: 22, networks: 4 },
  { day: 'Fri', scams: 47, ficn: 19, networks: 3 },
  { day: 'Sat', scams: 61, ficn: 28, networks: 5 },
  { day: 'Sun', scams: 55, ficn: 24, networks: 4 },
]

const PIE_DATA = [
  { name: 'Digital Arrest', value: 38, color: '#ef4444' },
  { name: 'KYC Fraud', value: 24, color: '#f97316' },
  { name: 'Lottery', value: 14, color: '#eab308' },
  { name: 'Investment', value: 13, color: '#22c55e' },
  { name: 'Tech Support', value: 11, color: '#3b82f6' },
]

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

const SEVERITY_DOT: Record<string, string> = {
  CRITICAL: 'bg-red-500',
  HIGH: 'bg-orange-500',
  MEDIUM: 'bg-yellow-500',
  LOW: 'bg-slate-500',
}

function KpiCard({
  label,
  value,
  subtitle,
  trend,
  color,
  icon: Icon,
}: {
  label: string
  value: number | string
  subtitle: string
  trend: string
  color: string
  icon: any
}) {
  return (
    <div className="glass rounded-xl p-5 border border-slate-800">
      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-400">{label}</span>
        <Icon className={`w-5 h-5 ${color}`} />
      </div>
      <div className="text-3xl font-extrabold mt-2 animate-count">{value}</div>
      <div className="text-xs text-slate-500 mt-1">{subtitle}</div>
      <div className={`text-xs mt-1 ${color}`}>{trend}</div>
    </div>
  )
}

export default function Dashboard() {
  const navigate = useNavigate()
  const [alerts, setAlerts] = useState<Alert[]>(MOCK_ALERTS)
  const [complaints, setComplaints] = useState<Complaint[]>(MOCK_COMPLAINTS)
  const [alertCount, setAlertCount] = useState<number>(MOCK_STATS.alerts)
  const [isLoading, setIsLoading] = useState(true)
  const [now, setNow] = useState(new Date())
  const [search, setSearch] = useState('')
  const [selectedCase, setSelectedCase] = useState<Complaint | null>(null)
  const [showReport, setShowReport] = useState(false)

  useEffect(() => {
    const loadData = async () => {
      const [countRes, alertsRes, complaintsRes] = await Promise.allSettled([
        getUnreadAlertCount(),
        getAlerts(5),
        getComplaints(10),
      ])
      if (countRes.status === 'fulfilled') setAlertCount(countRes.value)
      if (alertsRes.status === 'fulfilled' && alertsRes.value.length > 0)
        setAlerts(alertsRes.value)
      if (complaintsRes.status === 'fulfilled' && complaintsRes.value.length > 0)
        setComplaints(complaintsRes.value)
      setIsLoading(false)
    }
    loadData()

    const poll = setInterval(async () => {
      try {
        const count = await getUnreadAlertCount()
        setAlertCount(count)
      } catch {
        /* keep existing */
      }
    }, 30000)

    return () => clearInterval(poll)
  }, [])

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const filteredComplaints = complaints.filter((c) => {
    const q = search.toLowerCase()
    return (
      c.case_id.toLowerCase().includes(q) ||
      c.fraud_type.toLowerCase().includes(q) ||
      c.city.toLowerCase().includes(q)
    )
  })

  const riskBadge = (score: number) => {
    if (score >= 85) return 'bg-red-900 text-red-300 border-red-700'
    if (score >= 70) return 'bg-orange-900 text-orange-300 border-orange-700'
    return 'bg-yellow-900 text-yellow-300 border-yellow-700'
  }

  return (
    <div className="flex bg-slate-950 min-h-screen">
      <Sidebar alertCount={alertCount} />

      <main className="flex-1 p-6 overflow-x-hidden">
        {/* TOP BAR */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">KAVACH Command Center</h1>
            <p className="text-sm text-slate-400">
              {now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}{' '}
              · {now.toLocaleTimeString('en-IN')}
            </p>
          </div>
          <button
            onClick={() => navigate('/alerts')}
            className="relative p-2 rounded-lg bg-slate-800 hover:bg-slate-700"
          >
            <Bell className="w-5 h-5" />
            {alertCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-[10px] flex items-center justify-center">
                {alertCount}
              </span>
            )}
          </button>
        </div>

        {/* KPI CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <KpiCard label="Active Alerts" value={alertCount} subtitle="Unread alerts" trend="▲ 12% today" color="text-red-400" icon={Bell} />
          <KpiCard label="Scams Intercepted" value={47} subtitle="Last 24 hours" trend="▲ 8% today" color="text-green-400" icon={ShieldCheck} />
          <KpiCard label="Fraud Networks" value={8} subtitle="Active rings tracked" trend="3 under raid" color="text-orange-400" icon={Network} />
          <KpiCard label="FICN Detected" value={134} subtitle="Counterfeit notes" trend="▲ 5% this week" color="text-purple-400" icon={Banknote} />
        </div>

        {/* CHARTS */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
          <div className="glass rounded-xl p-5 border border-slate-800">
            <h3 className="font-semibold mb-4">Fraud Incidents — Last 7 Days</h3>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={TREND_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="day" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }} />
                <Legend />
                <Line type="monotone" dataKey="scams" stroke="#ef4444" strokeWidth={2} name="Scams" />
                <Line type="monotone" dataKey="ficn" stroke="#f97316" strokeWidth={2} name="FICN" />
                <Line type="monotone" dataKey="networks" stroke="#22c55e" strokeWidth={2} name="Networks" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="glass rounded-xl p-5 border border-slate-800">
            <h3 className="font-semibold mb-4">Fraud Type Distribution</h3>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={PIE_DATA} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3}>
                  {PIE_DATA.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* SPLIT SECTION */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
          <div className="glass rounded-xl p-5 border border-slate-800">
            <h3 className="font-semibold mb-4">Recent Alerts Feed</h3>
            <div className="space-y-3">
              {alerts.slice(0, 5).map((a) => (
                <div key={a.id} className="flex items-start gap-3 p-3 rounded-lg bg-slate-900/60">
                  <div className={`mt-1.5 w-2.5 h-2.5 rounded-full ${SEVERITY_DOT[a.severity] || 'bg-slate-500'}`} />
                  <div className="flex-1">
                    <div className="text-sm font-medium">{a.title}</div>
                    <div className="text-xs text-slate-400">
                      {a.location}, {a.city} · {timeAgo(a.created_at)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass rounded-xl p-5 border border-slate-800">
            <h3 className="font-semibold mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => navigate('/scam-detector')} className="flex items-center gap-2 p-3 rounded-lg bg-slate-900/60 hover:bg-slate-800">
                <Phone className="w-5 h-5 text-red-400" /> Scam Detector
              </button>
              <button onClick={() => navigate('/currency-checker')} className="flex items-center gap-2 p-3 rounded-lg bg-slate-900/60 hover:bg-slate-800">
                <Banknote className="w-5 h-5 text-orange-400" /> Currency Check
              </button>
              <button onClick={() => navigate('/fraud-network')} className="flex items-center gap-2 p-3 rounded-lg bg-slate-900/60 hover:bg-slate-800">
                <Network className="w-5 h-5 text-yellow-400" /> Fraud Network
              </button>
              <button onClick={() => navigate('/crime-map')} className="flex items-center gap-2 p-3 rounded-lg bg-slate-900/60 hover:bg-slate-800">
                <Map className="w-5 h-5 text-blue-400" /> Crime Map
              </button>
            </div>
            <h4 className="font-semibold mt-5 mb-3 text-sm text-slate-300">Recent Activity</h4>
            <ul className="text-xs text-slate-400 space-y-2">
              <li>• Case KVCH-2026-MU-1008 escalated to raid team</li>
              <li>• 12 phone numbers flagged to TRAI</li>
              <li>• FICN cluster traced to Dadar market</li>
              <li>• Citizen shield handled 38 queries today</li>
            </ul>
          </div>
        </div>

        {/* CASE TABLE */}
        <div className="glass rounded-xl p-5 border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Active Investigations</h3>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search cases..."
                className="bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-sm w-56 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-400 border-b border-slate-800">
                  <th className="py-2 pr-4">Case ID</th>
                  <th className="py-2 pr-4">Type</th>
                  <th className="py-2 pr-4">Location</th>
                  <th className="py-2 pr-4">Risk</th>
                  <th className="py-2 pr-4">Time</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredComplaints.map((c) => (
                  <tr key={c.id} className="border-b border-slate-800/60 hover:bg-slate-900/40">
                    <td className="py-2 pr-4 font-mono text-xs">{c.case_id}</td>
                    <td className="py-2 pr-4 capitalize">{c.fraud_type.replace(/_/g, ' ')}</td>
                    <td className="py-2 pr-4">{c.city}</td>
                    <td className="py-2 pr-4">
                      <span className={`px-2 py-0.5 rounded-full border text-xs ${riskBadge(c.risk_score)}`}>
                        {c.risk_score}
                      </span>
                    </td>
                    <td className="py-2 pr-4 text-slate-400">{timeAgo(c.created_at)}</td>
                    <td className="py-2 pr-4 capitalize text-slate-300">{c.status}</td>
                    <td className="py-2 pr-4">
                      <button
                        onClick={() => {
                          setSelectedCase(c)
                          setShowReport(false)
                        }}
                        className="text-blue-400 hover:text-blue-300"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* CASE DETAIL MODAL */}
      {selectedCase && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="glass bg-slate-900 rounded-xl border border-slate-700 max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <Shield className="w-5 h-5 text-blue-400" /> {selectedCase.case_id}
                </h3>
                <p className="text-sm text-slate-400 capitalize">
                  {selectedCase.fraud_type.replace(/_/g, ' ')} · {selectedCase.city}
                </p>
              </div>
              <button onClick={() => setSelectedCase(null)} className="p-1 rounded hover:bg-slate-800">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm mb-4">
              <div className="bg-slate-800/60 rounded-lg p-3">
                <div className="text-slate-400">Risk Score</div>
                <div className="text-lg font-bold">{selectedCase.risk_score}</div>
              </div>
              <div className="bg-slate-800/60 rounded-lg p-3">
                <div className="text-slate-400">AI Verdict</div>
                <div className="text-lg font-bold">{selectedCase.ai_verdict}</div>
              </div>
              <div className="bg-slate-800/60 rounded-lg p-3">
                <div className="text-slate-400">Phone</div>
                <div className="font-mono">{selectedCase.phone_number}</div>
              </div>
              <div className="bg-slate-800/60 rounded-lg p-3">
                <div className="text-slate-400">Amount at Risk</div>
                <div className="font-bold">₹{selectedCase.amount_at_risk.toLocaleString('en-IN')}</div>
              </div>
            </div>

            <div className="mb-4">
              <h4 className="font-semibold mb-1">Description</h4>
              <p className="text-sm text-slate-300">{selectedCase.description}</p>
            </div>

            <div className="mb-4">
              <h4 className="font-semibold mb-2">Timeline</h4>
              <ul className="text-sm text-slate-300 space-y-1 border-l border-slate-700 pl-4">
                <li>Complaint registered — {timeAgo(selectedCase.created_at)}</li>
                <li>AI analysis completed — verdict {selectedCase.ai_verdict}</li>
                <li>Status set to {selectedCase.status}</li>
              </ul>
            </div>

            <div className="mb-4">
              <h4 className="font-semibold mb-2">Evidence</h4>
              <ul className="text-sm text-slate-300 list-disc list-inside">
                <li>Call/message transcript</li>
                <li>Linked phone number {selectedCase.phone_number}</li>
                <li>Transaction trace (if any)</li>
              </ul>
            </div>

            <button
              onClick={() => setShowReport((s) => !s)}
              className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-lg text-sm font-medium"
            >
              {showReport ? 'Hide Report' : 'Generate Report'}
            </button>

            {showReport && (
              <pre className="mt-4 bg-slate-950 border border-slate-700 rounded-lg p-4 text-xs text-slate-300 whitespace-pre-wrap">
{`KAVACH AI — INVESTIGATION REPORT
================================
Case ID      : ${selectedCase.case_id}
Fraud Type   : ${selectedCase.fraud_type.replace(/_/g, ' ')}
City         : ${selectedCase.city}
Phone        : ${selectedCase.phone_number}
Risk Score   : ${selectedCase.risk_score}/100
AI Verdict   : ${selectedCase.ai_verdict}
Amount Risk  : ₹${selectedCase.amount_at_risk.toLocaleString('en-IN')}
Status       : ${selectedCase.status}

Summary
-------
${selectedCase.description}

Recommended Action
------------------
Escalate to local cyber cell. Flag phone number to TRAI/I4C.
Notify victim via cybercrime helpline 1930.`}
              </pre>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
