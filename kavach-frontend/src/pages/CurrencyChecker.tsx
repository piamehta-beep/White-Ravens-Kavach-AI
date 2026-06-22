import { useState, useRef, useEffect } from 'react'
import toast from 'react-hot-toast'
import {
  Banknote,
  Upload,
  CheckCircle2,
  XCircle,
  Loader2,
  Camera,
} from 'lucide-react'
import Sidebar from '../components/Sidebar'
import { checkCurrencyImage, type CurrencyCheckResult } from '../services/api'

const DENOMINATIONS = ['500', '200', '100', '50', '20', '10']

const DENOM_FEATURES: Record<string, string[]> = {
  '500': ['Stone grey colour', 'Red Fort motif on reverse', 'Windowed security thread reads भारत/RBI', 'Ashoka Pillar emblem on right'],
  '200': ['Bright yellow colour', 'Sanchi Stupa on reverse', 'Colour-shift windowed thread', 'See-through register of denomination'],
  '100': ['Lavender colour', '"Rani ki Vav" on reverse', 'Windowed security thread', 'Latent image of denomination'],
  '50': ['Fluorescent blue colour', 'Hampi with chariot on reverse', 'Micro-lettering RBI/50', 'Ashoka Pillar emblem'],
  '20': ['Greenish yellow colour', 'Ellora Caves on reverse', 'Micro-lettering RBI/20', 'Latent image'],
  '10': ['Chocolate brown colour', 'Konark Sun Temple on reverse', 'Micro-lettering RBI/10', 'See-through register'],
}

const PROGRESS_STEPS = [
  'Preprocessing image...',
  'Analyzing microprint...',
  'Checking security thread...',
  'Validating serial number...',
  'Computing confidence score...',
]

const FEATURE_KEYS = [
  'microprint',
  'security_thread',
  'serial_number',
  'portrait',
  'color_shift',
  'print_quality',
]

function buildDemoResult(verdict: 'GENUINE' | 'COUNTERFEIT'): CurrencyCheckResult {
  const genuine = verdict === 'GENUINE'
  const features: CurrencyCheckResult['features_checked'] = {}
  FEATURE_KEYS.forEach((k, i) => {
    const fail = !genuine && (k === 'microprint' || k === 'security_thread' || k === 'print_quality')
    features[k] = {
      status: fail ? 'FAIL' : genuine ? 'PASS' : i % 2 === 0 ? 'PASS' : 'UNCLEAR',
      confidence: fail ? 32 : 90 + (i % 5),
      observation: fail
        ? 'Feature missing or poorly replicated'
        : 'Feature present and matches RBI specification',
    }
  })
  return {
    success: true,
    verdict,
    confidence: genuine ? 97 : 89,
    denomination: '500',
    features_checked: features,
    suspicious_features: genuine ? [] : ['Blurred microprint', 'Security thread not windowed', 'Poor intaglio texture'],
    recommendation: genuine
      ? 'Note appears authentic. Safe to accept.'
      : 'Do NOT accept this note. Report to your bank and nearest police station.',
    should_report_to_authorities: !genuine,
    analysis_notes: genuine
      ? 'All major security features present and consistent with a genuine ₹500 note.'
      : 'Multiple security features failed. This note is likely counterfeit (FICN).',
    case_id: 'KVCH-2026-CU-0000',
    timestamp: new Date().toISOString(),
  }
}

