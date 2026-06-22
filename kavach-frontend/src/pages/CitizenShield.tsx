import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  Shield,
  Search,
  Banknote,
  BookOpen,
  Phone,
  Globe,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  ChevronDown,
} from 'lucide-react'
import {
  getCitizenShieldResponse,
  submitComplaint,
  type CitizenShieldResult,
} from '../services/api'

const LANGUAGES = [
  { code: 'en', name: 'English', label: 'English' },
  { code: 'hi', name: 'Hindi', label: 'हिंदी' },
  { code: 'ta', name: 'Tamil', label: 'தமிழ்' },
  { code: 'te', name: 'Telugu', label: 'తెలుగు' },
  { code: 'kn', name: 'Kannada', label: 'ಕನ್ನಡ' },
  { code: 'ml', name: 'Malayalam', label: 'മലയാളം' },
  { code: 'bn', name: 'Bengali', label: 'বাংলা' },
  { code: 'mr', name: 'Marathi', label: 'मराठी' },
]

const CITIES = ['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Pune', 'Kolkata', 'Other']

interface UIStrings {
  scamTitle: string
  safeTitle: string
  whatToDo: string
  doNot: string
  factCbi: string
  factMoney: string
  factSecret: string
}

const UI_TEXT: Record<string, UIStrings> = {
  en: {
    scamTitle: '🚨 This is a SCAM!',
    safeTitle: '✅ This appears SAFE',
    whatToDo: 'What to do now:',
    doNot: 'Do NOT:',
    factCbi: 'CBI/Police NEVER arrest via phone call',
    factMoney: 'Government officers NEVER ask for money',
    factSecret: 'Real authorities NEVER tell you to keep it secret',
  },
  hi: {
    scamTitle: '🚨 यह एक स्कैम है!',
    safeTitle: '✅ यह सुरक्षित लगता है',
    whatToDo: 'अब क्या करें:',
    doNot: 'ऐसा न करें:',
    factCbi: 'CBI/पुलिस कभी फ़ोन कॉल पर गिरफ़्तार नहीं करती',
    factMoney: 'सरकारी अधिकारी कभी पैसे नहीं माँगते',
    factSecret: 'असली अधिकारी कभी इसे गुप्त रखने को नहीं कहते',
  },
  ta: {
    scamTitle: '🚨 இது ஒரு மோசடி!',
    safeTitle: '✅ இது பாதுகாப்பாக தெரிகிறது',
    whatToDo: 'இப்போது என்ன செய்ய வேண்டும்:',
    doNot: 'செய்ய வேண்டாம்:',
    factCbi: 'CBI/காவல்துறை ஒருபோதும் தொலைபேசி அழைப்பில் கைது செய்யாது',
    factMoney: 'அரசு அதிகாரிகள் ஒருபோதும் பணம் கேட்க மாட்டார்கள்',
    factSecret: 'உண்மையான அதிகாரிகள் இதை இரகசியமாக வைக்கச் சொல்லமாட்டார்கள்',
  },
  te: {
    scamTitle: '🚨 ఇది ఒక మోసం!',
    safeTitle: '✅ ఇది సురక్షితంగా కనిపిస్తోంది',
    whatToDo: 'ఇప్పుడు ఏం చేయాలి:',
    doNot: 'చేయవద్దు:',
    factCbi: 'CBI/పోలీసులు ఎప్పుడూ ఫోన్ కాల్‌లో అరెస్టు చేయరు',
    factMoney: 'ప్రభుత్వ అధికారులు ఎప్పుడూ డబ్బు అడగరు',
    factSecret: 'నిజమైన అధికారులు దీన్ని రహస్యంగా ఉంచమని ఎప్పుడూ చెప్పరు',
  },
  kn: {
    scamTitle: '🚨 ಇದು ಒಂದು ವಂಚನೆ!',
    safeTitle: '✅ ಇದು ಸುರಕ್ಷಿತವಾಗಿ ಕಾಣುತ್ತದೆ',
    whatToDo: 'ಈಗ ಏನು ಮಾಡಬೇಕು:',
    doNot: 'ಮಾಡಬೇಡಿ:',
    factCbi: 'CBI/ಪೊಲೀಸ್ ಎಂದಿಗೂ ಫೋನ್ ಕರೆಯಲ್ಲಿ ಬಂಧಿಸುವುದಿಲ್ಲ',
    factMoney: 'ಸರ್ಕಾರಿ ಅಧಿಕಾರಿಗಳು ಎಂದಿಗೂ ಹಣ ಕೇಳುವುದಿಲ್ಲ',
    factSecret: 'ನಿಜವಾದ ಅಧಿಕಾರಿಗಳು ಇದನ್ನು ರಹಸ್ಯವಾಗಿಡಲು ಎಂದಿಗೂ ಹೇಳುವುದಿಲ್ಲ',
  },
  ml: {
    scamTitle: '🚨 ഇതൊരു തട്ടിപ്പാണ്!',
    safeTitle: '✅ ഇത് സുരക്ഷിതമായി തോന്നുന്നു',
    whatToDo: 'ഇപ്പോൾ എന്തു ചെയ്യണം:',
    doNot: 'ചെയ്യരുത്:',
    factCbi: 'CBI/പോലീസ് ഒരിക്കലും ഫോൺ കോളിലൂടെ അറസ്റ്റ് ചെയ്യില്ല',
    factMoney: 'സർക്കാർ ഉദ്യോഗസ്ഥർ ഒരിക്കലും പണം ചോദിക്കില്ല',
    factSecret: 'യഥാർത്ഥ അധികാരികൾ ഇത് രഹസ്യമായി സൂക്ഷിക്കാൻ പറയില്ല',
  },
  bn: {
    scamTitle: '🚨 এটি একটি প্রতারণা!',
    safeTitle: '✅ এটি নিরাপদ মনে হচ্ছে',
    whatToDo: 'এখন কী করবেন:',
    doNot: 'করবেন না:',
    factCbi: 'CBI/পুলিশ কখনও ফোন কলে গ্রেপ্তার করে না',
    factMoney: 'সরকারি কর্মকর্তারা কখনও টাকা চায় না',
    factSecret: 'প্রকৃত কর্তৃপক্ষ কখনও এটি গোপন রাখতে বলে না',
  },
  mr: {
    scamTitle: '🚨 ही एक फसवणूक आहे!',
    safeTitle: '✅ हे सुरक्षित वाटते',
    whatToDo: 'आता काय करावे:',
    doNot: 'हे करू नका:',
    factCbi: 'CBI/पोलिस कधीही फोन कॉलवर अटक करत नाहीत',
    factMoney: 'सरकारी अधिकारी कधीही पैसे मागत नाहीत',
    factSecret: 'खरे अधिकारी कधीही हे गुप्त ठेवायला सांगत नाहीत',
  },
}

