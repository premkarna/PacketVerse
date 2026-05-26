import { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { simulatePropagation } from '../../services/routingApi';

/**
 * RoutePropagationAnimation — Animated visualization of route advertisements
 * propagating through a network.
 */
export default function RoutePropagationAnimation() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [protocol, setProtocol] = useState('ospf');
  const [activeHop, setActiveHop] = useState(-1);
  const [animating, setAnimating] = useState(false);
  const timerRef = useRef(null);
  const mountedRef = useRef(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const r = await simulatePropagation({ source_router: 'R1', network: '10.0.0.0', prefix: 16, protocol });
      setData(r);
      setActiveHop(-1);
    } catch { setData(null); }
    setLoading(false);
  }, [protocol]);

  useEffect(() => {
    fetchData();
    return () => { mountedRef.current = false; };
  }, [fetchData]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startAnimation = () => {
    if (!data?.advertisements?.length) return;
    if (timerRef.current) clearInterval(timerRef.current);
    setAnimating(true);
    setActiveHop(0);
    let hop = 0;
    const interval = { ospf: 600, rip: 1200, bgp: 800 }[protocol] || 800;
    timerRef.current = setInterval(() => {
      hop++;
      if (!mountedRef.current || hop >= data.advertisements.length) {
        if (timerRef.current) clearInterval(timerRef.current);
        timerRef.current = null;
        if (mountedRef.current) setAnimating(false);
        return;
      }
      setActiveHop(hop);
    }, interval);
  };

  const protocolInfo = {
    rip: { name: 'RIP', color: 'text-cyan-400', bg: 'bg-cyan-500/20', border: 'border-cyan-500/30', speed: '30s per hop' },
    ospf: { name: 'OSPF', color: 'text-purple-400', bg: 'bg-purple-500/20', border: 'border-purple-500/30', speed: '~1s per hop' },
    bgp: { name: 'BGP', color: 'text-pink-400', bg: 'bg-pink-500/20', border: 'border-pink-500/30', speed: '~5s per advertisement' },
  };

  const info = protocolInfo[protocol] || protocolInfo.ospf;

  if (loading) return <div className="p-6 text-center text-gray-500 text-[10px] font-mono">Loading route propagation...</div>;

  return (
    <div className="space-y-4">
      <div className="p-4 sm:p-6 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-gray-200 flex items-center gap-2">📡 Route Propagation</h3>
            <p className="text-[10px] text-gray-500 mt-1">Watch how route advertisements spread across the network.</p>
          </div>
        </div>

        {/* Protocol Selector */}
        <div className="flex flex-wrap items-center gap-3 mb-4">
          {['ospf', 'rip', 'bgp'].map((p) => (
            <button key={p} onClick={() => { setProtocol(p); setActiveHop(-1); }}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-mono border transition-all ${
                protocol === p
                  ? 'bg-indigo-600/20 border-indigo-500/40 text-indigo-300'
                  : 'bg-gray-900 border-[#1a1a4e]/60 text-gray-500 hover:border-gray-600'
              }`}>
              {p.toUpperCase()}
            </button>
          ))}
          <button onClick={startAnimation} disabled={animating}
            className="px-4 py-1.5 rounded-lg bg-indigo-600/20 text-indigo-300 text-[10px] font-mono hover:bg-indigo-600/30 transition-colors disabled:opacity-30 ml-auto">
            {animating ? '▶ Playing...' : '▶ Play Animation'}
          </button>
        </div>

        {/* Speed info */}
        <div className="mb-4 text-[9px] font-mono text-gray-600">
          <span className={info.color}>{info.name}</span>: propagation speed — <span className="text-gray-400">{info.speed}</span>
        </div>

        {/* Propagation visualization */}
        <div className="p-4 rounded-lg bg-gray-900/50 border border-[#1a1a4e]/60">
          <div className="flex items-center justify-center gap-0">
            {(data?.advertisements || []).map((ad, i) => {
              const isActive = animating ? i <= activeHop : true;
              const isCurrent = i === activeHop;
              const routers = ad.path || [];
              return (
                <div key={i} className="flex items-center">
                  {/* Router node */}
                  <motion.div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-[9px] font-mono border-2 transition-all ${
                      isCurrent ? 'border-indigo-400 bg-indigo-600/30 text-indigo-200 scale-110' :
                      isActive ? 'border-[#1a1a4e] bg-gray-800 text-gray-400' :
                      'border-[#1a1a4e] bg-gray-900 text-gray-600 opacity-40'
                    }`}>
                    {ad.source_router}
                  </motion.div>
                  {/* Arrow connector */}
                  {i < (data?.advertisements?.length || 0) - 1 && (
                    <motion.div
                      className={`w-8 h-0.5 mx-1 transition-all ${isCurrent || (animating && i < activeHop) ? 'bg-indigo-500' : 'bg-gray-800'}`}>
                      <motion.div className="w-2 h-2 rounded-full bg-indigo-400 -mt-[3px] ml-3"
                        animate={isCurrent ? { x: [0, 4, 0], opacity: [1, 0.5, 1] } : {}}
                        transition={{ repeat: Infinity, duration: 0.6 }} />
                    </motion.div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Timeline labels */}
          <div className="flex items-center justify-center gap-0 mt-3">
            {(data?.advertisements || []).map((ad, i) => (
              <div key={i} className="flex items-center">
                <div className={`text-[7px] font-mono ${i === activeHop ? 'text-indigo-300' : 'text-gray-600'} min-w-[40px] text-center`}>
                  {ad.timestamp_ms}ms
                </div>
                {i < (data?.advertisements?.length || 0) - 1 && <div className="w-8" />}
              </div>
            ))}
          </div>
        </div>

        {/* Active advertisement detail */}
        {activeHop >= 0 && data?.advertisements?.[activeHop] && (
          <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
            className="p-3 rounded-lg bg-indigo-500/5 border border-indigo-500/20">
            <p className="text-[10px] font-mono text-indigo-300 mb-1">
              📡 Hop {activeHop + 1}: {data.advertisements[activeHop].description}
            </p>
            <p className="text-[9px] text-gray-500">
              Network: {data.advertisements[activeHop].destination_network}/{data.advertisements[activeHop].prefix_length} |
              Protocol: {data.advertisements[activeHop].protocol?.toUpperCase()} |
              Metric: {data.advertisements[activeHop].metric} |
              TTL: {data.advertisements[activeHop].ttl}
            </p>
          </motion.div>
        )}

        {/* Result */}
        {activeHop >= (data?.advertisements?.length || 1) - 1 && !animating && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="p-3 rounded-lg bg-green-500/5 border border-green-500/20 mt-3">
            <p className="text-[10px] font-mono text-green-400">
              ✅ Route propagated across {data?.routers_updated?.length || 0} routers in {data?.propagation_time_ms}ms — convergence reached!
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
