import { useState, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import { parseIPv6, getIPv6Structure, randomIPv6 } from '../../services/networkLayerApi';

/**
 * IPv6Visualizer — Interactive IPv6 address explorer with structure breakdown.
 */
export default function IPv6Visualizer() {
  const [ip, setIp] = useState('2001:db8::1');
  const [info, setInfo] = useState(null);
  const [structure, setStructure] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchData = useCallback(async (addr) => {
    setLoading(true);
    try {
      const [parsed, struct] = await Promise.all([
        parseIPv6(addr), getIPv6Structure(addr),
      ]);
      setInfo(parsed);
      setStructure(struct);
    } catch { /* ignore */ }
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(ip); }, [ip, fetchData]);

  const handleRandom = async () => {
    try { const r = await randomIPv6(); setIp(r.address); }
    catch { /* ignore */ }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className="p-6 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
      <h3 className="text-sm font-semibold text-gray-200 mb-4 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" /> IPv6 Address Explorer
      </h3>

      <div className="flex gap-2 mb-6">
        <div className="relative flex-1">
          <input value={ip} onChange={(e) => setIp(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/60 text-gray-200 text-xs font-mono outline-none focus:border-cyan-500/50 transition-colors"
            placeholder="Enter IPv6 address..." />
        </div>
        <button onClick={handleRandom}
          className="px-3 py-2 rounded-lg bg-cyan-600/10 border border-cyan-500/30 text-cyan-400 text-[10px] font-mono hover:bg-cyan-600/20 transition-all">
          🎲 Random
        </button>
      </div>

      {loading && <p className="text-[10px] font-mono text-gray-600">Loading...</p>}

      {info && !loading && (
        <div className="space-y-4">
          {/* Hex Groups */}
          {structure && (
            <div className="p-4 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
              <p className="text-[9px] font-mono text-gray-500 mb-2">128-bit Structure</p>
              <div className="grid grid-cols-8 gap-1.5">
                {structure.groups_hex.map((group, i) => (
                  <motion.div key={i}
                    initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                    className={`p-1.5 rounded text-center border ${
                      i < 4 ? 'border-indigo-500/20 bg-indigo-500/5' : 'border-cyan-500/20 bg-cyan-500/5'
                    }`}>
                    <p className="text-[7px] font-mono text-gray-400">{group}</p>
                  </motion.div>
                ))}
              </div>
              <div className="flex justify-between mt-2 text-[7px] font-mono">
                <span className="text-indigo-400">Global Prefix / Subnet</span>
                <span className="text-cyan-400">Interface ID</span>
              </div>
            </div>
          )}

          {/* Info */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <div className="p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
              <p className="text-[8px] font-mono text-gray-600 mb-1">Type</p>
              <p className="text-[10px] font-mono font-semibold text-cyan-400">{info.address_type}</p>
            </div>
            <div className="p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
              <p className="text-[8px] font-mono text-gray-600 mb-1">Scope</p>
              <p className="text-[10px] font-mono font-semibold text-indigo-400">{info.scope}</p>
            </div>
            <div className="p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
              <p className="text-[8px] font-mono text-gray-600 mb-1">Full Address</p>
              <p className="text-[7px] font-mono text-gray-400 break-all">{info.full_address}</p>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
            <p className="text-[10px] font-mono text-gray-400 leading-relaxed">{info.description}</p>
          </div>
        </div>
      )}
    </motion.div>
  );
}
