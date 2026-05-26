import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getPortRanges, getWellKnownPorts, getPortCommunication } from '../../services/transportApi';

/**
 * PortCommunicationViewer — Visualizes port ranges, well-known ports,
 * and client-server communication through ports.
 */
export default function PortCommunicationViewer() {
  const [ranges, setRanges] = useState(null);
  const [ports, setPorts] = useState(null);
  const [communication, setCommunication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('communication');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPort, setSelectedPort] = useState(null);

  useEffect(() => {
    let mounted = true;
    Promise.all([getPortRanges(), getWellKnownPorts(), getPortCommunication()])
      .then(([r, p, c]) => {
        if (mounted) { setRanges(r); setPorts(p); setCommunication(c); }
      })
      .catch(() => {})
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  if (loading) {
    return (
      <div className="p-8 text-center text-gray-600 font-mono text-xs">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} className="inline-block text-xl mb-2">🔄</motion.div>
        <p>Loading port data...</p>
      </div>
    );
  }

  const filteredPorts = ports
    ? ports.filter(p =>
        p.service.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.port.toString().includes(searchQuery)
      )
    : [];

  return (
    <div className="space-y-6">
      {/* Mode selector */}
      <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
        {[
          { id: 'communication', label: 'Communication', icon: '🔌' },
          { id: 'ranges', label: 'Port Ranges', icon: '📊' },
          { id: 'well-known', label: 'Well-Known Ports', icon: '📋' },
        ].map((mode) => (
          <button key={mode.id} onClick={() => setViewMode(mode.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-mono transition-all ${
              viewMode === mode.id
                ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                : 'text-gray-600 hover:text-gray-400'
            }`}>
            <span>{mode.icon}</span>{mode.label}
          </button>
        ))}
      </div>

      {viewMode === 'communication' && communication && (
        <PortCommunicationView data={communication} />
      )}

      {viewMode === 'ranges' && ranges && (
        <PortRangesView data={ranges} />
      )}

      {viewMode === 'well-known' && (
        <WellKnownPortsView
          ports={filteredPorts}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          selectedPort={selectedPort}
          setSelectedPort={setSelectedPort}
        />
      )}
    </div>
  );
}

function PortCommunicationView({ data }) {
  if (!data) return null;

  return (
    <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
      <h3 className="text-sm font-semibold text-gray-200 mb-3">🔌 Port Communication Visualization</h3>

      <div className="relative rounded-lg bg-[#060612] border border-[#1a1a4e]/40 p-6 min-h-[160px]">
        {/* Client */}
        <div className="absolute left-6 top-1/2 -translate-y-1/2 flex flex-col items-center">
          <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-indigo-600/30 to-indigo-800/30 border border-indigo-500/40 flex items-center justify-center">
            <span className="text-2xl">💻</span>
          </div>
          <span className="text-[9px] text-gray-500 mt-1.5 font-mono">Client</span>
          <motion.div
            className="mt-1 px-2 py-0.5 rounded border"
            style={{ background: 'rgba(99,102,241,0.1)', borderColor: 'rgba(99,102,241,0.3)' }}
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <span className="text-[9px] font-mono text-indigo-400">Port {data.source_port}</span>
          </motion.div>
          <span className="text-[7px] text-gray-700 mt-0.5">Ephemeral</span>
        </div>

        {/* Arrow indicator */}
        <div className="flex items-center justify-center h-full">
          <motion.div
            className="flex items-center gap-2"
            animate={{ x: [0, 5, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            <div className="flex flex-col items-center">
              <span className="text-[20px] text-cyan-400">➡️</span>
              <span className="text-[10px] font-mono text-gray-500 mt-1">{data.protocol}</span>
              <span className="text-[8px] text-gray-700">{data.service}</span>
            </div>
          </motion.div>
        </div>

        {/* Server */}
        <div className="absolute right-6 top-1/2 -translate-y-1/2 flex flex-col items-center">
          <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-green-600/30 to-emerald-800/30 border border-green-500/40 flex items-center justify-center">
            <span className="text-2xl">🖥️</span>
          </div>
          <span className="text-[9px] text-gray-500 mt-1.5 font-mono">Server</span>
          <motion.div
            className="mt-1 px-2 py-0.5 rounded border"
            style={{ background: 'rgba(34,197,94,0.1)', borderColor: 'rgba(34,197,94,0.3)' }}
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2, repeat: Infinity, delay: 1 }}
          >
            <span className="text-[9px] font-mono text-green-400">Port {data.dest_port}</span>
          </motion.div>
          <span className="text-[7px] text-gray-700 mt-0.5">Well-Known</span>
        </div>

        {/* State badge */}
        <div className="absolute top-2 left-1/2 -translate-x-1/2">
          <span className="px-2 py-0.5 rounded-full text-[8px] font-mono bg-green-500/10 border border-green-500/30 text-green-400">
            🔗 {data.state}
          </span>
        </div>
      </div>

      {/* Direction */}
      <div className="mt-4 p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs">📡</span>
          <span className="text-[10px] font-semibold text-gray-400">{data.source_label} → {data.dest_label}</span>
        </div>
        <p className="text-[9px] text-gray-500 leading-relaxed">
          The client uses an ephemeral port ({data.source_port}) to connect to the server's
          well-known port ({data.dest_port}). The socket pair (IP:Port) uniquely identifies
          this connection. The server's port remains constant, while the client's port changes
          for each new connection.
        </p>
      </div>
    </div>
  );
}

function PortRangesView({ data }) {
  if (!data) return null;

  const totalPorts = data.reduce((s, r) => s + (r.count || 0), 0);

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <h3 className="text-sm font-semibold text-gray-200 mb-3">📊 Port Range Categories</h3>

        {/* Visual port spectrum */}
        <div className="relative h-8 rounded-lg overflow-hidden bg-[#060612] border border-[#1a1a4e]/40 mb-4">
          {data.map((range, i) => {
            const widthPct = ((range.count || 1) / totalPorts) * 100;
            const colors = ['#6366f1', '#22d3ee', '#22c55e'];
            const prevWidth = data.slice(0, i).reduce((s, r) => s + ((r.count || 1) / totalPorts) * 100, 0);
            return (
              <div
                key={i}
                className="absolute inset-y-0 flex items-center justify-center"
                style={{
                  left: `${prevWidth}%`,
                  width: `${widthPct}%`,
                  background: `${colors[i]}22`,
                  borderRight: i < data.length - 1 ? `1px solid ${colors[i]}66` : 'none',
                }}
              >
                <span className="text-[7px] font-mono" style={{ color: colors[i] }}>{range.count}</span>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {data.map((range, i) => {
            const colors = [{ primary: '#6366f1', bg: 'rgba(99,102,241,0.1)', border: 'rgba(99,102,241,0.3)' },
              { primary: '#22d3ee', bg: 'rgba(34,211,238,0.1)', border: 'rgba(34,211,238,0.3)' },
              { primary: '#22c55e', bg: 'rgba(34,197,94,0.1)', border: 'rgba(34,197,94,0.3)' }];
            const c = colors[i] || colors[0];
            return (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="p-3 rounded-lg border"
                style={{ background: c.bg, borderColor: c.border }}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-semibold" style={{ color: c.primary }}>
                    {range.category.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </span>
                  <span className="text-[18px] font-bold font-mono" style={{ color: c.primary }}>{range.count}</span>
                </div>
                <p className="text-[8px] text-gray-500 font-mono mb-1">{range.start_port} – {range.end_port}</p>
                <p className="text-[8px] text-gray-600 leading-relaxed">{range.description}</p>
              </motion.div>
            );
          })}
        </div>

        <p className="text-[9px] text-gray-600 mt-3 p-2 rounded bg-indigo-500/5 border border-indigo-500/10">
          <span className="text-indigo-400 font-semibold">🔑 Total: {totalPorts.toLocaleString()} ports</span>
          (0–65535, 16-bit unsigned integer)
        </p>
      </div>
    </div>
  );
}

function WellKnownPortsView({ ports, searchQuery, setSearchQuery, selectedPort, setSelectedPort }) {
  return (
    <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
      <h3 className="text-sm font-semibold text-gray-200 mb-3">📋 Well-Known Ports</h3>

      {/* Search */}
      <div className="relative mb-4">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-gray-600">🔍</span>
        <input
          type="text" placeholder="Search by port or service..." value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-8 pr-3 py-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-xs text-gray-300 placeholder-gray-700 focus:border-indigo-500/40 focus:outline-none"
        />
      </div>

      {/* Port grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-[400px] overflow-y-auto pr-1 custom-scrollbar">
        {ports.map((port, i) => (
          <motion.button
            key={i}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.02 }}
            onClick={() => setSelectedPort(selectedPort === i ? null : i)}
            className={`p-2 rounded-lg border text-left transition-all ${
              selectedPort === i
                ? 'bg-indigo-600/15 border-indigo-500/40'
                : 'bg-[#060612] border-[#1a1a4e]/40 hover:border-gray-700/60'
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="text-base">{port.icon}</span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-bold font-mono" style={{ color: port.color }}>
                    {port.port}
                  </span>
                  <span className="text-[8px] font-mono text-gray-600">{port.protocol}</span>
                </div>
                <p className="text-[9px] text-gray-400 truncate">{port.service}</p>
              </div>
            </div>

            {/* Expanded details */}
            {selectedPort === i && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-2 pt-2 border-t border-[#1a1a4e]/40"
              >
                <p className="text-[8px] text-gray-500 leading-relaxed mb-1">{port.description}</p>
                {port.security_note && (
                  <p className="text-[7px] text-amber-400/70 italic">{port.security_note}</p>
                )}
              </motion.div>
            )}
          </motion.button>
        ))}
      </div>

      {/* Empty state */}
      {ports.length === 0 && (
        <div className="py-8 text-center text-gray-600 text-xs font-mono">
          No ports matching "{searchQuery}"
        </div>
      )}
    </div>
  );
}
