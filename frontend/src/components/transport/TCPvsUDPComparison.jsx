import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getTCPvsUDPComparison, getApplications } from '../../services/transportApi';

/**
 * TCPvsUDPComparison — Interactive comparison between TCP and UDP protocols.
 * Displays side-by-side comparison across 12+ aspects, real-world applications,
 * and guidance on when to use each protocol.
 */
export default function TCPvsUDPComparison() {
  const [comparison, setComparison] = useState(null);
  const [applications, setApplications] = useState(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('comparison');
  const [appCategory, setAppCategory] = useState('all');

  useEffect(() => {
    let mounted = true;
    Promise.all([getTCPvsUDPComparison(), getApplications()])
      .then(([c, a]) => {
        if (mounted) { setComparison(c); setApplications(a); }
      })
      .catch(() => {})
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  if (loading) {
    return (
      <div className="p-8 text-center text-gray-600 font-mono text-xs">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} className="inline-block text-xl mb-2">🔄</motion.div>
        <p>Loading comparison data...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Mode selector */}
      <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
        {[
          { id: 'comparison', label: 'Comparison Table', icon: '⚖️' },
          { id: 'applications', label: 'Real-World Apps', icon: '🌍' },
          { id: 'guidance', label: 'When to Use', icon: '💡' },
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

      {viewMode === 'comparison' && comparison && (
        <ComparisonTableView data={comparison} />
      )}

      {viewMode === 'applications' && applications && (
        <ApplicationsView
          data={applications}
          appCategory={appCategory}
          setAppCategory={setAppCategory}
        />
      )}

      {viewMode === 'guidance' && comparison && (
        <GuidanceView data={comparison} />
      )}
    </div>
  );
}

function ComparisonTableView({ data }) {
  if (!data || !data.comparisons) return null;

  return (
    <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
      <h3 className="text-sm font-semibold text-gray-200 mb-3">⚖️ TCP vs UDP — Side by Side</h3>

      {/* Header */}
      <div className="grid grid-cols-[100px_1fr_1fr] gap-2 mb-2 px-3">
        <div className="text-[9px] font-mono text-gray-700 uppercase tracking-wider">Aspect</div>
        <div className="text-[9px] font-mono uppercase tracking-wider text-center">
          <span className="px-2 py-0.5 rounded bg-green-500/10 border border-green-500/30 text-green-400">TCP</span>
        </div>
        <div className="text-[9px] font-mono uppercase tracking-wider text-center">
          <span className="px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">UDP</span>
        </div>
      </div>

      {/* Comparison rows */}
      <div className="space-y-1">
        {data.comparisons.map((item, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.03 }}
            className="grid grid-cols-[100px_1fr_1fr] gap-2 p-2 rounded-lg hover:bg-[#060612] transition-colors"
          >
            <div className="flex items-center gap-1.5">
              <span className="text-xs">{item.icon}</span>
              <span className="text-[9px] font-mono text-gray-400">{item.aspect}</span>
            </div>
            <div className="text-[9px] text-green-300 font-mono text-center px-1.5 py-1 rounded bg-green-500/5 border border-green-500/10">
              {item.tcp_value}
            </div>
            <div className="text-[9px] text-cyan-300 font-mono text-center px-1.5 py-1 rounded bg-cyan-500/5 border border-cyan-500/10">
              {item.udp_value}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Quick stat comparison */}
      <div className="grid grid-cols-2 gap-3 mt-4">
        <div className="p-3 rounded-lg bg-gradient-to-br from-green-600/10 to-emerald-800/10 border border-green-500/20">
          <h4 className="text-xs font-semibold text-green-400 mb-2">TCP at a Glance</h4>
          <ul className="space-y-1">
            <li className="text-[8px] text-gray-500 flex items-center gap-1.5">
              <span className="text-green-400">✓</span> Reliable — guaranteed delivery
            </li>
            <li className="text-[8px] text-gray-500 flex items-center gap-1.5">
              <span className="text-green-400">✓</span> Ordered — data arrives in sequence
            </li>
            <li className="text-[8px] text-gray-500 flex items-center gap-1.5">
              <span className="text-green-400">✓</span> Flow & congestion controlled
            </li>
            <li className="text-[8px] text-gray-500 flex items-center gap-1.5">
              <span className="text-red-400">✗</span> Higher overhead (20-60B header)
            </li>
            <li className="text-[8px] text-gray-500 flex items-center gap-1.5">
              <span className="text-red-400">✗</span> Slower — handshake + ACKs
            </li>
          </ul>
        </div>
        <div className="p-3 rounded-lg bg-gradient-to-br from-cyan-600/10 to-teal-800/10 border border-cyan-500/20">
          <h4 className="text-xs font-semibold text-cyan-400 mb-2">UDP at a Glance</h4>
          <ul className="space-y-1">
            <li className="text-[8px] text-gray-500 flex items-center gap-1.5">
              <span className="text-green-400">✓</span> Fast — no connection setup
            </li>
            <li className="text-[8px] text-gray-500 flex items-center gap-1.5">
              <span className="text-green-400">✓</span> Low overhead (8B header)
            </li>
            <li className="text-[8px] text-gray-500 flex items-center gap-1.5">
              <span className="text-green-400">✓</span> No delay — send immediately
            </li>
            <li className="text-[8px] text-gray-500 flex items-center gap-1.5">
              <span className="text-red-400">✗</span> Unreliable — no delivery guarantee
            </li>
            <li className="text-[8px] text-gray-500 flex items-center gap-1.5">
              <span className="text-red-400">✗</span> No ordering — data may mix
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function ApplicationsView({ data, appCategory, setAppCategory }) {
  if (!data || !data.applications) return null;

  const filteredApps = appCategory === 'all'
    ? data.applications
    : data.applications.filter(a => a.category === appCategory);

  return (
    <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
      <h3 className="text-sm font-semibold text-gray-200 mb-3">🌍 Real-World Applications</h3>

      {/* Category filter */}
      <div className="flex flex-wrap gap-1 mb-4">
        <button onClick={() => setAppCategory('all')}
          className={`px-2.5 py-1 rounded-lg text-[9px] font-mono transition-all ${
            appCategory === 'all'
              ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
              : 'text-gray-600 hover:text-gray-400 bg-[#060612] border border-[#1a1a4e]/40'
          }`}>
          All ({data.applications.length})
        </button>
        {data.categories.map((cat) => (
          <button key={cat.id} onClick={() => setAppCategory(cat.id)}
            className={`px-2.5 py-1 rounded-lg text-[9px] font-mono transition-all ${
              appCategory === cat.id
                ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                : 'text-gray-600 hover:text-gray-400 bg-[#060612] border border-[#1a1a4e]/40'
            }`}>
            {cat.icon} {cat.title} ({cat.count})
          </button>
        ))}
      </div>

      {/* App cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {filteredApps.map((app, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center text-lg border"
                style={{ background: `${app.color}18`, borderColor: `${app.color}44` }}>
                <span>{app.icon}</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="text-[11px] font-semibold text-gray-200">{app.name}</h4>
                  <span className={`text-[7px] font-mono px-1 rounded ${
                    app.primary_protocol === 'TCP'
                      ? 'bg-green-500/10 text-green-400'
                      : 'bg-cyan-500/10 text-cyan-400'
                  }`}>
                    {app.primary_protocol}
                  </span>
                </div>
                <p className="text-[9px] text-gray-500 mt-1">{app.description}</p>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="text-[7px] font-mono text-gray-600">Port {app.port}</span>
                  <span className="text-[7px] text-gray-700">|</span>
                  <span className="text-[7px] text-gray-600">{app.category}</span>
                </div>
                <p className="text-[8px] text-gray-600 mt-1.5 leading-relaxed">
                  {app.why_this_protocol}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function GuidanceView({ data }) {
  if (!data) return null;

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <h3 className="text-sm font-semibold text-gray-200 mb-3">💡 When to Use TCP vs UDP</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-lg bg-gradient-to-br from-green-600/10 to-emerald-800/10 border border-green-500/20">
            <h4 className="text-xs font-semibold text-green-400 mb-2">
              <span className="mr-1">✅</span> Use TCP when...
            </h4>
            <p className="text-[9px] text-gray-500 leading-relaxed whitespace-pre-line">{data.when_to_use_tcp}</p>
          </div>
          <div className="p-4 rounded-lg bg-gradient-to-br from-cyan-600/10 to-teal-800/10 border border-cyan-500/20">
            <h4 className="text-xs font-semibold text-cyan-400 mb-2">
              <span className="mr-1">✅</span> Use UDP when...
            </h4>
            <p className="text-[9px] text-gray-500 leading-relaxed whitespace-pre-line">{data.when_to_use_udp}</p>
          </div>
        </div>
      </div>

      <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-500/10 via-cyan-500/5 to-transparent border border-[#1a1a4e]/60">
        <h4 className="text-xs font-semibold text-gray-200 mb-2">🔑 Key Takeaway</h4>
        <p className="text-[10px] text-gray-500 leading-relaxed">{data.key_takeaway}</p>
      </div>

      {/* QUIC spotlight */}
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <h4 className="text-xs font-semibold text-gray-200 mb-2">⚡ Modern Innovation: QUIC (HTTP/3)</h4>
        <p className="text-[9px] text-gray-500 leading-relaxed">
          QUIC (Quick UDP Internet Connections) is Google's modern transport protocol that
          combines the best of both worlds: it runs over UDP but adds TCP's reliability,
          ordering, and congestion control — plus built-in TLS 1.3 encryption and 0-RTT
          connection establishment. HTTP/3 is built on QUIC and is now used by Google,
          YouTube, Meta, Cloudflare, and many major websites.
        </p>
        <div className="grid grid-cols-3 gap-2 mt-3">
          <div className="p-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-center">
            <span className="text-xs font-bold font-mono text-cyan-400">0-RTT</span>
            <span className="text-[7px] text-gray-600 block mt-0.5">Connection Time</span>
          </div>
          <div className="p-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-center">
            <span className="text-xs font-bold font-mono text-green-400">Built-in TLS</span>
            <span className="text-[7px] text-gray-600 block mt-0.5">Encryption</span>
          </div>
          <div className="p-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-center">
            <span className="text-xs font-bold font-mono text-indigo-400">No HoL</span>
            <span className="text-[7px] text-gray-600 block mt-0.5">Head-of-Line Blocking</span>
          </div>
        </div>
      </div>
    </div>
  );
}
