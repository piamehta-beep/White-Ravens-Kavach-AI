import { useState, useEffect, useRef } from 'react'
import toast from 'react-hot-toast'
import {
  Phone,
  Play,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  MessageSquare,
  Smartphone,
  Landmark,
  AlertTriangle,
} from 'lucide-react'
import Sidebar from '../components/Sidebar'
import { analyzeScamText, type ScamAnalysisResult } from '../services/api'

const SCAM_SCRIPT =
  'Hello, I am calling from the Central Bureau of Investigation. ' +
  'My name is Deputy Commissioner Arvind Sharma, badge number CBI-4521. ' +
  'Your Aadhaar number has been linked to a serious money laundering case ' +
  'involving Rs 45 crore in drug trafficking. You are hereby under ' +
  'digital arrest. Do not disconnect this call under any circumstances ' +
  'and do not inform any family members or you will face additional charges. ' +
  'To avoid immediate physical arrest and protect your family from ' +
  'embarrassment, you must transfer Rs 2,50,000 to this UPI ID within ' +
  'the next 2 hours. This is your final warning.'

const HIGH_RISK: Record<string, number> = {
  CBI: 15,
  ED: 15,
  'Income Tax': 15,
  arrested: 12,
  'digital arrest': 20,
  'money laundering': 15,
  Aadhaar: 10,
  'do not inform': 20,
  'keep secret': 20,
  'do not tell': 20,
}
const FINANCIAL: Record<string, number> = {
  transfer: 20,
  UPI: 15,
  pay: 10,
  'gift card': 15,
}
const URGENCY: Record<string, number> = {
  immediately: 10,
  within: 8,
  urgent: 8,
  'last chance': 12,
}

function scoreText(text: string): number {
  const lower = text.toLowerCase()
  let score = 0
  const all = { ...HIGH_RISK, ...FINANCIAL, ...URGENCY }
  for (const [kw, weight] of Object.entries(all)) {
    if (lower.includes(kw.toLowerCase())) score += weight
  }
  return Math.min(100, score)
}

const INDICATORS = [
  { label: 'Government agency claim', test: (t: string) => /cbi|ed\b|income tax/i.test(t) },
  { label: 'Threat of arrest', test: (t: string) => /arrest/i.test(t) },
  { label: 'Identity document mentioned', test: (t: string) => /aadhaar|pan/i.test(t) },
  { label: 'Isolation command', test: (t: string) => /do not inform|do not tell|keep secret/i.test(t) },
  { label: 'Urgency pressure', test: (t: string) => /2 hours|immediately|within|last warning/i.test(t) },
  { label: 'Financial demand', test: (t: string) => /transfer|upi|pay/i.test(t) },
]

const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'hi', name: 'Hindi' },
  { code: 'ta', name: 'Tamil' },
  { code: 'te', name: 'Telugu' },
  { code: 'kn', name: 'Kannada' },
  { code: 'ml', name: 'Malayalam' },
  { code: 'bn', name: 'Bengali' },
  { code: 'mr', name: 'Marathi' },
]

function gaugeColor(score: number): string {
  if (score <= 30) return '#22c55e'
  if (score <= 60) return '#eab308'
  if (score <= 80) return '#f97316'
  return '#ef4444'
}

function RiskGauge({ score }: { score: number }) {
  const radius = 80
  const circumference = Math.PI * radius
  const offset = circumference - (score / 100) * circumference
  return (
    <div className="relative w-[220px] h-[130px] mx-auto">
      <svg width="220" height="130" viewBox="0 0 220 130">
        <path d="M 20 120 A 80 80 0 0 1 200 120" fill="none" stroke="#1e293b" strokeWidth="16" strokeLinecap="round" />
        <path
          d="M 20 120 A 80 80 0 0 1 200 120"
          fill="none"
          stroke={gaugeColor(score)}
          strokeWidth="16"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.3s, stroke 0.3s' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-end pb-1">
        <span className="text-4xl font-extrabold" style={{ color: gaugeColor(score) }}>
          {Math.round(score)}
        </span>
        <span className="text-xs text-slate-400">Risk Score</span>
      </div>
    </div>
  )
}

