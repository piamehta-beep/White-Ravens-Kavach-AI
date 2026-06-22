import { useState, useEffect, useRef, useCallback } from 'react'
import ForceGraph2D from 'react-force-graph-2d'
import toast from 'react-hot-toast'
import { Network, X, Download, Zap } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import { getFraudNetworkGraph, type GraphData } from '../services/api'
import { MOCK_GRAPH_DATA } from '../data/mockData'

function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

const FILTERS = ['All', 'Digital Arrest', 'FICN', 'KYC Fraud']

const LEGEND = [
  { color: '#ef4444', label: 'Ring Leader' },
  { color: '#f97316', label: 'Operator' },
  { color: '#eab308', label: 'Money Mule' },
  { color: '#3b82f6', label: 'Victim' },
  { color: '#22c55e', label: 'Phone Cluster' },
  { color: '#ffffff', label: 'Shared Device' },
]

const PACKAGES = [
  { name: 'Digital Arrest Ring #1', status: 'ACTIVE', victims: 47, amount: '₹2.3 Cr', color: 'bg-red-900 text-red-300' },
  { name: 'FICN Distribution Network', status: 'UNDER SURVEILLANCE', victims: 18, amount: '₹45 L', color: 'bg-orange-900 text-orange-300' },
  { name: 'KYC Fraud Ring', status: 'RAID PLANNED', victims: 31, amount: '₹78 L', color: 'bg-yellow-900 text-yellow-300' },
]

