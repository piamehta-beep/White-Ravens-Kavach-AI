import { useBackendStatus } from '../hooks/useBackendStatus'

export default function BackendStatus() {
  const { isOnline } = useBackendStatus()

  if (isOnline === null) return null

  if (isOnline) {
    return (
      <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 bg-green-900/80 text-green-400 px-3 py-1.5 rounded-full text-xs border border-green-700">
        <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
        AI Systems Online
      </div>
    )
  }

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-red-900 border-b border-red-700 text-red-100 px-4 py-2 text-sm text-center">
      ⚠️ AI Backend Offline — Showing Demo Data | Start backend: cd kavach-backend &amp;&amp; uvicorn main:app --reload
    </div>
  )
}
