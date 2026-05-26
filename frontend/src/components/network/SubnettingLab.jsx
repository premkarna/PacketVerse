import { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { calculateSubnet, listSubnets, calculateVLSM } from '../../services/networkLayerApi';

/**
 * SubnettingLab — Interactive subnetting calculator and practice tool.
 */
export default function SubnettingLab() {
  const [ip, setIp] = useState('192.168.1.0');
  const [prefix, setPrefix] = useState(24);
  const [result, setResult] = useState(null);
  const [vlsmReq, setVlsmReq] = useState('[{"name":"HR","hosts":30},{"name":"IT","hosts":50},{"name":"Sales","hosts":20}]');
  const [vlsmResult, setVlsmResult] = useState(null);
  const [subnetList, setSubnetList] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeSection, setActiveSection] = useState('calculator');

  const calculate = useCallback(async () => {
    setLoading(true);
    try {
      const res = await calculateSubnet({ ip, prefix });
      setResult(res);
    } catch { /* ignore */ }
    setLoading(false);
  }, [ip, prefix]);

  useEffect(() => { calculate(); }, [calculate]);

  const showSubnets = async () => {
    try {
      const list = await listSubnets({ ip, current_prefix: prefix, new_prefix: prefix + 2 });
      setSubnetList(list);
    } catch { /* ignore */ }
  };

  const runVLSM = async () => {
    try {
      const res = await calculateVLSM({ base_network: `${ip}/${prefix}`, requirements: vlsmReq });
      setVlsmResult(res);
    } catch { /* ignore */ }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className="p-6 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
      <h3 className="text-sm font-semibold text-gray-200 mb-4 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-green-500" /> Subnetting Lab
      </h3>

      {/* Section Tabs */}
      <div className="flex gap-1 p-0.5 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 mb-4">
        {['calculator', 'subnets', 'vlsm'].map((s) => (
          <button key={s} onClick={() => setActiveSection(s)}
            className={`flex-1 px-3 py-2 rounded-lg text-[9px] font-mono transition-all ${
              activeSection === s ? 'bg-green-600/20 text-green-300' : 'text-gray-700 hover:text-gray-500'
            }`}>
            {s === 'calculator' ? '📐 Calculator' : s === 'subnets' ? '📋 Subnet List' : '📊 VLSM'}
          </button>
        ))}
      </div>

      {/* Input controls */}
      {activeSection !== 'vlsm' && (
        <div className="flex gap-2 mb-4">
          <input value={ip} onChange={(e) => setIp(e.target.value)}
            className="flex-1 px-3 py-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/60 text-gray-200 text-[10px] font-mono outline-none focus:border-green-500/50"
            placeholder="Network address" />
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-mono text-gray-600">/</span>
            <input type="number" min={0} max={32} value={prefix}
              onChange={(e) => setPrefix(parseInt(e.target.value) || 24)}
              className="w-16 px-2 py-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/60 text-gray-200 text-[10px] font-mono outline-none focus:border-green-500/50 text-center" />
          </div>
        </div>
      )}

      <AnimatePresence mode="wait">
        {activeSection === 'calculator' && result && (
          <motion.div key="calc" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="space-y-3">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              <ResultBox label="Network" value={result.network_address} color="text-indigo-400" />
              <ResultBox label="Broadcast" value={result.broadcast_address} color="text-cyan-400" />
              <ResultBox label="First Usable" value={result.first_usable} color="text-green-400" />
              <ResultBox label="Last Usable" value={result.last_usable} color="text-yellow-400" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <InfoBadge label="Subnet Mask" value={result.subnet_mask} color="bg-indigo-500/10" />
              <InfoBadge label="Usable Hosts" value={`${result.usable_hosts}`} color="bg-green-500/10" />
              <InfoBadge label="Wildcard" value={result.wildcard_mask} color="bg-cyan-500/10" />
            </div>
            <div className="p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
              <p className="text-[8px] font-mono text-gray-500 mb-1">Binary Subnet Mask</p>
              <p className="text-[9px] font-mono text-gray-300 break-all">{result.subnet_mask_binary}</p>
            </div>
            <button onClick={showSubnets}
              className="w-full px-3 py-2 rounded-lg bg-green-600/10 border border-green-500/30 text-green-400 text-[10px] font-mono hover:bg-green-600/20 transition-all">
              Show Subnets (/{(prefix || 24) + 2})
            </button>
          </motion.div>
        )}

        {activeSection === 'subnets' && (
          <motion.div key="subs" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
            {!subnetList ? (
              <button onClick={showSubnets}
                className="w-full px-3 py-2 rounded-lg bg-green-600/10 border border-green-500/30 text-green-400 text-[10px] font-mono hover:bg-green-600/20">
                Generate Subnet List
              </button>
            ) : (
              <div className="space-y-1.5 max-h-64 overflow-y-auto">
                {subnetList.subnets.map((sn, i) => (
                  <div key={i} className="p-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
                    <p className="text-[10px] font-mono text-green-300">{sn.cidr_notation}</p>
                    <p className="text-[8px] font-mono text-gray-500">
                      {sn.usable_hosts} usable hosts | {sn.first_usable} — {sn.last_usable}
                    </p>
                  </div>
                ))}
              </div>
            )}
            <p className="text-[9px] font-mono text-gray-600">
              {subnetList ? `${subnetList.number_of_subnets} subnets, ${subnetList.hosts_per_subnet} usable hosts each` : ''}
            </p>
          </motion.div>
        )}

        {activeSection === 'vlsm' && (
          <motion.div key="vlsm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
            <textarea value={vlsmReq} onChange={(e) => setVlsmReq(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/60 text-gray-300 text-[9px] font-mono outline-none focus:border-green-500/50 h-20 resize-none"
              placeholder='[{"name":"HR","hosts":30}]' />
            <button onClick={runVLSM}
              className="w-full px-3 py-2 rounded-lg bg-green-600/10 border border-green-500/30 text-green-400 text-[10px] font-mono hover:bg-green-600/20 transition-all">
              Calculate VLSM
            </button>
            {vlsmResult && vlsmResult.allocations.map((a, i) => (
              <div key={i} className="p-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
                <p className="text-[9px] font-mono text-green-300">{a.name}: {a.cidr}</p>
                <p className="text-[8px] font-mono text-gray-500">{a.usable_range} | {a.required_hosts} hosts</p>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function ResultBox({ label, value, color }) {
  return (
    <div className="p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
      <p className="text-[8px] font-mono text-gray-600 mb-0.5">{label}</p>
      <p className={`text-[10px] font-mono font-semibold ${color}`}>{value}</p>
    </div>
  );
}

function InfoBadge({ label, value, color }) {
  return (
    <div className={`p-2 rounded-lg ${color} border border-[#1a1a4e]/40`}>
      <p className="text-[8px] font-mono text-gray-500">{label}</p>
      <p className="text-[10px] font-mono text-gray-300">{value}</p>
    </div>
  );
}