export default function FraudNetwork() {
  const [graphData, setGraphData] = useState<GraphData>(MOCK_GRAPH_DATA)
  const [selectedNode, setSelectedNode] = useState<any | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [filter, setFilter] = useState('All')
  const [width, setWidth] = useState(800)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getFraudNetworkGraph()
        if (data && data.nodes && data.nodes.length > 0) {
          setGraphData(data)
        } else {
          setGraphData(MOCK_GRAPH_DATA)
        }
      } catch {
        setGraphData(MOCK_GRAPH_DATA)
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [])

  useEffect(() => {
    const update = () => {
      if (containerRef.current) setWidth(containerRef.current.clientWidth)
    }
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  const drawNode = useCallback((node: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
    const radius = Math.sqrt(node.val || 5) * 1.6
    if (node.type === 'ring_leader') {
      ctx.shadowColor = node.color
      ctx.shadowBlur = 15
    }
    ctx.beginPath()
    ctx.arc(node.x, node.y, radius, 0, 2 * Math.PI)
    ctx.fillStyle = node.color || '#3b82f6'
    ctx.fill()
    ctx.shadowBlur = 0

    const label = node.label || node.id
    const fontSize = 12 / globalScale
    ctx.font = `${fontSize}px Inter, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    ctx.fillStyle = 'rgba(255,255,255,0.85)'
    ctx.fillText(label, node.x, node.y + radius + 1)
  }, [])

  const connectionCount = (nodeId: string) =>
    graphData.links.filter((l: any) => {
      const s = typeof l.source === 'object' ? l.source.id : l.source
      const t = typeof l.target === 'object' ? l.target.id : l.target
      return s === nodeId || t === nodeId
    }).length

  const handleDownloadPackage = (p: typeof PACKAGES[number]) => {
    const report = [
      'KAVACH AI — FRAUD INTELLIGENCE PACKAGE',
      `Generated: ${new Date().toLocaleString('en-IN')}`,
      '',
      `Network: ${p.name}`,
      `Status: ${p.status}`,
      `Victims: ${p.victims}`,
      `Amount involved: ${p.amount}`,
      '',
      'Note: Generated from KAVACH fraud network graph analysis.',
    ].join('\n')
    downloadTextFile(`kavach-intel-${p.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.txt`, report)
    toast.success(`Downloaded ${p.name}`)
  }

  const handleAddToReport = (node: any) => {
    const lines = [
      'KAVACH AI — NODE INTELLIGENCE REPORT',
      `Generated: ${new Date().toLocaleString('en-IN')}`,
      '',
      `Node: ${node.label || node.id}`,
      `Type: ${(node.type || '').replace(/_/g, ' ')}`,
      `Connected nodes: ${connectionCount(node.id)}`,
    ]
    if (node.details) {
      lines.push('', 'Details:')
      Object.entries(node.details).forEach(([k, v]) => lines.push(`  ${k}: ${String(v)}`))
    }
    downloadTextFile(`kavach-node-${String(node.id).replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.txt`, lines.join('\n'))
    toast.success('Node added to report')
  }

  return (
    <div className="flex bg-slate-950 min-h-screen">
      <Sidebar />
      <main className="flex-1 p-6 overflow-x-hidden">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Network className="w-6 h-6 text-yellow-400" /> Fraud Network Analysis
            </h1>
            <p className="text-sm text-slate-400">Graph intelligence linking criminal rings</p>
          </div>
          <div className="flex gap-2 flex-wrap">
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
        </div>

        {/* KEY INSIGHT */}
        <div className="bg-orange-900/30 border border-orange-700 rounded-xl p-4 mb-4 flex items-start gap-3">
          <Zap className="w-5 h-5 text-orange-400 mt-0.5 shrink-0" />
          <p className="text-sm text-orange-200">
            <strong>AI DISCOVERY:</strong> Ring #1 and Ring #3 share the same device cluster —
            suggesting the SAME CRIMINAL ORGANIZATION operating across multiple scam types.
          </p>
        </div>

        {/* GRAPH */}
        <div ref={containerRef} className="glass rounded-xl border border-slate-800 overflow-hidden mb-4 relative" style={{ height: 500 }}>
          {isLoading ? (
            <div className="absolute inset-0 flex items-center justify-center text-slate-400 text-sm">
              Loading network…
            </div>
          ) : (
            <ForceGraph2D
              graphData={graphData}
              width={width}
              height={500}
              backgroundColor="#0a0a0a"
              nodeLabel={(node: any) => node.label || node.id}
              nodeColor={(node: any) => node.color}
              nodeVal={(node: any) => node.val}
              nodeCanvasObject={drawNode}
              linkColor={() => 'rgba(255,255,255,0.2)'}
              onNodeClick={(node: any) => setSelectedNode(node)}
            />
          )}
        </div>

        {/* LEGEND */}
        <div className="glass rounded-xl border border-slate-800 p-4 mb-4 flex flex-wrap gap-4">
          {LEGEND.map((l) => (
            <div key={l.label} className="flex items-center gap-2 text-sm text-slate-300">
              <span className="w-3 h-3 rounded-full" style={{ background: l.color, border: '1px solid #475569' }} />
              {l.label}
            </div>
          ))}
        </div>

        {/* INTELLIGENCE PACKAGES */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {PACKAGES.map((p) => (
            <div key={p.name} className="glass rounded-xl border border-slate-800 p-5">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold">{p.name}</h4>
                <span className={`text-xs px-2 py-0.5 rounded-full ${p.color}`}>{p.status}</span>
              </div>
              <div className="text-sm text-slate-400">Victims: {p.victims}</div>
              <div className="text-sm text-slate-400 mb-3">Amount: {p.amount}</div>
              <button
                onClick={() => handleDownloadPackage(p)}
                className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg text-sm"
              >
                <Download className="w-4 h-4" /> Download
              </button>
            </div>
          ))}
        </div>
      </main>

      {/* NODE DETAIL PANEL */}
      {selectedNode && (
        <div className="fixed top-0 right-0 h-full w-80 bg-slate-900 border-l border-slate-700 z-50 p-5 overflow-y-auto">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-lg">Node Details</h3>
            <button onClick={() => setSelectedNode(null)} className="p-1 rounded hover:bg-slate-800">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div
            className="w-12 h-12 rounded-full mb-3"
            style={{ background: selectedNode.color, border: '2px solid #475569' }}
          />
          <div className="text-xl font-bold">{selectedNode.label}</div>
          <div className="text-sm text-slate-400 capitalize mb-4">
            {(selectedNode.type || '').replace(/_/g, ' ')}
          </div>

          {selectedNode.details && (
            <div className="space-y-2 mb-4">
              {Object.entries(selectedNode.details).map(([k, v]) => (
                <div key={k} className="flex justify-between text-sm border-b border-slate-800 pb-1">
                  <span className="text-slate-400 capitalize">{k}</span>
                  <span className="font-medium">{String(v)}</span>
                </div>
              ))}
            </div>
          )}

          <div className="text-sm text-slate-400 mb-2">
            Connected to: <span className="text-white font-medium">{connectionCount(selectedNode.id)} nodes</span>
          </div>
          <div className="mb-4">
            <span
              className={`text-xs px-2 py-1 rounded-full ${
                selectedNode.type === 'ring_leader'
                  ? 'bg-red-900 text-red-300'
                  : selectedNode.type === 'operator'
                  ? 'bg-orange-900 text-orange-300'
                  : 'bg-slate-800 text-slate-300'
              }`}
            >
              {selectedNode.type === 'ring_leader' ? 'HIGH RISK' : selectedNode.type === 'operator' ? 'MEDIUM RISK' : 'LOW RISK'}
            </span>
          </div>

          <button
            onClick={() => handleAddToReport(selectedNode)}
            className="w-full bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-lg text-sm font-medium mb-2"
          >
            Add to Report
          </button>
          <button
            onClick={() => setSelectedNode(null)}
            className="w-full bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-lg text-sm"
          >
            Close
          </button>
        </div>
      )}
    </div>
  )
}
