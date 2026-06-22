import { useNavigate, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Phone,
  Banknote,
  Network,
  Map,
  Shield,
  Bell,
  LogOut,
} from 'lucide-react'
import { getCurrentUser, logout } from '../services/auth'

interface SidebarProps {
  alertCount?: number
}

const NAV_ITEMS = [
  { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/scam-detector', icon: Phone, label: 'Scam Detector' },
  { path: '/currency-checker', icon: Banknote, label: 'Currency Check' },
  { path: '/fraud-network', icon: Network, label: 'Fraud Network' },
  { path: '/crime-map', icon: Map, label: 'Crime Map' },
  { path: '/citizen-shield', icon: Shield, label: 'Citizen Shield' },
  { path: '/alerts', icon: Bell, label: 'Alerts' },
]

export default function Sidebar({ alertCount = 0 }: SidebarProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const user = getCurrentUser()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <aside className="w-60 min-w-[240px] h-screen sticky top-0 bg-slate-900 border-r border-slate-800 flex flex-col">
      <div
        className="flex items-center gap-2 px-5 py-5 border-b border-slate-800 cursor-pointer"
        onClick={() => navigate('/')}
      >
        <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center">
          <Shield className="w-5 h-5 text-white" />
        </div>
        <div>
          <div className="font-bold text-lg leading-tight tracking-wide">KAVACH</div>
          <div className="text-[10px] text-slate-400 uppercase tracking-widest">AI Command</div>
        </div>
      </div>

      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = location.pathname === item.path
          const showBadge = item.path === '/alerts' && alertCount > 0
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span className="flex-1 text-left">{item.label}</span>
              {showBadge && (
                <span className="ml-auto min-w-[20px] h-5 px-1.5 rounded-full bg-red-600 text-white text-xs flex items-center justify-center">
                  {alertCount}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      {user && (
        <div className="px-3 py-3 border-t border-slate-800">
          <div className="px-2 mb-2">
            <div className="text-sm font-medium text-slate-200 truncate">{user.name}</div>
            <div className="text-[11px] text-slate-500 capitalize">{user.role}</div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            <span className="flex-1 text-left">Sign Out</span>
          </button>
        </div>
      )}

      <div className="px-5 py-4 border-t border-slate-800 text-[11px] text-slate-500">
        ET AI Hackathon 2026
        <div className="text-slate-600">Problem Statement 6</div>
      </div>
    </aside>
  )
}
