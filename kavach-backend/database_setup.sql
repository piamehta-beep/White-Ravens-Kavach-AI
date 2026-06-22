-- ============================================================
-- KAVACH AI — Supabase database schema
-- Run this in: Supabase Project > SQL Editor > New Query
-- ============================================================

CREATE TABLE IF NOT EXISTS complaints (
  id BIGSERIAL PRIMARY KEY,
  case_id TEXT UNIQUE NOT NULL,
  phone_number TEXT,
  description TEXT NOT NULL,
  location TEXT DEFAULT 'Unknown',
  city TEXT DEFAULT 'Unknown',
  fraud_type TEXT NOT NULL,
  amount_at_risk DECIMAL(12,2) DEFAULT 0,
  contact_method TEXT DEFAULT 'phone',
  status TEXT DEFAULT 'pending',
  risk_score DECIMAL(5,2) DEFAULT 0,
  ai_verdict TEXT DEFAULT 'PENDING',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS alerts (
  id BIGSERIAL PRIMARY KEY,
  alert_type TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'MEDIUM',
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  location TEXT DEFAULT 'Unknown',
  city TEXT DEFAULT 'Unknown',
  related_case_id TEXT,
  amount_at_risk DECIMAL(12,2) DEFAULT 0,
  is_read BOOLEAN DEFAULT FALSE,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS currency_detections (
  id BIGSERIAL PRIMARY KEY,
  case_id TEXT UNIQUE,
  verdict TEXT NOT NULL,
  confidence DECIMAL(5,2) DEFAULT 0,
  denomination TEXT DEFAULT 'unknown',
  location TEXT DEFAULT 'Unknown',
  should_report BOOLEAN DEFAULT FALSE,
  features_analysis JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_complaints_city ON complaints(city);
CREATE INDEX IF NOT EXISTS idx_complaints_fraud_type ON complaints(fraud_type);
CREATE INDEX IF NOT EXISTS idx_complaints_created ON complaints(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_alerts_severity ON alerts(severity);
CREATE INDEX IF NOT EXISTS idx_alerts_read ON alerts(is_read);
CREATE INDEX IF NOT EXISTS idx_alerts_created ON alerts(created_at DESC);

-- ============================================================
-- Enable Row Level Security with permissive policies so the
-- anon public key used by the demo backend can read & write.
-- (For production, tighten these policies.)
-- ============================================================
ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE currency_detections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "allow_all_complaints" ON complaints
  FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all_alerts" ON alerts
  FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all_currency" ON currency_detections
  FOR ALL USING (true) WITH CHECK (true);

-- ============================================================
-- Sample complaint data (realistic Indian context)
-- ============================================================
INSERT INTO complaints (case_id, phone_number, description, location, city, fraud_type, amount_at_risk, contact_method, status, risk_score, ai_verdict) VALUES
('KVCH-2026-MU-1001', '9821000011', 'Caller claimed to be CBI officer, said Aadhaar linked to money laundering, demanded digital arrest.', 'Andheri East', 'Mumbai', 'digital_arrest', 250000, 'phone', 'investigating', 94, 'SCAM'),
('KVCH-2026-DE-1002', '9811000022', 'SMS asking to update KYC immediately or bank account will be blocked, with suspicious link.', 'Dwarka', 'Delhi', 'kyc_fraud', 0, 'sms', 'pending', 78, 'SCAM'),
('KVCH-2026-BA-1003', '9886000033', 'Won a Kaun Banega Crorepati lottery of 25 lakh, asked to pay processing fee first.', 'Whitefield', 'Bangalore', 'lottery_scam', 45000, 'whatsapp', 'pending', 82, 'SCAM'),
('KVCH-2026-HY-1004', '9701000044', 'Microsoft support call about virus on computer, asked for remote access and payment.', 'Gachibowli', 'Hyderabad', 'tech_support', 12000, 'phone', 'resolved', 71, 'SCAM'),
('KVCH-2026-CH-1005', '9445000055', 'High return crypto investment scheme on Telegram promising 30 percent monthly returns.', 'T Nagar', 'Chennai', 'investment_fraud', 300000, 'app', 'investigating', 88, 'SCAM'),
('KVCH-2026-PU-1006', '9822000066', 'Caller asked for OTP claiming to verify a refund from Amazon order.', 'Hinjewadi', 'Pune', 'otp_fraud', 18000, 'phone', 'pending', 69, 'SUSPICIOUS'),
('KVCH-2026-KO-1007', '9831000077', 'Fake work from home job offer asking for registration deposit of 5000 rupees.', 'Salt Lake', 'Kolkata', 'job_fraud', 5000, 'whatsapp', 'pending', 64, 'SUSPICIOUS'),
('KVCH-2026-MU-1008', '9821000088', 'ED officer video call threatening arrest over fake parcel containing drugs.', 'Borivali West', 'Mumbai', 'digital_arrest', 500000, 'video_call', 'investigating', 96, 'SCAM'),
('KVCH-2026-DE-1009', '9811000099', 'Customs called about a seized international parcel, demanded clearance fee.', 'Rohini', 'Delhi', 'digital_arrest', 75000, 'phone', 'pending', 85, 'SCAM'),
('KVCH-2026-PU-1010', '9822000100', 'Electricity bill SMS threatening disconnection tonight unless payment made via link.', 'Kothrud', 'Pune', 'kyc_fraud', 2400, 'sms', 'pending', 73, 'SCAM');

-- ============================================================
-- Sample alert data
-- ============================================================
INSERT INTO alerts (alert_type, severity, title, description, location, city, amount_at_risk, is_read) VALUES
('scam_detected', 'CRITICAL', 'Digital Arrest Scam Intercepted', 'CBI impersonation call intercepted in real time. Victim alerted before payment.', 'Andheri East', 'Mumbai', 250000, false),
('ficn_detected', 'HIGH', 'Counterfeit 500 Note Detected', 'Bank teller flagged a suspect 500 rupee note failing security thread check.', 'Dadar', 'Mumbai', 500, false),
('scam_detected', 'HIGH', 'KYC Fraud Wave Detected', 'Spike in fraudulent KYC update SMS reported across Delhi NCR.', 'Dwarka', 'Delhi', 0, false),
('network_match', 'MEDIUM', 'Fraud Ring Link Found', 'Two complaint clusters linked to the same spoofed phone cluster.', 'Whitefield', 'Bangalore', 0, true),
('scam_detected', 'CRITICAL', 'ED Video Call Arrest Scam', 'Elderly citizen targeted with fake ED video call demanding 5 lakh.', 'Borivali West', 'Mumbai', 500000, false);
