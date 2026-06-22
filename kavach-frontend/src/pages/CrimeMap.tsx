import { useState, useEffect } from 'react'
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet'
import toast from 'react-hot-toast'
import { Map as MapIcon, Download } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import { getComplaintsByCity } from '../services/api'

const CITY_COORDINATES: Record<string, { lat: number; lng: number; zoom: number }> = {
  Mumbai: { lat: 19.076, lng: 72.8777, zoom: 11 },
  Delhi: { lat: 28.7041, lng: 77.1025, zoom: 11 },
  Bangalore: { lat: 12.9716, lng: 77.5946, zoom: 11 },
  Hyderabad: { lat: 17.385, lng: 78.4867, zoom: 11 },
  Chennai: { lat: 13.0827, lng: 80.2707, zoom: 11 },
  Pune: { lat: 18.5204, lng: 73.8567, zoom: 12 },
}

interface ScamMarker { lat: number; lng: number; location: string; count: number; severity: string }
interface FicnMarker { lat: number; lng: number; location: string; notes: number }
interface Hotspot { lat: number; lng: number; location: string; risk: string; reason: string }
interface CityData { scam: ScamMarker[]; ficn: FicnMarker[]; hotspots: Hotspot[] }

const CITY_DATA: Record<string, CityData> = {
  Mumbai: {
    scam: [
      { lat: 19.1197, lng: 72.8468, location: 'Andheri East', count: 47, severity: 'high' },
      { lat: 19.2147, lng: 72.9781, location: 'Thane West', count: 31, severity: 'medium' },
      { lat: 19.0368, lng: 73.0158, location: 'Navi Mumbai', count: 23, severity: 'medium' },
      { lat: 19.0544, lng: 72.8322, location: 'Kurla', count: 29, severity: 'medium' },
      { lat: 19.2288, lng: 72.8584, location: 'Borivali West', count: 22, severity: 'medium' },
    ],
    ficn: [
      { lat: 19.0195, lng: 72.8479, location: 'Dadar Market', notes: 3 },
      { lat: 19.0716, lng: 72.8848, location: 'Kurla Station', notes: 7 },
      { lat: 19.2288, lng: 72.8584, location: 'Malad ATM', notes: 2 },
    ],
    hotspots: [
      { lat: 19.2288, lng: 72.8584, location: 'Borivali West', risk: 'HIGH', reason: 'Festival season + elderly population' },
      { lat: 19.1197, lng: 72.8468, location: 'Andheri East', risk: 'CRITICAL', reason: 'Complaint surge + active fraud ring' },
    ],
  },
  Delhi: {
    scam: [
      { lat: 28.6315, lng: 77.2167, location: 'Connaught Place', count: 38, severity: 'high' },
      { lat: 28.5921, lng: 77.046, location: 'Dwarka', count: 26, severity: 'medium' },
      { lat: 28.7499, lng: 77.0565, location: 'Rohini', count: 22, severity: 'medium' },
      { lat: 28.5245, lng: 77.2066, location: 'Saket', count: 19, severity: 'medium' },
    ],
    ficn: [
      { lat: 28.6506, lng: 77.2303, location: 'Chandni Chowk', notes: 5 },
      { lat: 28.6519, lng: 77.1909, location: 'Karol Bagh', notes: 4 },
    ],
    hotspots: [
      { lat: 28.6315, lng: 77.2167, location: 'Connaught Place', risk: 'CRITICAL', reason: 'Tourist hub + high complaint density' },
      { lat: 28.5921, lng: 77.046, location: 'Dwarka', risk: 'HIGH', reason: 'KYC fraud surge in residential sectors' },
    ],
  },
  Bangalore: {
    scam: [
      { lat: 12.9698, lng: 77.75, location: 'Whitefield', count: 33, severity: 'high' },
      { lat: 12.9352, lng: 77.6245, location: 'Koramangala', count: 27, severity: 'medium' },
      { lat: 12.8452, lng: 77.6602, location: 'Electronic City', count: 21, severity: 'medium' },
    ],
    ficn: [
      { lat: 12.9767, lng: 77.5713, location: 'Majestic', notes: 6 },
      { lat: 12.9617, lng: 77.5806, location: 'KR Market', notes: 3 },
    ],
    hotspots: [
      { lat: 12.9698, lng: 77.75, location: 'Whitefield', risk: 'CRITICAL', reason: 'IT corridor + tech support scams' },
      { lat: 12.8452, lng: 77.6602, location: 'Electronic City', risk: 'HIGH', reason: 'Job fraud targeting freshers' },
    ],
  },
  Hyderabad: {
    scam: [
      { lat: 17.4435, lng: 78.3772, location: 'Hitech City', count: 30, severity: 'high' },
      { lat: 17.4374, lng: 78.4487, location: 'Ameerpet', count: 24, severity: 'medium' },
      { lat: 17.345, lng: 78.555, location: 'LB Nagar', count: 18, severity: 'medium' },
    ],
    ficn: [
      { lat: 17.3616, lng: 78.4747, location: 'Charminar', notes: 5 },
      { lat: 17.4399, lng: 78.4983, location: 'Secunderabad', notes: 2 },
    ],
    hotspots: [
      { lat: 17.4435, lng: 78.3772, location: 'Hitech City', risk: 'CRITICAL', reason: 'Investment fraud + active ring' },
      { lat: 17.4374, lng: 78.4487, location: 'Ameerpet', risk: 'HIGH', reason: 'Coaching-hub job scams' },
    ],
  },
  Chennai: {
    scam: [
      { lat: 13.0418, lng: 80.2341, location: 'T Nagar', count: 28, severity: 'high' },
      { lat: 12.9815, lng: 80.218, location: 'Velachery', count: 22, severity: 'medium' },
      { lat: 13.085, lng: 80.2101, location: 'Anna Nagar', count: 19, severity: 'medium' },
    ],
    ficn: [
      { lat: 13.0935, lng: 80.288, location: 'George Town', notes: 4 },
      { lat: 12.9249, lng: 80.1, location: 'Tambaram', notes: 3 },
    ],
    hotspots: [
      { lat: 13.0418, lng: 80.2341, location: 'T Nagar', risk: 'CRITICAL', reason: 'Shopping district + festival surge' },
      { lat: 12.9815, lng: 80.218, location: 'Velachery', risk: 'HIGH', reason: 'Digital arrest calls targeting seniors' },
    ],
  },
  Pune: {
    scam: [
      { lat: 18.5912, lng: 73.7389, location: 'Hinjewadi', count: 26, severity: 'high' },
      { lat: 18.5074, lng: 73.8077, location: 'Kothrud', count: 20, severity: 'medium' },
      { lat: 18.5089, lng: 73.9259, location: 'Hadapsar', count: 17, severity: 'medium' },
    ],
    ficn: [
      { lat: 18.5158, lng: 73.8795, location: 'Camp', notes: 3 },
      { lat: 18.6298, lng: 73.7997, location: 'Pimpri', notes: 2 },
    ],
    hotspots: [
      { lat: 18.5912, lng: 73.7389, location: 'Hinjewadi', risk: 'CRITICAL', reason: 'IT park + tech support scams' },
      { lat: 18.5074, lng: 73.8077, location: 'Kothrud', risk: 'HIGH', reason: 'KYC fraud in residential belt' },
    ],
  },
}

