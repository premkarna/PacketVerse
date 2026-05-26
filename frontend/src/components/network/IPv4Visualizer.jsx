import { useState, useCallback, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { parseIPv4, getIPv4Breakdown, randomIPv4 } from '../../services/networkLayerApi';

/**
 * IPv4Visualizer — Interactive IPv4 address explorer with binary breakdown.
 */
export default function IPv4Visualizer() {
  const [ip, setIp] = useState('192.168.1.1');
  const [info, setInfo] = useState(null);
  const [breakdown, setBreakdown] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchData = useCallback(async (addr) => {
    setLoading(true);
    try {
      const [parsed, bd] = await Promise.all([
        parseIPv4(addr),
        getIPv4Breakdown(addr),
      ]);
      setInfo(parsed);
      setBreakdown(bd);
    } catch {
      // fallback
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(ip); }, [ip, fetchData]);

  const handleRandom = async () => {
    try {
      const r = await randomIPv4();
      setIp(r.address);
    } catch { /* ignore */ }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className="p-6 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
      <h3 className="text-sm font-semibold text-gray-200 mb-4 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" /> IPv4 Address Explorer
      </h3>

      {/* Input */}
      <div className="flex gap-2 mb-6">
        <div className="relative flex-1">
          <input
            value={ip} onChange={(e) => setIp(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/60 text-gray-200 text-xs font-mono outline-none focus:border-indigo-500/50 transition-colors"
            placeholder="Enter IPv4 address..."
          />
        </div>
        <button onClick={handleRandom}
          className="px-3 py-2 rounded-lg bg-indigo-600/10 border border-indigo-500/30 text-indigo-400 text-[10px] font-mono hover:bg-indigo-600/20 transition-all">
          🎲 Random
        </button>
      </div>

      {loading && <p className="text-[10px] font-mono text-gray-600">Loading...</p>}

      {info && !loading && (
        <div className="space-y-4">
          {/* Binary Breakdown */}
          {breakdown && (
            <div className="p-4 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
              <p className="text-[9px] font-mono text-gray-500 mb-2">Binary Breakdown</p>
              <div className="grid grid-cols-4 gap-2">
                {breakdown.octets_decimal.map((oct, i) => (
                  <motion.div key={i}
                    initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                    className="p-2 rounded-lg bg-indigo-500/5 border border-indigo-500/20 text-center">
                    <p className="text-xs font-mono text-indigo-300 font-bold">{oct}</p>
                    <p className="text-[9px] font-mono text-gray-500 mt-0.5 break-all">{breakdown.octets_binary[i]}</p>
                  </motion.div>
                ))}
              </div>
              <p className="text-[9px] font-mono text-gray-600 mt-2 text-center">
                Full: <span className="text-gray-400">{breakdown.binary_string}</span>
              </p>
            </div>
          )}

          {/* Info Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <InfoCard label="Class" value={info.address_class} color="text-indigo-400" />
            <InfoCard label="Type" value={info.address_type} color="text-cyan-400" />
            <InfoCard label="Private?" value={info.is_private ? 'Yes' : 'No'}
                      color={info.is_private ? 'text-yellow-400' : 'text-green-400'} />
            <InfoCard label="Loopback?" value={info.is_loopback ? 'Yes' : 'No'}
                      color={info.is_loopback ? 'text-yellow-400' : 'text-green-400'} />
          </div>

          {/* Description */}
          <div className="p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
            <p className="text-[10px] font-mono text-gray-400 leading-relaxed">{info.description}</p>
          </div>
        </div>
      )}
    </motion.div>
  );
}

function InfoCard({ label, value, color }) {
  return (
    <div className="p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
      <p className="text-[8px] font-mono text-gray-600 mb-1">{label}</p>
      <p className={`text-[10px] font-mono font-semibold ${color}`}>{value || '—'}</p>
    </div>
  );
}