export default function ScamDetector() {
  const [transcriptText, setTranscriptText] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<ScamAnalysisResult | null>(null)
  const [riskScore, setRiskScore] = useState(0)
  const [selectedLanguage, setSelectedLanguage] = useState('en')
  const [isSimulating, setIsSimulating] = useState(false)
  const [simulationText, setSimulationText] = useState('')
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [])

  const runSimulation = () => {
    if (isSimulating) return
    setIsSimulating(true)
    setSimulationText('')
    setRiskScore(0)
    setResult(null)

    let idx = 0
    intervalRef.current = setInterval(() => {
      idx++
      const current = SCAM_SCRIPT.slice(0, idx)
      setSimulationText(current)
      setRiskScore(scoreText(current))

      if (idx >= SCAM_SCRIPT.length) {
        if (intervalRef.current) clearInterval(intervalRef.current)
        finishSimulation()
      }
    }, 40)
  }

  const finishSimulation = async () => {
    setIsSimulating(false)
    setIsLoading(true)
    try {
      const res = await analyzeScamText(SCAM_SCRIPT, selectedLanguage)
      setResult(res)
      setRiskScore(res.risk_score)
    } catch {
      // Offline fallback — synthesise a result from local scoring
      setResult({
        success: true,
        risk_score: scoreText(SCAM_SCRIPT),
        verdict: 'SCAM',
        scam_type: 'Digital Arrest',
        confidence: 96,
        indicators_found: ['CBI impersonation', 'Digital arrest threat', 'UPI payment demand'],
        psychological_tactics: ['Authority', 'Fear', 'Urgency', 'Isolation'],
        recommended_action: 'Disconnect immediately and call 1930. Do not transfer any money.',
        explanation:
          'This is a classic digital arrest scam impersonating the CBI. No real agency arrests people over a phone call.',
        urgency_level: 'CRITICAL',
        case_id: 'KVCH-2026-XX-0000',
        timestamp: new Date().toISOString(),
      })
      toast('Backend offline — showing demo analysis', { icon: '⚠️' })
    } finally {
      setIsLoading(false)
    }
  }

  const handleManualAnalyze = async () => {
    if (!transcriptText.trim()) {
      toast.error('Please paste some text to analyze')
      return
    }
    setIsLoading(true)
    setResult(null)
    try {
      const res = await analyzeScamText(transcriptText, selectedLanguage)
      setResult(res)
      setRiskScore(res.risk_score)
    } catch {
      const localScore = scoreText(transcriptText)
      setResult({
        success: true,
        risk_score: localScore,
        verdict: localScore > 60 ? 'SCAM' : localScore > 30 ? 'SUSPICIOUS' : 'SAFE',
        scam_type: localScore > 60 ? 'Possible fraud' : null,
        confidence: 50,
        indicators_found: INDICATORS.filter((i) => i.test(transcriptText)).map((i) => i.label),
        psychological_tactics: [],
        recommended_action: 'Call 1930 if unsure. Never share OTP or transfer money.',
        explanation: 'Backend offline — this is a local keyword-based estimate.',
        urgency_level: localScore > 80 ? 'CRITICAL' : 'MEDIUM',
        case_id: 'KVCH-2026-XX-0000',
        timestamp: new Date().toISOString(),
      })
      setRiskScore(localScore)
      toast('Backend offline — showing demo analysis', { icon: '⚠️' })
    } finally {
      setIsLoading(false)
    }
  }

  const activeText = isSimulating || simulationText ? simulationText : transcriptText
  const showAlertSequence = riskScore > 85

  return (
    <div className="flex bg-slate-950 min-h-screen">
      <Sidebar />
      <main className="flex-1 p-6 overflow-x-hidden">
        <div className="mb-6">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Phone className="w-6 h-6 text-red-400" /> Scam Detector
          </h1>
          <p className="text-sm text-slate-400">Real-time digital arrest scam detection</p>
        </div>

        {/* LIVE SIMULATION + GAUGE */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
          <div className="glass rounded-xl p-5 border border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Live Call Analysis Simulator</h3>
              <button
                onClick={runSimulation}
                disabled={isSimulating}
                className="flex items-center gap-2 bg-red-600 hover:bg-red-500 disabled:opacity-50 px-3 py-1.5 rounded-lg text-sm font-medium"
              >
                <Play className="w-4 h-4" /> Run Live Simulation
              </button>
            </div>

            {isSimulating && (
              <div className="flex items-center gap-3 mb-3 p-3 rounded-lg bg-red-900/30 border border-red-800">
                <Phone className="w-5 h-5 text-red-400 animate-bounce" />
                <span className="text-sm text-red-300">Incoming call in progress — analyzing live…</span>
              </div>
            )}

            <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 h-56 overflow-y-auto text-sm text-slate-300 whitespace-pre-wrap font-mono">
              {activeText || 'Press "Run Live Simulation" to see a real-world digital arrest script analysed in real time.'}
              {isSimulating && <span className="inline-block w-2 h-4 bg-red-400 ml-0.5 animate-pulse" />}
            </div>
          </div>

          <div className="glass rounded-xl p-5 border border-slate-800">
            <h3 className="font-semibold mb-2">Risk Assessment</h3>
            <RiskGauge score={riskScore} />
            <div className="mt-4 space-y-2">
              {INDICATORS.map((ind) => {
                const ticked = ind.test(activeText)
                return (
                  <label key={ind.label} className="flex items-center gap-2 text-sm">
                    <span
                      className={`w-4 h-4 rounded border flex items-center justify-center text-[10px] ${
                        ticked ? 'bg-red-600 border-red-600 text-white' : 'border-slate-600 text-transparent'
                      }`}
                    >
                      ✓
                    </span>
                    <span className={ticked ? 'text-red-300' : 'text-slate-400'}>{ind.label}</span>
                  </label>
                )
              })}
            </div>
          </div>
        </div>

        {/* ALERT SEQUENCE */}
        {showAlertSequence && (
          <div className="mb-6">
            <div className="bg-red-700 text-white font-bold text-center py-3 rounded-lg mb-3 animate-pulse">
              ⚡ CONFIRMED SCAM DETECTED
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="glass rounded-lg p-4 border border-blue-700 animate-count">
                <MessageSquare className="w-5 h-5 text-blue-400 mb-2" />
                <div className="font-semibold text-blue-300">SMS Alert</div>
                <div className="text-xs text-slate-400">Victim notified instantly</div>
              </div>
              <div className="glass rounded-lg p-4 border border-orange-700 animate-count">
                <Smartphone className="w-5 h-5 text-orange-400 mb-2" />
                <div className="font-semibold text-orange-300">TRAI Alert</div>
                <div className="text-xs text-slate-400">Number flagged for spoofing</div>
              </div>
              <div className="glass rounded-lg p-4 border border-red-700 animate-count">
                <ShieldAlert className="w-5 h-5 text-red-400 mb-2" />
                <div className="font-semibold text-red-300">I4C Alert</div>
                <div className="text-xs text-slate-400">Case auto-created</div>
              </div>
            </div>
          </div>
        )}

        {/* RESULTS */}
        {(isLoading || result) && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {isLoading ? (
              <div className="col-span-full glass rounded-xl p-8 border border-slate-800 flex items-center justify-center gap-3 text-slate-400">
                <Loader2 className="w-5 h-5 animate-spin" /> Analyzing with AI…
              </div>
            ) : (
              result && (
                <>
                  <div className="glass rounded-xl p-5 border border-slate-800">
                    <div className="text-xs text-slate-400 mb-2">Verdict</div>
                    <div
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg font-bold ${
                        result.verdict === 'SCAM'
                          ? 'bg-red-900 text-red-300'
                          : result.verdict === 'SAFE'
                          ? 'bg-green-900 text-green-300'
                          : 'bg-yellow-900 text-yellow-300'
                      }`}
                    >
                      {result.verdict === 'SAFE' ? <ShieldCheck className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
                      {result.verdict}
                    </div>
                    <div className="text-xs text-slate-500 mt-2">Urgency: {result.urgency_level}</div>
                  </div>

                  <div className="glass rounded-xl p-5 border border-slate-800">
                    <div className="text-xs text-slate-400 mb-1">Scam Type</div>
                    <div className="font-semibold">{result.scam_type || 'None detected'}</div>
                    <div className="text-xs text-slate-500 mt-2">Confidence: {result.confidence}%</div>
                  </div>

                  <div className="glass rounded-xl p-5 border border-slate-800">
                    <div className="text-xs text-slate-400 mb-1 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" /> Recommended Action
                    </div>
                    <div className="text-sm">{result.recommended_action}</div>
                  </div>

                  <div className="glass rounded-xl p-5 border border-slate-800">
                    <div className="text-xs text-slate-400 mb-1">Tactics Found</div>
                    <div className="flex flex-wrap gap-1">
                      {(result.psychological_tactics || []).map((t, i) => (
                        <span key={i} className="text-xs bg-slate-800 px-2 py-0.5 rounded-full">
                          {t}
                        </span>
                      ))}
                      {(result.psychological_tactics || []).length === 0 && (
                        <span className="text-xs text-slate-500">None</span>
                      )}
                    </div>
                  </div>

                  <div className="col-span-full glass rounded-xl p-5 border border-slate-800">
                    <div className="text-xs text-slate-400 mb-1">Explanation</div>
                    <p className="text-sm text-slate-300">{result.explanation}</p>
                    <div className="text-xs text-slate-500 mt-2">Case ID: {result.case_id}</div>
                  </div>
                </>
              )
            )}
          </div>
        )}

        {/* MANUAL ANALYSIS */}
        <div className="glass rounded-xl p-5 border border-slate-800">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold flex items-center gap-2">
              <Landmark className="w-5 h-5 text-blue-400" /> Manual Analysis
            </h3>
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>
          <textarea
            value={transcriptText}
            onChange={(e) => setTranscriptText(e.target.value)}
            placeholder="Paste a suspicious call transcript, SMS or message here…"
            className="w-full h-32 bg-slate-950 border border-slate-700 rounded-lg p-3 text-sm focus:outline-none focus:border-blue-500"
          />
          <button
            onClick={handleManualAnalyze}
            disabled={isLoading}
            className="mt-3 flex items-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 px-4 py-2 rounded-lg text-sm font-medium"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            Analyze Now
          </button>
        </div>
      </main>
    </div>
  )
}
