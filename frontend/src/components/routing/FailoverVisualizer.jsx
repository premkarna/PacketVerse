import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { simulateConvergence, simulateFailover, getLoadBalancing, getRoutingFailures } from '../../services/routingApi';

/**
 * FailoverVisualizer — Interactive visualization of network convergence,
 * failover scenarios, ECMP load balancing, and routing failures.
 */
export default function FailoverVisualizer() {
  const [convergence, setConvergence] = useState(null);
  const [failover, setFailover] = useState(null);
  const [loadBalancing, setLoadBalancing] = useState(null);
  const [failures, setFailures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('convergence');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [c, f, lb, fr] = await Promise.all([
        simulateConvergence({ topology: 'ospf' }),
        simulateFailover(),
        getLoadBalancing(),
        getRoutingFailures(),
      ]);
      setConvergence(c); setFailover(f); setLoadBalancing(lb); setFailures(fr);
    } catch { /* ok */ }
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  if (loading) return <div className="p-6 text-center text-gray-500 text-[10px] font-mono">Loading failover simulation...</div>;

  const tabs = [
    { id: 'convergence', label: 'Convergence', icon: '⏱️' },
    { id: 'failover', label: 'Failover', icon: '🛡️' },
    { id: 'ecmp', label: 'Load Balancing', icon: '⚖️' },
    { id: 'failures', label: 'Routing Failures', icon: '💥' },
  ];

  return (
    <div className="space-y-4">
      <div className="p-4 sm:p-6 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-gray-200 flex items-center gap-2">🛡️ Convergence & Failover</h3>
            <p className="text-[10px] text-gray-500 mt-1">How networks recover from failures — convergence speed, failover paths, and routing problems.</p>
          </div>
          <button onClick={fetchData} className="px-3 py-1.5 rounded-lg bg-indigo-600/20 text-indigo-300 text-[10px] font-mono hover:bg-indigo-600/30 transition-colors">↻ Refresh</button>
        </div>

        <div className="flex gap-1 p-1 rounded-lg bg-gray-900/50 border border-[#1a1a4e]/40 mb-4">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setView(t.id)}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-md text-[10px] font-mono transition-all ${view === t.id ? 'bg-indigo-600/20 text-indigo-300' : 'text-gray-600 hover:text-gray-400'}`}>
              <span>{t.icon}</span>{t.label}
            </button>
          ))}
        </div>

        {view === 'convergence' && convergence && (
          <div className="space-y-4">
            {/* Protocol selector */}
            <div className="flex gap-2">
              {['ospf', 'rip', 'bgp'].map((p) => (
                <button key={p} onClick={async () => {
                  setLoading(true);
                  const r = await simulateConvergence({ topology: p });
                  setConvergence(r);
                  setLoading(false);
                }} className={`px-3 py-1.5 rounded-lg text-[10px] font-mono border transition-all ${
                  'bg-gray-900 border-[#1a1a4e]/60 text-gray-500 hover:border-gray-600'
                }`}>{p.toUpperCase()}</button>
              ))}
            </div>

            <div className="p-3 rounded-lg bg-gray-900/50 border border-[#1a1a4e]/60">
              <h4 className="text-[10px] font-mono text-gray-400 mb-2">Convergence Timeline</h4>
              <div className="space-y-1">
                {(convergence.events || []).map((evt, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                    className={`flex items-start gap-2 p-1.5 rounded text-[9px] font-mono ${
                      evt.event_type === 'convergence' ? 'bg-green-500/10' :
                      evt.event_type === 'link_down' ? 'bg-red-500/10' :
                      'bg-gray-900/50'
                    }`}>
                    <span className="text-gray-600 min-w-[40px]">+{evt.timestamp_ms}ms</span>
                    <span className={`${
                      evt.event_type === 'convergence' ? 'text-green-400' :
                      evt.event_type === 'link_down' ? 'text-red-400' :
                      'text-gray-300'
                    }`}>[{evt.event_type}]</span>
                    <span className="text-gray-400">{evt.router}: {evt.description}</span>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px] font-mono">
              <div className="p-2 rounded-lg bg-gray-900/50 border border-[#1a1a4e]/60 text-center">
                <p className="text-cyan-400 text-xs font-bold">{convergence.time_to_converge_ms}ms</p>
                <p className="text-gray-500 text-[8px]">Convergence Time</p>
              </div>
              <div className="p-2 rounded-lg bg-gray-900/50 border border-[#1a1a4e]/60 text-center">
                <p className="text-red-400 text-xs font-bold">{convergence.packets_lost}</p>
                <p className="text-gray-500 text-[8px]">Packets Lost</p>
              </div>
              <div className="p-2 rounded-lg bg-gray-900/50 border border-[#1a1a4e]/60 text-center">
                <p className="text-amber-400 text-xs font-bold">{convergence.routes_affected}</p>
                <p className="text-gray-500 text-[8px]">Routes Affected</p>
              </div>
              <div className="p-2 rounded-lg bg-gray-900/50 border border-[#1a1a4e]/60 text-center">
                <p className={`text-xs font-bold ${convergence.final_status === 'converged' ? 'text-green-400' : 'text-red-400'}`}>
                  {convergence.final_status}
                </p>
                <p className="text-gray-500 text-[8px]">Status</p>
              </div>
            </div>
          </div>
        )}

        {view === 'failover' && failover && (
          <div className="space-y-3">
            <div className="p-3 rounded-lg bg-green-500/5 border border-green-500/20">
              <h4 className="text-[10px] font-mono text-green-400 mb-1">{failover.scenario_name}</h4>
              <p className="text-[9px] text-gray-400">{failover.description}</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px] font-mono">
              <div className="p-2 rounded-lg bg-gray-900/50 border border-[#1a1a4e]/60 text-center">
                <p className="text-cyan-400 text-xs font-bold">{failover.switchover_time_ms?.toFixed(1)}ms</p>
                <p className="text-gray-500 text-[8px]">Switchover</p>
              </div>
              <div className="p-2 rounded-lg bg-gray-900/50 border border-[#1a1a4e]/60 text-center">
                <p className="text-red-400 text-xs font-bold">{failover.data_loss_percent}%</p>
                <p className="text-gray-500 text-[8px]">Data Loss</p>
              </div>
              <div className="p-2 rounded-lg bg-gray-900/50 border border-[#1a1a4e]/60 text-center">
                <p className="text-amber-400 text-xs font-bold">{failover.ecmp_paths}</p>
                <p className="text-gray-500 text-[8px]">ECMP Paths</p>
              </div>
              <div className="p-2 rounded-lg bg-gray-900/50 border border-[#1a1a4e]/60 text-center">
                <p className={failover.restored ? 'text-green-400 text-xs font-bold' : 'text-red-400 text-xs font-bold'}>
                  {failover.restored ? '✅ Restored' : '❌ Lost'}
                </p>
                <p className="text-gray-500 text-[8px]">Status</p>
              </div>
            </div>
            <div className="p-3 rounded-lg bg-gray-900/50 border border-[#1a1a4e]/60">
              <p className="text-[9px] font-mono text-gray-400">Backup Path: <span className="text-cyan-300">{failover.backup_path?.join('') || 'N/A'}</span></p>
            </div>
          </div>
        )}

        {view === 'ecmp' && loadBalancing && (
          <div className="space-y-3">
            <div className="p-3 rounded-lg bg-gray-900/50 border border-[#1a1a4e]/60">
              <p className="text-[10px] font-mono text-gray-400 mb-2">⚖️ ECMP — Equal Cost Multi Path</p>
              <p className="text-[9px] text-gray-500 mb-3">{loadBalancing.description}</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {loadBalancing.distribution_algorithm && (
                  <div className="p-2 rounded-lg bg-indigo-500/5 border border-indigo-500/20 col-span-full">
                    <p className="text-[9px] font-mono text-indigo-300">Algorithm: {loadBalancing.distribution_algorithm}</p>
                  </div>
                )}
                {(loadBalancing.paths || []).map((path, i) => (
                  <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.1 }}
                    className={`p-2 rounded-lg border text-[9px] font-mono ${path.active ? 'bg-green-500/5 border-green-500/20' : 'bg-gray-900 border-[#1a1a4e]/60'}`}>
                    <p className={path.active ? 'text-green-300' : 'text-gray-500'}>{path.path}</p>
                    <p className="text-gray-500">Cost: {path.cost} {path.active ? '✅ Active' : '⛔ Inactive'}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        )}

        {view === 'failures' && (
          <div className="space-y-3">
            {(failures || []).map((failure, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                className={`p-3 rounded-lg border ${
                  failure.severity === 'critical' ? 'bg-red-500/5 border-red-500/20' :
                  failure.severity === 'error' ? 'bg-amber-500/5 border-amber-500/20' :
                  'bg-yellow-500/5 border-yellow-500/20'
                }`}>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm">{failure.icon || '⚠️'}</span>
                  <span className="text-[10px] font-mono text-gray-200 font-semibold">{failure.name}</span>
                  <span className={`px-1.5 py-0.5 rounded text-[8px] font-mono ${
                    failure.severity === 'critical' ? 'bg-red-500/20 text-red-300' :
                    failure.severity === 'error' ? 'bg-amber-500/20 text-amber-300' :
                    'bg-yellow-500/20 text-yellow-300'
                  }`}>{failure.severity}</span>
                </div>
                <p className="text-[9px] text-gray-400 mb-1">{failure.description}</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[8px] font-mono">
                  <div className="p-1.5 rounded bg-gray-900/50">
                    <p className="text-red-400">Cause</p>
                    <p className="text-gray-500">{failure.cause}</p>
                  </div>
                  <div className="p-1.5 rounded bg-gray-900/50">
                    <p className="text-amber-400">Impact</p>
                    <p className="text-gray-500">{failure.impact}</p>
                  </div>
                  <div className="p-1.5 rounded bg-gray-900/50">
                    <p className="text-green-400">Solution</p>
                    <p className="text-gray-500">{failure.solution}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