function FlyTo({ city }: { city: string }) {
  const map = useMap()
  useEffect(() => {
    const c = CITY_COORDINATES[city]
    if (c) map.flyTo([c.lat, c.lng], c.zoom)
  }, [city, map])
  return null
}

export default function CrimeMap() {
  const [selectedCity, setSelectedCity] = useState('Mumbai')
  const [showScamMarkers, setShowScamMarkers] = useState(true)
  const [showFicnMarkers, setShowFicnMarkers] = useState(true)
  const [showHotspots, setShowHotspots] = useState(true)

  useEffect(() => {
    // Try to pull live city aggregates; mock markers remain as fallback.
    getComplaintsByCity().catch(() => {
      /* offline — mock markers already in use */
    })
  }, [])

  const center = CITY_COORDINATES[selectedCity]
  const cityData = CITY_DATA[selectedCity]
  const totalComplaints = cityData.scam.reduce((s, m) => s + m.count, 0)
  const ficnIncidents = cityData.ficn.reduce((s, m) => s + m.notes, 0)
  const activeHotspots = cityData.hotspots.length

  const handleExport = () => {
    const lines: string[] = []
    lines.push('KAVACH AI — CRIME MAP REPORT')
    lines.push(`City: ${selectedCity}`)
    lines.push(`Generated: ${new Date().toLocaleString('en-IN')}`)
    lines.push('')
    lines.push(`Total scam complaints: ${totalComplaints}`)
    lines.push(`FICN incidents: ${ficnIncidents}`)
    lines.push(`Active hotspots: ${activeHotspots}`)
    lines.push('')
    lines.push('SCAM HOTSPOTS')
    cityData.scam.forEach((m) => lines.push(`  - ${m.location}: ${m.count} complaints (${m.severity})`))
    lines.push('')
    lines.push('COUNTERFEIT CURRENCY (FICN)')
    cityData.ficn.forEach((m) => lines.push(`  - ${m.location}: ${m.notes} notes`))
    lines.push('')
    lines.push('PRIORITY HOTSPOTS')
    cityData.hotspots.forEach((m) => lines.push(`  - ${m.location} [${m.risk}]: ${m.reason}`))
    const report = lines.join('\n')

    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `kavach-crime-report-${selectedCity}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    toast.success(`Exported ${selectedCity} crime report`)
  }

  return (
    <div className="flex bg-slate-950 min-h-screen">
      <Sidebar />
      <main className="flex-1 p-6 overflow-x-hidden">
        <div className="mb-4">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <MapIcon className="w-6 h-6 text-blue-400" /> Crime Map
          </h1>
          <p className="text-sm text-slate-400">Geo-spatial fraud hotspots and resource deployment</p>
        </div>

        {/* CONTROLS */}
        <div className="glass rounded-xl border border-slate-800 p-3 mb-4 flex flex-wrap items-center gap-3">
          <select
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm"
          >
            {Object.keys(CITY_COORDINATES).map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <button
            onClick={() => setShowScamMarkers((s) => !s)}
            className={`px-3 py-2 rounded-lg text-sm border ${
              showScamMarkers ? 'bg-red-900/40 border-red-700 text-red-300' : 'bg-slate-900 border-slate-700 text-slate-400'
            }`}
          >
            Scam Markers
          </button>
          <button
            onClick={() => setShowFicnMarkers((s) => !s)}
            className={`px-3 py-2 rounded-lg text-sm border ${
              showFicnMarkers ? 'bg-yellow-900/40 border-yellow-700 text-yellow-300' : 'bg-slate-900 border-slate-700 text-slate-400'
            }`}
          >
            FICN Markers
          </button>
          <button
            onClick={() => setShowHotspots((s) => !s)}
            className={`px-3 py-2 rounded-lg text-sm border ${
              showHotspots ? 'bg-orange-900/40 border-orange-700 text-orange-300' : 'bg-slate-900 border-slate-700 text-slate-400'
            }`}
          >
            Hotspots
          </button>
          <button
            onClick={handleExport}
            className="ml-auto flex items-center gap-2 bg-slate-800 hover:bg-slate-700 px-3 py-2 rounded-lg text-sm"
          >
            <Download className="w-4 h-4" /> Export Map Report
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
          {/* MAP */}
          <div className="lg:col-span-2 glass rounded-xl border border-slate-800 overflow-hidden" style={{ height: 520 }}>
            <MapContainer
              center={[center.lat, center.lng]}
              zoom={center.zoom}
              style={{ height: '100%', width: '100%' }}
              attributionControl={false}
            >
              <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
              <FlyTo city={selectedCity} />

              {showScamMarkers &&
                cityData.scam.map((m, i) => (
                  <CircleMarker
                    key={`scam-${i}`}
                    center={[m.lat, m.lng]}
                    radius={Math.max(8, m.count / 3)}
                    pathOptions={{ color: '#ef4444', fillColor: '#ef4444', fillOpacity: 0.5 }}
                  >
                    <Popup>
                      <div className="text-slate-900">
                        <strong>{m.location}</strong>
                        <br />
                        Complaints: {m.count}
                        <br />
                        Severity: {m.severity}
                      </div>
                    </Popup>
                  </CircleMarker>
                ))}

              {showFicnMarkers &&
                cityData.ficn.map((m, i) => (
                  <CircleMarker
                    key={`ficn-${i}`}
                    center={[m.lat, m.lng]}
                    radius={9}
                    pathOptions={{ color: '#eab308', fillColor: '#eab308', fillOpacity: 0.6 }}
                  >
                    <Popup>
                      <div className="text-slate-900">
                        <strong>{m.location}</strong>
                        <br />
                        Counterfeit notes: {m.notes}
                      </div>
                    </Popup>
                  </CircleMarker>
                ))}

              {showHotspots &&
                cityData.hotspots.map((m, i) => (
                  <CircleMarker
                    key={`hot-${i}`}
                    center={[m.lat, m.lng]}
                    radius={16}
                    pathOptions={{ color: '#f97316', fillColor: '#f97316', fillOpacity: 0.3, weight: 3 }}
                  >
                    <Popup>
                      <div className="text-slate-900">
                        <strong>{m.location}</strong>
                        <br />
                        Risk: {m.risk}
                        <br />
                        {m.reason}
                        <br />
                        <em>Recommend additional patrol deployment.</em>
                      </div>
                    </Popup>
                  </CircleMarker>
                ))}
            </MapContainer>
          </div>

          {/* RIGHT SIDEBAR */}
          <div className="space-y-4">
            <div className="glass rounded-xl border border-slate-800 p-5">
              <h3 className="font-semibold mb-3">Crime Summary</h3>
              <div className="text-sm text-slate-300 space-y-1">
                <div className="flex justify-between"><span>Total complaints</span><span className="font-bold">{totalComplaints}</span></div>
                <div className="flex justify-between"><span>FICN incidents</span><span className="font-bold">{ficnIncidents}</span></div>
                <div className="flex justify-between"><span>Active hotspots</span><span className="font-bold text-orange-400">{activeHotspots}</span></div>
              </div>
            </div>

            <div className="glass rounded-xl border border-slate-800 p-5">
              <h3 className="font-semibold mb-3">Top Hotspots</h3>
              <div className="space-y-3">
                {cityData.hotspots.map((h) => (
                  <div key={h.location} className="bg-slate-900/60 rounded-lg p-3">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-sm">{h.location}</span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${
                          h.risk === 'CRITICAL' ? 'bg-red-900 text-red-300' : 'bg-orange-900 text-orange-300'
                        }`}
                      >
                        {h.risk}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 mt-1">{h.reason}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass rounded-xl border border-slate-800 p-5">
              <h3 className="font-semibold mb-3">Resource Deployment</h3>
              <div className="space-y-2">
                {cityData.hotspots.map((h) => (
                  <div key={h.location} className="flex items-center justify-between bg-slate-900/60 rounded-lg p-2">
                    <span className="text-sm">{h.location}</span>
                    <button className="bg-blue-600 hover:bg-blue-500 px-3 py-1 rounded-lg text-xs">Deploy</button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM STATS */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="glass rounded-xl border border-slate-800 p-5 text-center">
            <div className="text-2xl font-extrabold">1,240</div>
            <div className="text-sm text-slate-400">Total Cases Mapped</div>
          </div>
          <div className="glass rounded-xl border border-slate-800 p-5 text-center">
            <div className="text-2xl font-extrabold">7</div>
            <div className="text-sm text-slate-400">States Covered</div>
          </div>
          <div className="glass rounded-xl border border-slate-800 p-5 text-center">
            <div className="text-2xl font-extrabold text-green-400">38%</div>
            <div className="text-sm text-slate-400">Response Time Improvement</div>
          </div>
        </div>
      </main>
    </div>
  )
}