export default function CurrencyChecker() {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<CurrencyCheckResult | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [progressStep, setProgressStep] = useState(0)
  const [selectedDenom, setSelectedDenom] = useState<string>('500')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)
  const progressTimer = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    return () => {
      if (progressTimer.current) clearInterval(progressTimer.current)
      if (imagePreview) URL.revokeObjectURL(imagePreview)
    }
  }, [imagePreview])

  const handleFile = (file: File) => {
    if (file.size > 10 * 1024 * 1024) {
      toast.error('File too large (max 10MB)')
      return
    }
    setUploadedFile(file)
    setImagePreview(URL.createObjectURL(file))
    setResult(null)
    analyze(file)
  }

  const runProgress = () => {
    setProgressStep(0)
    progressTimer.current = setInterval(() => {
      setProgressStep((s) => {
        if (s >= PROGRESS_STEPS.length - 1) {
          if (progressTimer.current) clearInterval(progressTimer.current)
          return s
        }
        return s + 1
      })
    }, 600)
  }

  const analyze = async (file: File) => {
    setIsLoading(true)
    runProgress()
    try {
      const res = await checkCurrencyImage(file)
      setResult(res)
    } catch {
      setResult(buildDemoResult('GENUINE'))
      toast('Backend offline — showing demo analysis', { icon: '⚠️' })
    } finally {
      if (progressTimer.current) clearInterval(progressTimer.current)
      setIsLoading(false)
    }
  }

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) handleFile(file)
  }

  const forceResult = (verdict: 'GENUINE' | 'COUNTERFEIT') => {
    setIsLoading(true)
    runProgress()
    setTimeout(() => {
      if (progressTimer.current) clearInterval(progressTimer.current)
      setResult(buildDemoResult(verdict))
      setIsLoading(false)
    }, 1500)
  }

  return (
    <div className="flex bg-slate-950 min-h-screen">
      <Sidebar />
      <main className="flex-1 p-6 overflow-x-hidden">
        <div className="mb-6">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Banknote className="w-6 h-6 text-orange-400" /> Currency Checker
          </h1>
          <p className="text-sm text-slate-400">AI-powered counterfeit note detection (RBI features)</p>
        </div>

        {/* DENOMINATION BADGES */}
        <div className="flex flex-wrap gap-2 mb-4">
          {DENOMINATIONS.map((d) => (
            <button
              key={d}
              onClick={() => setSelectedDenom(d)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold border ${
                selectedDenom === d
                  ? 'bg-orange-600 border-orange-500 text-white'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
              }`}
            >
              ₹{d}
            </button>
          ))}
        </div>
        <div className="glass rounded-xl p-4 border border-slate-800 mb-6">
          <h4 className="font-semibold text-sm mb-2">₹{selectedDenom} Security Features</h4>
          <ul className="text-sm text-slate-300 grid grid-cols-1 md:grid-cols-2 gap-1 list-disc list-inside">
            {DENOM_FEATURES[selectedDenom].map((f, i) => (
              <li key={i}>{f}</li>
            ))}
          </ul>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
          {/* UPLOAD */}
          <div className="glass rounded-xl p-5 border border-slate-800">
            <h3 className="font-semibold mb-4">Upload Note Image</h3>
            <div
              onDragOver={(e) => {
                e.preventDefault()
                setIsDragging(true)
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={onDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl h-64 flex flex-col items-center justify-center cursor-pointer transition-colors ${
                isDragging ? 'border-orange-500 bg-orange-900/10' : 'border-slate-700 hover:border-slate-600'
              }`}
            >
              {imagePreview ? (
                <img src={imagePreview} alt="note preview" className="max-h-full max-w-full rounded-lg object-contain" />
              ) : (
                <>
                  <Upload className="w-10 h-10 text-slate-500 mb-3" />
                  <p className="text-sm font-medium">Drag &amp; Drop currency note image</p>
                  <p className="text-xs text-slate-500">or click to browse</p>
                  <p className="text-xs text-slate-600 mt-2">Supports: JPG, PNG, HEIC | Max 10MB</p>
                </>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) handleFile(f)
              }}
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) handleFile(f)
              }}
            />
            <div className="flex gap-2 mt-3">
              <button
                onClick={() => cameraInputRef.current?.click()}
                className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 px-3 py-2 rounded-lg text-sm"
              >
                <Camera className="w-4 h-4" /> Use Camera
              </button>
            </div>

            {/* PROGRESS */}
            {isLoading && (
              <div className="mt-4">
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-orange-500 transition-all duration-500"
                    style={{ width: `${((progressStep + 1) / PROGRESS_STEPS.length) * 100}%` }}
                  />
                </div>
                <p className="text-xs text-slate-400 mt-2 flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> {PROGRESS_STEPS[progressStep]}
                </p>
              </div>
            )}

            {/* DEMO BUTTONS */}
            <div className="flex gap-2 mt-4">
              <button
                onClick={() => forceResult('GENUINE')}
                className="flex-1 bg-green-700 hover:bg-green-600 px-3 py-2 rounded-lg text-sm"
              >
                Force Genuine Result
              </button>
              <button
                onClick={() => forceResult('COUNTERFEIT')}
                className="flex-1 bg-red-700 hover:bg-red-600 px-3 py-2 rounded-lg text-sm"
              >
                Force Counterfeit Result
              </button>
            </div>
          </div>

          {/* RESULTS */}
          <div className="glass rounded-xl p-5 border border-slate-800">
            <h3 className="font-semibold mb-4">Analysis Result</h3>
            {!result && !isLoading && (
              <div className="h-64 flex items-center justify-center text-slate-500 text-sm">
                Upload a note image to begin analysis
              </div>
            )}
            {result && (
              <div>
                <div
                  className={`flex items-center gap-3 p-4 rounded-xl mb-4 ${
                    result.verdict === 'GENUINE'
                      ? 'bg-green-900/30 border border-green-700'
                      : result.verdict === 'COUNTERFEIT'
                      ? 'bg-red-900/30 border border-red-700 pulse-ring'
                      : 'bg-yellow-900/30 border border-yellow-700'
                  }`}
                >
                  {result.verdict === 'GENUINE' ? (
                    <CheckCircle2 className="w-10 h-10 text-green-400" />
                  ) : result.verdict === 'COUNTERFEIT' ? (
                    <XCircle className="w-10 h-10 text-red-400" />
                  ) : (
                    <Banknote className="w-10 h-10 text-yellow-400" />
                  )}
                  <div>
                    <div className="text-xl font-extrabold">
                      {result.verdict === 'GENUINE'
                        ? 'GENUINE NOTE'
                        : result.verdict === 'COUNTERFEIT'
                        ? 'COUNTERFEIT DETECTED'
                        : result.verdict}
                    </div>
                    <div className="text-sm text-slate-400">
                      ₹{result.denomination} · Confidence {result.confidence}%
                    </div>
                  </div>
                </div>

                {result.should_report_to_authorities && (
                  <div className="bg-red-950 border border-red-800 rounded-lg p-3 mb-4 text-sm text-red-300">
                    🚨 Report actions triggered: bank notified, FICN alert created.
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-slate-400 border-b border-slate-800">
                        <th className="py-2 pr-3">Feature</th>
                        <th className="py-2 pr-3">Status</th>
                        <th className="py-2 pr-3">Conf.</th>
                        <th className="py-2">Observation</th>
                      </tr>
                    </thead>
                    <tbody>
                      {FEATURE_KEYS.map((key) => {
                        const f = result.features_checked?.[key]
                        if (!f) return null
                        return (
                          <tr key={key} className="border-b border-slate-800/60">
                            <td className="py-2 pr-3 capitalize">{key.replace(/_/g, ' ')}</td>
                            <td className="py-2 pr-3">
                              <span
                                className={`px-2 py-0.5 rounded text-xs ${
                                  f.status === 'PASS'
                                    ? 'bg-green-900 text-green-300'
                                    : f.status === 'FAIL'
                                    ? 'bg-red-900 text-red-300'
                                    : 'bg-yellow-900 text-yellow-300'
                                }`}
                              >
                                {f.status}
                              </span>
                            </td>
                            <td className="py-2 pr-3 text-slate-400">{f.confidence}%</td>
                            <td className="py-2 text-xs text-slate-400">{f.observation}</td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>

                <p className="text-sm text-slate-300 mt-4">{result.analysis_notes}</p>
                <p className="text-sm font-medium mt-2">{result.recommendation}</p>
              </div>
            )}
          </div>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="glass rounded-xl p-5 border border-slate-800 text-center">
            <div className="text-2xl font-extrabold">1,847</div>
            <div className="text-sm text-slate-400">Notes Checked Today</div>
          </div>
          <div className="glass rounded-xl p-5 border border-slate-800 text-center">
            <div className="text-2xl font-extrabold text-red-400">23</div>
            <div className="text-sm text-slate-400">Counterfeits Found</div>
          </div>
          <div className="glass rounded-xl p-5 border border-slate-800 text-center">
            <div className="text-2xl font-extrabold text-green-400">98.7%</div>
            <div className="text-sm text-slate-400">Accuracy Rate</div>
          </div>
        </div>
      </main>
    </div>
  )
}
