const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'

// ---------------------------------------------------------------------------
// Core fetch wrapper with timeout + error normalisation
// ---------------------------------------------------------------------------
async function apiFetch<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 30000)

  try {
    const response = await fetch(`${BACKEND_URL}${endpoint}`, {
      ...options,
      signal: controller.signal,
    })

    if (!response.ok) {
      throw new Error(`Request failed: ${response.status} ${response.statusText}`)
    }

    return (await response.json()) as T
  } catch (error: any) {
    if (error?.name === 'AbortError') {
      throw new Error('Request timeout')
    }
    throw error
  } finally {
    clearTimeout(timeout)
  }
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
export interface ScamAnalysisResult {
  success: boolean
  risk_score: number
  verdict: 'SCAM' | 'SAFE' | 'SUSPICIOUS'
  scam_type: string | null
  confidence: number
  indicators_found: string[]
  psychological_tactics: string[]
  recommended_action: string
  explanation: string
  urgency_level: string
  case_id: string
  timestamp: string
}

export interface CurrencyCheckResult {
  success: boolean
  verdict: 'GENUINE' | 'COUNTERFEIT' | 'SUSPICIOUS' | 'UNCLEAR'
  confidence: number
  denomination: string
  features_checked: Record<
    string,
    {
      status: string
      confidence: number
      observation: string
    }
  >
  suspicious_features: string[]
  recommendation: string
  should_report_to_authorities: boolean
  analysis_notes: string
  case_id: string
  timestamp: string
}

export interface CitizenShieldResult {
  success: boolean
  risk_level: 'HIGH' | 'MEDIUM' | 'LOW'
  is_scam: boolean
  scam_type: string | null
  response_message: string
  immediate_actions: string[]
  what_not_to_do: string[]
  helpline: string
  report_url: string
  reassurance: string
}

export interface Alert {
  id: number
  alert_type: string
  severity: string
  title: string
  description: string
  location: string
  city: string
  amount_at_risk: number
  is_read: boolean
  created_at: string
}

export interface Complaint {
  id: number
  case_id: string
  phone_number: string
  description: string
  city: string
  fraud_type: string
  amount_at_risk: number
  status: string
  risk_score: number
  ai_verdict: string
  created_at: string
}

export interface PhoneCheckResult {
  success: boolean
  phone_number: string
  complaint_count: number
  is_flagged: boolean
  risk_level: string
  fraud_types: string[]
  last_reported: string | null
}

export interface GraphData {
  nodes: any[]
  links: any[]
}

// ---------------------------------------------------------------------------
// Scam detection
// ---------------------------------------------------------------------------
export async function analyzeScamText(
  text: string,
  language = 'en'
): Promise<ScamAnalysisResult> {
  return apiFetch<ScamAnalysisResult>('/api/scam/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, language }),
  })
}

export async function checkPhoneNumber(phone: string): Promise<PhoneCheckResult> {
  return apiFetch<PhoneCheckResult>('/api/scam/check-phone', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone_number: phone }),
  })
}

// ---------------------------------------------------------------------------
// Currency
// ---------------------------------------------------------------------------
export async function checkCurrencyImage(file: File): Promise<CurrencyCheckResult> {
  const formData = new FormData()
  formData.append('file', file)

  return apiFetch<CurrencyCheckResult>('/api/currency/check', {
    method: 'POST',
    body: formData,
    // Note: do NOT set Content-Type; the browser sets the multipart boundary.
  })
}

// ---------------------------------------------------------------------------
// Citizen shield
// ---------------------------------------------------------------------------
export async function getCitizenShieldResponse(
  message: string,
  language = 'en',
  phoneNumber?: string
): Promise<CitizenShieldResult> {
  return apiFetch<CitizenShieldResult>('/api/citizen/shield', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, language, phone_number: phoneNumber }),
  })
}

// ---------------------------------------------------------------------------
// Complaints
// ---------------------------------------------------------------------------
export async function submitComplaint(data: {
  phone_number: string
  description: string
  location: string
  city: string
  fraud_type: string
  amount_at_risk: number
}): Promise<{ success: boolean; case_id: string; message: string; helpline: string }> {
  return apiFetch('/api/complaints/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
}

export async function getComplaints(limit = 50, city?: string): Promise<Complaint[]> {
  let endpoint = `/api/complaints/?limit=${limit}`
  if (city) endpoint += `&city=${encodeURIComponent(city)}`
  return apiFetch<Complaint[]>(endpoint)
}

export async function getComplaintsByCity(): Promise<{ city: string; count: number }[]> {
  return apiFetch('/api/complaints/stats/by-city')
}

export async function getComplaintsByType(): Promise<{ fraud_type: string; count: number }[]> {
  return apiFetch('/api/complaints/stats/by-type')
}

// ---------------------------------------------------------------------------
// Alerts
// ---------------------------------------------------------------------------
export async function getAlerts(limit = 20, severity?: string): Promise<Alert[]> {
  let endpoint = `/api/alerts/?limit=${limit}`
  if (severity) endpoint += `&severity=${encodeURIComponent(severity)}`
  return apiFetch<Alert[]>(endpoint)
}

export async function getUnreadAlertCount(): Promise<number> {
  const response = await apiFetch<{ count: number }>('/api/alerts/count')
  return response.count
}

export async function markAlertRead(alertId: number): Promise<{ success: boolean }> {
  return apiFetch(`/api/alerts/${alertId}/read`, { method: 'PUT' })
}

// ---------------------------------------------------------------------------
// Fraud network
// ---------------------------------------------------------------------------
export async function getFraudNetworkGraph(): Promise<GraphData> {
  return apiFetch<GraphData>('/api/network/graph')
}

// ---------------------------------------------------------------------------
// Health
// ---------------------------------------------------------------------------
export async function checkBackendHealth(): Promise<any> {
  return apiFetch('/health')
}
