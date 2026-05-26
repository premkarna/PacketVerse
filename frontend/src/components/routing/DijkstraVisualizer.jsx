import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { runDijkstra } from '../../services/routingApi';

/**
 * DijkstraVisualizer — Step-by-step visualization of Dijkstra's SPF algorithm.
 */
export default function DijkstraVisualizer() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [source, setSource] = useState('A');
  const [dest, setDest] = useState('F');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try { const r = await runDijkstra({ source, destination: dest }); setData(r); setCurrentStep(0); }
    catch { setData(null); }
    setLoading(false);
  }, [source, dest]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Auto-play timer
  useEffect(() => {
    if (!autoPlay || !data?.steps?.length) return;
    const timer = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev >= (data?.steps?.length || 1) - 1) { setAutoPlay(false); return prev; }
        return prev + 1;
      });
    }, 1200);
    return () => clearInterval(timer);
  }, [autoPlay, data?.steps?.length]);

  if (loading) return <div className="p-6 text-center text-gray-500 text-[10px] font-mono">Calculating shortest path...</div>;
  if (!data) return <div className="p-6 text-center text-red-400 text-[10px] font-mono">Failed to load Dijkstra calculation.</div>;

  const steps = data.steps || [];
  const step = steps[currentStep] || steps[steps.length - 1];
  const totalNodes = 6;
  const nodePositions = { A: { x: 50, y: 180 }, B: { x: 150, y: 80 }, C: { x: 150, y: 280 }, D: { x: 300, y: 80 }, E: { x: 300, y: 280 }, F: { x: 400, y: 180 } };
  const edges = [
    { s: 'A', t: 'B', c: 4 }, { s: 'A', t: 'C', c: 2 }, { s: 'B', t: 'C', c: 5 },
    { s: 'B', t: 'D', c: 10 }, { s: 'C', t: 'E', c: 3 }, { s: 'D', t: 'E', c: 4 },
    { s: 'D', t: 'F', c: 11 }, { s: 'E', t: 'F', c: 7 },
  ];

  const settled = step?.settled_nodes || [];
  const distances = step?.distances || {};
  const candidates = step?.candidates || {};

  return (
    <div className="space-y-4">
      <div className="p-4 sm:p-6 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-gray-200 flex items-center gap-2">📐 Dijkstra's Shortest Path Algorithm</h3>
            <p className="text-[10px] text-gray-500 mt-1">{data.description}</p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <div className="flex items-center gap-2">
            <label className="text-[10px] text-gray-500 font-mono">Source:</label>
            <input type="text" value={source} onChange={(e) => setSource(e.target.value.toUpperCase())} maxLength={1}
              className="px-2 py-1 rounded-lg bg-gray-900 border border-[#1a1a4e]/60 text-gray-200 text-xs font-mono w-10 text-center focus:outline-none focus:border-indigo-500/40" />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-[10px] text-gray-500 font-mono">Dest:</label>
            <input type="text" value={dest} onChange={(e) => setDest(e.target.value.toUpperCase())} maxLength={1}
              className="px-2 py-1 rounded-lg bg-gray-900 border border-[#1a1a4e]/60 text-gray-200 text-xs font-mono w-10 text-center focus:outline-none focus:border-indigo-500/40" />
          </div>
          <button onClick={fetchData} className="px-3 py-1.5 rounded-lg bg-indigo-600/20 text-indigo-300 text-[10px] font-mono hover:bg-indigo-600/30 transition-colors">🔄 Calculate</button>
          <div className="flex items-center gap-2 ml-auto">
            <button onClick={() => setCurrentStep(Math.max(0, currentStep - 1))} disabled={currentStep === 0}
              className="px-2 py-1 rounded bg-gray-800 text-gray-400 text-[10px] font-mono disabled:opacity-30">◀</button>
            <span className="text-[10px] font-mono text-gray-500 min-w-[60px] text-center">Step {currentStep + 1}/{steps.length}</span>
            <button onClick={() => setCurrentStep(Math.min(steps.length - 1, currentStep + 1))} disabled={currentStep >= steps.length - 1}
              className="px-2 py-1 rounded bg-gray-800 text-gray-400 text-[10px] font-mono disabled:opacity-30">▶</button>
            <button onClick={() => setAutoPlay(!autoPlay)}
              className={`px-2 py-1 rounded text-[10px] font-mono ${autoPlay ? 'bg-red-500/20 text-red-300' : 'bg-green-500/20 text-green-300'}`}>
              {autoPlay ? '⏹ Stop' : '▶ Auto'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Graph Visualization */}
          <div className="p-3 rounded-lg bg-gray-900/50 border border-[#1a1a4e]/60">
            <h4 className="text-[10px] font-mono text-gray-400 mb-2">Network Graph</h4>
            <svg viewBox="0 0 450 360" className="w-full h-auto">
              {/* Edges */}
              {edges.map((e, i) => {
                const s = nodePositions[e.s], t = nodePositions[e.t];
                const isInPath = data.shortest_path?.includes(e.s) && data.shortest_path?.includes(e.t) &&
                  Math.abs(data.shortest_path.indexOf(e.s) - data.shortest_path.indexOf(e.t)) === 1;
                const isSettled = settled.includes(e.s) && settled.includes(e.t);
                return (
                  <g key={i}>
                    <line x1={s.x} y1={s.y} x2={t.x} y2={t.y}
                      stroke={isInPath ? '#22c55e' : isSettled ? '#6366f1' : '#1a1a4e'}
                      strokeWidth={isInPath ? 3 : 1.5} opacity={isInPath ? 1 : 0.4} />
                    <text x={(s.x + t.x) / 2} y={(s.y + t.y) / 2 - 6} fill="#64748b" fontSize="10" textAnchor="middle" fontFamily="monospace">
                      {e.c}
                    </text>
                  </g>
                );
              })}
              {/* Nodes */}
              {Object.entries(nodePositions).map(([id, pos]) => {
                const dist = distances[id];
                const isSettled = settled.includes(id);
                const isCandidate = id in candidates;
                const isCurrent = step?.current_node === id;
                const isSource = id === source;
                const isDest = id === dest;
                const isInPath = data.shortest_path?.includes(id);
                return (
                  <g key={id}>
                    <circle cx={pos.x} cy={pos.y} r={18}
                      fill={isCurrent ? '#6366f1' : isSettled ? '#1e1b4b' : isCandidate ? '#312e81' : '#0a0a1a'}
                      stroke={isCurrent ? '#818cf8' : isInPath ? '#22c55e' : isSource ? '#22d3ee' : isDest ? '#f59e0b' : '#1a1a4e'}
                      strokeWidth={isCurrent || isInPath ? 3 : 1.5} />
                    <text x={pos.x} y={pos.y + 4} fill="#e2e8f0" fontSize="12" fontWeight="bold" textAnchor="middle" fontFamily="monospace">{id}</text>
                    <text x={pos.x} y={pos.y + 30} fill={dist === Infinity ? '#64748b' : '#22d3ee'} fontSize="9" textAnchor="middle" fontFamily="monospace">
                      {dist === Infinity ? '∞' : dist}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Algorithm State */}
          <div className="space-y-2">
            <div className="p-3 rounded-lg bg-gray-900/50 border border-[#1a1a4e]/60">
              <h4 className="text-[10px] font-mono text-gray-400 mb-2">Step {currentStep + 1} Description</h4>
              <p className="text-[10px] font-mono text-gray-300 leading-relaxed">{step?.description}</p>
            </div>

            <div className="p-3 rounded-lg bg-gray-900/50 border border-[#1a1a4e]/60">
              <h4 className="text-[10px] font-mono text-gray-400 mb-2">Settled Nodes</h4>
              <div className="flex flex-wrap gap-1">
                {['A','B','C','D','E','F'].map(n => (
                  <span key={n} className={`px-2 py-1 rounded text-[9px] font-mono ${
                    settled.includes(n) ? 'bg-indigo-500/20 text-indigo-300' : 'bg-gray-800 text-gray-600'
                  }`}>{n}</span>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-lg bg-gray-900/50 border border-[#1a1a4e]/60">
              <h4 className="text-[10px] font-mono text-gray-400 mb-2">Distance Table</h4>
              <div className="grid grid-cols-3 gap-1">
                {['A','B','C','D','E','F'].map(n => (
                  <div key={n} className="flex items-center gap-1.5 text-[9px] font-mono">
                    <span className="text-gray-500">{n}:</span>
                    <span className={distances[n] === Infinity ? 'text-red-400' : 'text-cyan-400'}>
                      {distances[n] === Infinity ? '∞' : distances[n]}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Result */}
            {data.shortest_path?.length > 0 && currentStep >= steps.length - 1 && (
              <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
                className="p-3 rounded-lg bg-green-500/5 border border-green-500/20">
                <p className="text-[10px] font-mono text-green-400">
                  ✅ Shortest Path: <span className="text-cyan-300">{data.shortest_path.join(' → ')}</span>
                </p>
                <p className="text-[9px] text-gray-500 mt-1">Total Cost: {data.total_cost} | Steps: {data.total_steps}</p>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