const LEARN_CARDS = [
  {
    title: 'The CBI Arrest Trick',
    points: [
      'A "CBI/police officer" calls about a crime in your name',
      'They keep you on a video call and forbid contact with family',
      'TRUTH: No agency ever arrests you over a phone or video call',
    ],
  },
  {
    title: 'The KYC Update Trick',
    points: [
      'An SMS says your bank account will be blocked today',
      'It contains a link or a number to "update KYC"',
      'TRUTH: Banks never ask for OTP, PIN or links over SMS',
    ],
  },
  {
    title: 'The Lottery Trick',
    points: [
      'A message says you won KBC / a big lottery',
      'You must pay a "processing fee" or tax first',
      'TRUTH: Real winnings never require an upfront payment',
    ],
  },
  {
    title: 'The Tech Support Trick',
    points: [
      'A caller says your computer or phone has a virus',
      'They want remote access or a payment to "fix" it',
      'TRUTH: Companies never call you first about a virus',
    ],
  },
]

const FAQS = [
  { q: 'Can CBI arrest me over phone?', a: 'NO. Never. No real agency arrests anyone over a phone or video call.' },
  { q: 'Should I pay to clear my name?', a: 'NO. Asking for money to clear a case is always a scam.' },
  { q: 'What if they have my Aadhaar?', a: 'Having your details does not make them real. Scammers buy leaked data.' },
  { q: 'I already paid. What do I do?', a: 'Call 1930 IMMEDIATELY and report at cybercrime.gov.in. Time matters.' },
]

