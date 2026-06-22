import { useState, useEffect, useRef } from 'react'
import toast from 'react-hot-toast'
import { Bell, X, Radio } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import { getAlerts, markAlertRead, type Alert } from '../services/api'
import { MOCK_ALERTS } from '../data/mockData'

type Filter = 'ALL' | 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'
const FILTERS: Filter[] = ['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW']

const SEVERITY_STYLE: Record<string, { dot: string; badge: string }> = {
  CRITICAL: { dot: 'bg-red-500', badge: 'bg-red-900 text-red-300' },
  HIGH: { dot: 'bg-orange-500', badge: 'bg-orange-900 text-orange-300' },
  MEDIUM: { dot: 'bg-yellow-500', badge: 'bg-yellow-900 text-yellow-300' },
  LOW: { dot: 'bg-slate-500', badge: 'bg-slate-800 text-slate-300' },
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

export default function AlertsFeed() {
  const [alerts, setAlerts] = useState<Alert[]>(MOCK_ALERTS)
  const [filter, setFilter] = useState<Filter>('ALL')
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState(new Date())
  const [showReport, setShowReport] = useState(false)
  const knownIds = useRef<Set<number>>(new Set())

  useEffect(() => {
    const load = async (notify: boolean) => {
      try {
        const data = await getAlerts(50)
        if (data && data.length > 0) {
          if (notify) {
            const fresh = data.filter((a) => !knownIds.current.has(a.id))
            if (fresh.length > 0) {
              toast(`${fresh.length} new alert(s)`, { icon: '🔔' })
            }
          }
          data.forEach((a) => knownIds.current.add(a.id))
          setAlerts(data)
        }
      } catch {
        if (!notify) {
          MOCK_ALERTS.forEach((a) => knownIds.current.add(a.id))
        }
      } finally {
        setIsLoading(false)
        setLastUpdated(new Date())
      }
    }

    MOCK_ALERTS.forEach((a) => knownIds.current.add(a.id))
    load(false)

    const poll = setInterval(() => load(true), 15000)
    return () => clearInterval(poll)
  }, [])

  useEffect(() => {
    const timer = setInterval(() => setLastUpdated(new Date()), 5000)
    return () => clearInterval(timer)
  }, [])

  const counts = {
    CRITICAL: alerts.filter((a) => a.severity === 'CRITICAL').length,
    HIGH: alerts.filter((a) => a.severity === 'HIGH').length,
    MEDIUM: alerts.filter((a) => a.severity === 'MEDIUM').length,
    LOW: alerts.filter((a) => a.severity === 'LOW').length,
  }

  const filtered = filter === 'ALL' ? alerts : alerts.filter((a) => a.severity === filter)

  const handleMarkRead = async (alert: Alert) => {
    setAlerts((prev) => prev.map((a) => (a.id === alert.id ? { ...a, is_read: true } : a)))
    try {
      await markAlertRead(alert.id)
    } catch {
      /* optimistic update already applied */
    }
  }

  const markAllRead = () => {
    setAlerts((prev) => prev.map((a) => ({ ...a, is_read: true })))
    alerts.forEach((a) => {
      if (!a.is_read) markAlertRead(a.id).catch(() => {})
    })
    toast.success('All alerts marked read')
  }

  const unreadCount = alerts.filter((a) => !a.is_read).length

  return (
    <div className="flex bg-slate-950 min-h-screen">
      <Sidebar alertCount={unreadCount} />
      <main className="flex-1 p-6 overflow-x-hidden">
        {/* HEADER */}
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Bell className="w-6 h-6 text-red-400" /> Real-Time Alert Feed
            </h1>
            <p className="text-sm text-green-400 flex items-center gap-1">
              <Radio className="w-4 h-4 animate-pulse" /> LIVE — Monitoring 847 data streams
            </p>
          </div>
          <div className="text-xs text-slate-500">Last updated: {lastUpdated.toLocaleTimeString('en-IN')}</div>
        </div>

        {/* STATS BAR */}
        <div className="glass rounded-xl border border-slate-800 p-4 mb-4 flex flex-wrap items-center gap-4">
          <span className="text-sm">
            <span className="text-red-400 font-bold">{counts.CRITICAL}</span> Critical
          </span>
          <span className="text-sm">
            <span className="text-orange-400 font-bold">{counts.HIGH}</span> High
          </span>
          <span className="text-sm">
            <span className="text-yellow-400 font-bold">{counts.MEDIUM}</span> Medium
          </span>
          <span className="text-sm">
            <span className="text-slate-400 font-bold">{counts.LOW}</span> Low
          </span>
          <button
            onClick={markAllRead}
            className="ml-auto bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg text-sm"
          >
            Mark All Read
          </button>
        </div>

        {/* FILTER PILLS */}
        <div className="flex gap-2 mb-4 flex-wrap">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-sm border ${
                filter === f
                  ? 'bg-blue-600 border-blue-500 text-white'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* ALERT LIST */}
        {isLoading ? (
          <div className="glass rounded-xl border border-slate-800 p-8 text-center text-slate-400">Loading alerts…</div>
        ) : (
          <div className="space-y-3">
            {filtered.map((a) => {
              const style = SEVERITY_STYLE[a.severity] || SEVERITY_STYLE.LOW
              return (
                <div
                  key={a.id}
                  className={`glass rounded-xl border p-4 animate-count ${
                    a.is_read ? 'border-slate-800 bg-slate-900/40' : 'border-slate-700 bg-slate-900/70'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className={`w-2.5 h-2.5 rounded-full ${style.dot}`} />
                    <span className={`text-xs px-2 py-0.5 rounded-full ${style.badge}`}>{a.severity}</span>
                    <span className="text-sm font-medium capitalize">{a.alert_type.replace(/_/g, ' ')}</span>
                    <span className="text-xs text-slate-500 ml-auto">{timeAgo(a.created_at)}</span>
                  </div>
                  <div className="text-sm font-semibold">{a.title}</div>
                  <div className="text-xs text-slate-400">
                    {a.location}, {a.city}
                    {a.amount_at_risk > 0 && ` · ₹${a.amount_at_risk.toLocaleString('en-IN')}`}
                  </div>
                  <div className="text-sm text-slate-300 mt-1">{a.description}</div>
                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={() => {
                        setSelectedAlert(a)
                        setShowReport(false)
                      }}
                      className="text-blue-400 hover:text-blue-300 text-sm"
                    >
                      View Details
                    </button>
                    {!a.is_read && (
                      <button onClick={() => handleMarkRead(a)} className="text-slate-400 hover:text-white text-sm">
                        Mark Read
                      </button>
                    )}
                    <button className="text-slate-400 hover:text-white text-sm">Assign</button>
                  </div>
                </div>
              )
            })}
            {filtered.length === 0 && (
              <div className="glass rounded-xl border border-slate-800 p-8 text-center text-slate-400">
                No alerts for this filter.
              </div>
            )}
          </div>
        )}
      </main>

      {/* DETAIL MODAL */}
      {selectedAlert && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="glass bg-slate-900 rounded-xl border border-slate-700 max-w-xl w-full max-h-[85vh] overflow-y-auto p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-xl font-bold">{selectedAlert.title}</h3>
                <p className="text-sm text-slate-400 capitalize">{selectedAlert.alert_type.replace(/_/g, ' ')}</p>
              </div>
              <button onClick={() => setSelectedAlert(null)} className="p-1 rounded hover:bg-slate-800">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm mb-4">
              <div className="bg-slate-800/60 rounded-lg p-3">
                <div className="text-slate-400">Severity</div>
                <div className="font-bold">{selectedAlert.severity}</div>
              </div>
              <div className="bg-slate-800/60 rounded-lg p-3">
                <div className="text-slate-400">Location</div>
                <div className="font-bold">{selectedAlert.location}, {selectedAlert.city}</div>
              </div>
              <div className="bg-slate-800/60 rounded-lg p-3">
                <div className="text-slate-400">Amount at Risk</div>
                <div className="font-bold">₹{selectedAlert.amount_at_risk.toLocaleString('en-IN')}</div>
              </div>
              <div className="bg-slate-800/60 rounded-lg p-3">
                <div className="text-slate-400">Case ID</div>
                <div className="font-mono text-xs">KVCH-2026-AL-{selectedAlert.id.toString().padStart(4, '0')}</div>
              </div>
            </div>

            <div className="mb-4">
              <h4 className="font-semibold mb-1">Description</h4>
              <p className="text-sm text-slate-300">{selectedAlert.description}</p>
            </div>

            <div className="mb-4">
              <h4 className="font-semibold mb-2">Timeline</h4>
              <ul className="text-sm text-slate-300 space-y-1 border-l border-slate-700 pl-4">
                <li>Alert raised — {timeAgo(selectedAlert.created_at)}</li>
                <li>Severity classified as {selectedAlert.severity}</li>
                <li>Routed to {selectedAlert.city} cyber cell</li>
              </ul>
            </div>

            <div className="mb-4">
              <h4 className="font-semibold mb-2">Evidence</h4>
              <ul className="text-sm text-slate-300 list-disc list-inside">
                <li>Source data stream capture</li>
                <li>Linked complaint records</li>
                <li>Geo-tagged incident location</li>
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
{`KAVACH AI — ALERT REPORT
========================
Title     : ${selectedAlert.title}
Type      : ${selectedAlert.alert_type.replace(/_/g, ' ')}
Severity  : ${selectedAlert.severity}
Location  : ${selectedAlert.location}, ${selectedAlert.city}
Amount    : ₹${selectedAlert.amount_at_risk.toLocaleString('en-IN')}
Raised    : ${new Date(selectedAlert.created_at).toLocaleString('en-IN')}

Details
-------
${selectedAlert.description}

Action
------
Notify field unit. Cross-reference with fraud network graph.
Escalate to I4C if amount at risk exceeds ₹1,00,000.`}
              </pre>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
