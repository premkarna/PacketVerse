import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getRoutingLabState } from '../../services/labApi';

/**
 * RoutingLab — Interactive routing simulation with static routes,
 * OSPF, routing tables, route propagation, and convergence.
 */
export default function RoutingLab({ onAddEvent }) {
  const [routingState, setRoutingState] = useState(null);
  const [protocol, setProtocol] = useState('static');
  const [loading, setLoading] = useState(true);
  const [selectedRouter, setSelectedRouter] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const data = await getRoutingLabState(protocol);
        setRoutingState(data);
        if (data.routers?.length > 0 && !selectedRouter) {
          setSelectedRouter(data.routers[0].id);
        }
        onAddEvent?.({ type: 'routing_update', message: `Loaded ${protocol} routing state` });
      } catch (e) {
        console.error('Failed to load routing lab:', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [protocol]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!routingState) {
    return (
      <div className="p-6 rounded-xl bg-[#0a0a1a] border border-red-500/30">
        <p className="text-sm text-red-400 font-mono">Failed to load routing lab data.</p>
      </div>
    );
  }

  const { routers, routing_tables, is_converged, convergence_time_ms } = routingState;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">🗺️ Routing Lab</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          Routers use routing tables to determine where to forward packets. In static routing,
          an administrator manually adds routes. In dynamic routing (OSPF), routers exchange
          information and calculate the best paths automatically.
        </p>
      </div>

      {/* Protocol Selector */}
      <div className="flex items-center gap-2 p-3 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <span className="text-[10px] text-gray-600 font-mono">Protocol:</span>
        {['static', 'ospf'].map((p) => (
          <button key={p} onClick={() => setProtocol(p)}
            className={`px-4 py-2 rounded-lg text-xs font-mono transition-all ${
              protocol === p
                ? 'bg-indigo-600/20 text-indigo-300 shadow-sm'
                : 'text-gray-600 hover:text-gray-400 hover:bg-gray-800/20'
            }`}>
            {p === 'static' ? '📝 Static' : '🔄 OSPF'}
          </button>
        ))}
        <div className="flex-1" />
        {is_converged && (
          <span className="flex items-center gap-1.5 text-[10px] text-green-400 font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
            Converged ({convergence_time_ms?.toFixed(0)}ms)
          </span>
        )}
      </div>

      {/* Router Network Map */}
      <div className="relative h-[220px] rounded-xl bg-[#060612] border border-[#1a1a4e]/60 overflow-hidden"
        style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(99,102,241,0.06) 1px, transparent 0)', backgroundSize: '20px 20px' }}>
        {/* Router Nodes */}
        {routers?.map((router, i) => {
          const x = 80 + i * 280;
          const y = 60;
          const isSelected = selectedRouter === router.id;
          return (
            <div key={router.id}
              style={{ left: x, top: y, position: 'absolute' }}
              onClick={() => setSelectedRouter(router.id)}
              className={`flex flex-col items-center cursor-pointer transition-all ${
                isSelected ? 'scale-110' : ''
              }`}>
              <div className={`w-16 h-16 rounded-xl flex items-center justify-center transition-all ${
                isSelected
                  ? 'bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/30 ring-2 ring-indigo-400'
                  : 'bg-gradient-to-br from-indigo-600 to-purple-800 shadow-lg shadow-black/30'
              }`}>
                <span className="text-2xl">📡</span>
              </div>
              <p className="text-[10px] text-gray-400 font-mono mt-2">{router.name}</p>
              {router.interfaces?.slice(0, 2).map((iface) => (
                iface.ip_address && (
                  <p key={iface.id} className="text-[8px] text-gray-600 font-mono">{iface.ip_address}</p>
                )
              ))}
            </div>
          );
        })}

        {/* Connection Lines */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          {routers?.slice(0, -1).map((_, i) => {
            const x1 = 80 + i * 280 + 32;
            const y1 = 60 + 80;
            const x2 = 80 + (i + 1) * 280 + 32;
            const y2 = 60 + 80;
            return (
              <g key={i}>
                <line x1={x1} y1={y1} x2={x2} y2={y2}
                  stroke="rgba(99,102,241,0.3)" strokeWidth="2" strokeDasharray="6 3" />
                <text x={(x1 + x2) / 2 - 20} y={y1 - 8}
                  className="text-[8px] fill-gray-600 font-mono">
                  {routers[i]?.interfaces?.find((iface) => iface.ip_address)?.ip_address || '10.0.0.x/24'}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected Router Routing Table */}
      {selectedRouter && (
        <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
          <h3 className="text-xs font-semibold text-gray-300 mb-3 flex items-center gap-2">
            📋 Routing Table
            <span className="text-[9px] text-gray-600 font-mono">
              — {routers?.find((r) => r.id === selectedRouter)?.name}
            </span>
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-[10px] font-mono">
              <thead>
                <tr className="text-gray-600 border-b border-[#1a1a4e]/40">
                  <th className="text-left py-2 pr-4">Network</th>
                  <th className="text-left py-2 pr-4">Prefix</th>
                  <th className="text-left py-2 pr-4">Next Hop</th>
                  <th className="text-left py-2 pr-4">Interface</th>
                  <th className="text-left py-2 pr-4">Metric</th>
                  <th className="text-left py-2">Protocol</th>
                </tr>
              </thead>
              <tbody>
                {(routing_tables?.[selectedRouter] || []).length === 0 ? (
                  <tr><td colSpan={6} className="py-4 text-center text-gray-700">No routes</td></tr>
                ) : (
                  (routing_tables[selectedRouter] || []).map((route, i) => (
                    <tr key={i} className="border-b border-[#1a1a4e]/20 hover:bg-gray-900/30">
                      <td className="py-2 pr-4 text-gray-300">{route.network}</td>
                      <td className="py-2 pr-4 text-gray-400">/{route.prefix_length}</td>
                      <td className="py-2 pr-4 text-gray-400">{route.next_hop}</td>
                      <td className="py-2 pr-4 text-gray-400">{route.interface}</td>
                      <td className="py-2 pr-4">
                        <span className={`px-2 py-0.5 rounded text-[8px] ${
                          route.metric === 0 ? 'bg-green-500/10 text-green-400' : 'bg-cyan-500/10 text-cyan-400'
                        }`}>{route.metric}</span>
                      </td>
                      <td className="py-2">
                        <span className={`px-2 py-0.5 rounded text-[8px] font-mono ${
                          route.protocol === 'connected' ? 'bg-green-500/10 text-green-400' :
                          route.protocol === 'static' ? 'bg-cyan-500/10 text-cyan-400' :
                          'bg-purple-500/10 text-purple-400'
                        }`}>{route.protocol}</span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {/* Route Count Summary */}
          <div className="mt-3 flex gap-3 text-[9px] text-gray-600 font-mono">
            <span>Connected: {(routing_tables?.[selectedRouter] || []).filter((r) => r.protocol === 'connected').length}</span>
            <span>Static: {(routing_tables?.[selectedRouter] || []).filter((r) => r.protocol === 'static').length}</span>
            <span>Dynamic (OSPF): {(routing_tables?.[selectedRouter] || []).filter((r) => r.protocol === 'ospf').length}</span>
          </div>
        </div>
      )}

      {/* Protocol Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-500/5 via-cyan-500/5 to-transparent border border-[#1a1a4e]/60">
          <h3 className="text-xs font-semibold text-gray-300 mb-2">📝 Static Routing</h3>
          <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
            Manually configured by network administrators. Each router must have explicit routes for
            every network it needs to reach. Simple and predictable, but doesn't scale well. Best for
            small networks or specific control requirements. No overhead from routing protocol messages.
          </p>
          <div className="mt-2 flex flex-wrap gap-1">
            {['Simple', 'Secure', 'No overhead', 'Manual updates', 'Small networks'].map((t) => (
              <span key={t} className="px-2 py-0.5 rounded text-[8px] bg-gray-800/50 text-gray-500 font-mono">{t}</span>
            ))}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-gradient-to-r from-purple-500/5 via-cyan-500/5 to-transparent border border-[#1a1a4e]/60">
          <h3 className="text-xs font-semibold text-gray-300 mb-2">🔄 OSPF (Dynamic)</h3>
          <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
            Automatically discovers neighbors and exchanges routing information. Uses SPF (Dijkstra)
            algorithm to find shortest paths. Converges quickly (seconds) after topology changes.
            Scales to large networks with areas. Bandwidth overhead from hello packets and LSA updates.
          </p>
          <div className="mt-2 flex flex-wrap gap-1">
            {['Automatic', 'Fast convergence', 'Scalable', 'SPF algorithm', 'Areas'].map((t) => (
              <span key={t} className="px-2 py-0.5 rounded text-[8px] bg-gray-800/50 text-gray-500 font-mono">{t}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Educational Section */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-amber-500/5 via-orange-500/5 to-transparent border border-[#1a1a4e]/60">
        <h3 className="text-xs font-semibold text-gray-300 mb-2">💡 How Routing Works</h3>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          When a router receives a packet, it examines the destination IP address and performs a
          longest prefix match against its routing table. The most specific matching route determines
          the next hop. If no match is found, the packet is dropped (or sent to the default route if
          configured). Static routes are manually added, while dynamic protocols like OSPF automatically
          maintain routing tables. OSPF routers form neighbor relationships by sending hello packets,
          exchange Link State Advertisements (LSAs) to build a Link State Database (LSDB), and then
          run the SPF algorithm to calculate the best path to each destination.
        </p>
      </div>
    </div>
  );
}