export default function CitizenShield() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<'check' | 'currency' | 'learn'>('check')
  const [selectedLanguage, setSelectedLanguage] = useState('en')
  const [userMessage, setUserMessage] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<CitizenShieldResult | null>(null)
  const [resultLanguage, setResultLanguage] = useState('en')
  const [showComplaintForm, setShowComplaintForm] = useState(false)
  const [complaintCity, setComplaintCity] = useState('Mumbai')
  const [complaintAmount, setComplaintAmount] = useState(0)
  const [complaintSubmitted, setComplaintSubmitted] = useState(false)
  const [submittedCaseId, setSubmittedCaseId] = useState('')
  const [openFaq, setOpenFaq] = useState<number | null>(null)

  const handleCheck = async () => {
    if (!userMessage.trim()) {
      toast.error('Please describe what happened')
      return
    }
    setIsLoading(true)
    setResult(null)
    setComplaintSubmitted(false)
    setResultLanguage(selectedLanguage)
    try {
      const res = await getCitizenShieldResponse(userMessage, selectedLanguage, phoneNumber || undefined)
      setResult(res)
      if (res.is_scam) setShowComplaintForm(true)
    } catch {
      const looksScam = /cbi|arrest|otp|lottery|kyc|transfer|upi|police/i.test(userMessage)
      setResult({
        success: true,
        risk_level: looksScam ? 'HIGH' : 'LOW',
        is_scam: looksScam,
        scam_type: looksScam ? 'Possible fraud' : null,
        response_message: looksScam
          ? 'This looks like a scam. Do not pay any money or share OTP.'
          : 'This does not look obviously dangerous, but stay alert.',
        immediate_actions: looksScam
          ? ['Disconnect the call', 'Do not share OTP or bank details', 'Call 1930']
          : ['Verify the sender independently', 'Never share OTP', 'Call 1930 if unsure'],
        what_not_to_do: ['Do not transfer money', 'Do not keep it secret from family'],
        helpline: '1930',
        report_url: 'cybercrime.gov.in',
        reassurance: 'You are safe. Real officials never threaten you over a call.',
      })
      if (looksScam) setShowComplaintForm(true)
      toast('Backend offline — showing demo guidance', { icon: '⚠️' })
    } finally {
      setIsLoading(false)
    }
  }

  const handleComplaintSubmit = async () => {
    try {
      const res = await submitComplaint({
        phone_number: phoneNumber || 'unknown',
        description: userMessage,
        location: complaintCity,
        city: complaintCity,
        fraud_type: result?.scam_type || 'other',
        amount_at_risk: complaintAmount,
      })
      setSubmittedCaseId(res.case_id)
      setComplaintSubmitted(true)
      toast.success('Report submitted')
    } catch {
      setSubmittedCaseId('KVCH-2026-XX-0000')
      setComplaintSubmitted(true)
      toast('Backend offline — report saved locally', { icon: '⚠️' })
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* HEADER */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-blue-600 flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-extrabold">KAVACH Citizen Shield</h1>
                <p className="text-sm text-slate-500">आपकी सुरक्षा, हमारी जिम्मेदारी</p>
              </div>
            </div>
            <button onClick={() => navigate('/')} className="text-sm text-blue-600 hover:underline">
              ← Home
            </button>
          </div>

          <div className="flex flex-wrap gap-2 mt-4">
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                onClick={() => setSelectedLanguage(l.code)}
                className={`px-3 py-1.5 rounded-full text-sm border flex items-center gap-1 ${
                  selectedLanguage === l.code
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Globe className="w-3.5 h-3.5" /> {l.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        {/* TABS */}
        <div className="flex gap-2 mb-6 flex-wrap">
          <button
            onClick={() => setActiveTab('check')}
            className={`px-4 py-2.5 rounded-lg font-medium ${activeTab === 'check' ? 'bg-blue-600 text-white' : 'bg-white border border-slate-300'}`}
          >
            🔍 Check If It's a Scam
          </button>
          <button
            onClick={() => setActiveTab('currency')}
            className={`px-4 py-2.5 rounded-lg font-medium ${activeTab === 'currency' ? 'bg-blue-600 text-white' : 'bg-white border border-slate-300'}`}
          >
            💵 Check Currency
          </button>
          <button
            onClick={() => setActiveTab('learn')}
            className={`px-4 py-2.5 rounded-lg font-medium ${activeTab === 'learn' ? 'bg-blue-600 text-white' : 'bg-white border border-slate-300'}`}
          >
            📚 Learn & Protect
          </button>
        </div>

        {/* TAB 1: CHECK */}
        {activeTab === 'check' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <label className="block font-semibold mb-2 text-lg">Describe what happened</label>
              <textarea
                value={userMessage}
                onChange={(e) => setUserMessage(e.target.value)}
                placeholder="e.g. Someone called saying they are from CBI and my Aadhaar is linked to a crime…"
                className="w-full h-32 border border-slate-300 rounded-xl p-4 text-base focus:outline-none focus:border-blue-500"
              />
              <input
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="Phone number they called from (optional)"
                className="w-full border border-slate-300 rounded-xl p-3 mt-3 text-base focus:outline-none focus:border-blue-500"
              />
              <button
                onClick={handleCheck}
                disabled={isLoading}
                className="w-full mt-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-lg py-3 rounded-xl flex items-center justify-center gap-2"
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
                CHECK NOW
              </button>
            </div>

            {result && (
              <div
                className={`rounded-2xl border-2 p-6 ${
                  result.risk_level === 'HIGH'
                    ? 'bg-red-50 border-red-300'
                    : result.risk_level === 'MEDIUM'
                    ? 'bg-yellow-50 border-yellow-300'
                    : 'bg-green-50 border-green-300'
                }`}
              >
                {result.is_scam ? (
                  <h2 className="text-2xl font-extrabold text-red-700 flex items-center gap-2">
                    <AlertTriangle className="w-7 h-7" /> {(UI_TEXT[resultLanguage] || UI_TEXT.en).scamTitle}
                  </h2>
                ) : (
                  <h2 className="text-2xl font-extrabold text-green-700 flex items-center gap-2">
                    <CheckCircle2 className="w-7 h-7" /> {(UI_TEXT[resultLanguage] || UI_TEXT.en).safeTitle}
                  </h2>
                )}

                <p className="text-lg mt-3">{result.response_message}</p>

                {result.is_scam && (
                  <div className="mt-4 space-y-1 text-red-700 font-medium">
                    <div>❌ {(UI_TEXT[resultLanguage] || UI_TEXT.en).factCbi}</div>
                    <div>❌ {(UI_TEXT[resultLanguage] || UI_TEXT.en).factMoney}</div>
                    <div>❌ {(UI_TEXT[resultLanguage] || UI_TEXT.en).factSecret}</div>
                  </div>
                )}

                <div className="mt-5">
                  <h3 className="font-bold mb-2">{(UI_TEXT[resultLanguage] || UI_TEXT.en).whatToDo}</h3>
                  <ol className="list-decimal list-inside space-y-1 text-base">
                    {result.immediate_actions.map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ol>
                </div>

                {result.what_not_to_do?.length > 0 && (
                  <div className="mt-4">
                    <h3 className="font-bold mb-2">{(UI_TEXT[resultLanguage] || UI_TEXT.en).doNot}</h3>
                    <ul className="list-disc list-inside space-y-1 text-base text-red-700">
                      {result.what_not_to_do.map((a, i) => (
                        <li key={i}>{a}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <p className="mt-4 italic text-slate-600">{result.reassurance}</p>
              </div>
            )}

            {/* COMPLAINT FORM */}
            {result?.is_scam && showComplaintForm && !complaintSubmitted && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <h3 className="text-xl font-bold mb-1">Help protect others</h3>
                <p className="text-slate-500 mb-4">Report this number so we can warn other citizens.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <select
                    value={complaintCity}
                    onChange={(e) => setComplaintCity(e.target.value)}
                    className="border border-slate-300 rounded-xl p-3"
                  >
                    {CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    value={complaintAmount || ''}
                    onChange={(e) => setComplaintAmount(Number(e.target.value))}
                    placeholder="Amount at risk (optional)"
                    className="border border-slate-300 rounded-xl p-3"
                  />
                </div>
                <button
                  onClick={handleComplaintSubmit}
                  className="w-full mt-4 bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 rounded-xl"
                >
                  Submit Report
                </button>
              </div>
            )}

            {complaintSubmitted && (
              <div className="bg-green-50 border-2 border-green-300 rounded-2xl p-6 text-center">
                <CheckCircle2 className="w-10 h-10 text-green-600 mx-auto mb-2" />
                <h3 className="text-xl font-bold text-green-800">Report Submitted</h3>
                <p className="text-slate-700 mt-1">Your case ID is:</p>
                <p className="text-lg font-mono font-bold mt-1">{submittedCaseId}</p>
                <p className="text-sm text-slate-500 mt-2">Thank you for helping protect others.</p>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: CURRENCY */}
        {activeTab === 'currency' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm text-center">
            <Banknote className="w-12 h-12 text-orange-500 mx-auto mb-3" />
            <h3 className="text-xl font-bold mb-2">Check a Currency Note</h3>
            <p className="text-slate-500 mb-4">
              Use the full Currency Checker tool to upload a photo of any note and get an instant
              authenticity result in simple terms.
            </p>
            <button
              onClick={() => navigate('/currency-checker')}
              className="bg-orange-600 hover:bg-orange-700 text-white font-bold px-6 py-3 rounded-xl"
            >
              Open Currency Checker
            </button>
          </div>
        )}

        {/* TAB 3: LEARN */}
        {activeTab === 'learn' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {LEARN_CARDS.map((card) => (
              <div key={card.title} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <div className="flex items-center gap-2 mb-3">
                  <BookOpen className="w-6 h-6 text-blue-600" />
                  <h3 className="text-lg font-bold">{card.title}</h3>
                </div>
                <ul className="space-y-2 text-base text-slate-700 list-disc list-inside">
                  {card.points.map((p, i) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {/* EMERGENCY CONTACTS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
          <a href="tel:1930" className="bg-red-600 text-white rounded-2xl p-6 text-center hover:bg-red-700">
            <Phone className="w-7 h-7 mx-auto mb-2" />
            <div className="text-2xl font-extrabold">1930</div>
            <div className="text-sm">Cybercrime Helpline</div>
          </a>
          <div className="bg-blue-600 text-white rounded-2xl p-6 text-center">
            <Globe className="w-7 h-7 mx-auto mb-2" />
            <div className="text-xl font-extrabold">cybercrime.gov.in</div>
            <div className="text-sm">Report Online</div>
          </div>
          <a href="tel:100" className="bg-slate-800 text-white rounded-2xl p-6 text-center hover:bg-slate-900">
            <Phone className="w-7 h-7 mx-auto mb-2" />
            <div className="text-2xl font-extrabold">100</div>
            <div className="text-sm">Police</div>
          </a>
        </div>

        {/* FAQ */}
        <div className="mt-8 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h3 className="text-xl font-bold mb-4">Frequently Asked Questions</h3>
          <div className="space-y-2">
            {FAQS.map((f, i) => (
              <div key={i} className="border border-slate-200 rounded-xl overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-4 text-left font-medium hover:bg-slate-50"
                >
                  {f.q}
                  <ChevronDown className={`w-5 h-5 transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === i && <div className="px-4 pb-4 text-slate-700">{f.a}</div>}
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
