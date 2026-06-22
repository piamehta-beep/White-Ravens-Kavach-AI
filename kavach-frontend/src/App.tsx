import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import BackendStatus from './components/BackendStatus'
import ProtectedRoute from './components/ProtectedRoute'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import ScamDetector from './pages/ScamDetector'
import CurrencyChecker from './pages/CurrencyChecker'
import FraudNetwork from './pages/FraudNetwork'
import CrimeMap from './pages/CrimeMap'
import CitizenShield from './pages/CitizenShield'
import AlertsFeed from './pages/AlertsFeed'

export default function App() {
  return (
    <BrowserRouter>
      <BackendStatus />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#1e293b',
            color: '#f1f5f9',
            border: '1px solid #334155',
          },
        }}
      />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/scam-detector" element={<ProtectedRoute><ScamDetector /></ProtectedRoute>} />
        <Route path="/currency-checker" element={<ProtectedRoute><CurrencyChecker /></ProtectedRoute>} />
        <Route path="/fraud-network" element={<ProtectedRoute><FraudNetwork /></ProtectedRoute>} />
        <Route path="/crime-map" element={<ProtectedRoute><CrimeMap /></ProtectedRoute>} />
        <Route path="/citizen-shield" element={<CitizenShield />} />
        <Route path="/alerts" element={<ProtectedRoute><AlertsFeed /></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  )
}
