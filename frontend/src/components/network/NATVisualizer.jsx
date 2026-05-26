import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getNATExplanation, simulateNAT } from '../../services/networkLayerApi';

/**
 * NATVisualizer — Interactive NAT/PAT translation visualization and explanation.
 */
export default function NATVisualizer() {
  const [explanation, setExplanation] = useState(null);
  const [translation, setTranslation] = useState(null);
  const [activeType, setActiveType] = useState(0);

  useEffect(() => {
    getNATExplanation().then(setExplanation).catch(() => {});
  }, []);

  const handleTranslate = async () => {
    try {
      const res = await simulateNAT({});
      setTranslation(res);
    } catch { /* ignore */ }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className="p-6 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
      <h3 className="text-sm font-semibold text-gray-200 mb-4 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-orange-500" /> NAT / PAT Translation
      </h3>

      {/* NAT Types */}
      {explanation && (
        <div className="flex gap-1 p-0.5 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 mb-4">
          {explanation.types.map((t, i) => (
            <button key={t.name} onClick={() => setActiveType(i)}
              className={`flex-1 px-2 py-2 rounded-lg text-[8px] font-mono transition-all ${
                activeType === i ? 'bg-orange-600/20 text-orange-300' : 'text-gray-700 hover:text-gray-500'
              }`}>
              {t.icon} {t.name.split(' ')[0]}
            </button>
          ))}
        </div>
      )}

      {/* Type Detail */}
      {explanation?.types[activeType] && (
        <div className="p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 mb-3">
          <p className="text-[10px] font-mono font-semibold text-orange-300 mb-1">
            {explanation.types[activeType].name}
          </p>
          <p className="text-[9px] font-mono text-gray-400">{explanation.types[activeType].description}</p>
          <p className="text-[8px] font-mono text-gray-600 mt-1">
            Use case: {explanation.types[activeType].use_case}
          </p>
        </div>
      )}

      {/* Translation Demo */}
      <button onClick={handleTranslate}
        className="w-full mb-3 px-3 py-2 rounded-lg bg-orange-600/10 border border-orange-500/30 text-orange-400 text-[10px] font-mono hover:bg-orange-600/20 transition-all">
        🔀 Simulate NAT Translation
      </button>

      {translation && (
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <div className="p-3 rounded-lg bg-indigo-500/5 border border-indigo-500/20">
              <p className="text-[8px] font-mono text-indigo-400 mb-1">🏠 Private</p>
              <p className="text-[10px] font-mono text-gray-200">{translation.private_ip}</p>
              <p className="text-[8px] font-mono text-gray-600">Port: {translation.private_port}</p>
            </div>
            <div className="p-3 rounded-lg bg-green-500/5 border border-green-500/20">
              <p className="text-[8px] font-mono text-green-400 mb-1">🌐 Public</p>
              <p className="text-[10px] font-mono text-gray-200">{translation.public_ip}</p>
              <p className="text-[8px] font-mono text-gray-600">Port: {translation.public_port}</p>
            </div>
          </div>
          <div className="flex justify-center">
            <motion.div animate={{ x: [0, 10, 0] }} transition={{ duration: 1.5, repeat: Infinity }}
              className="text-xs text-gray-600">🔄 NAT translates IP + Port</motion.div>
          </div>
          <div className="p-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
            <p className="text-[8px] font-mono text-gray-600">
              Pool: {translation.pool_used}/{translation.pool_size} used ({translation.pool_available} available)
            </p>
          </div>

          {/* Explanation */}
          <div className="p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
            <p className="text-[9px] font-mono text-gray-500 mb-1">Why NAT Matters</p>
            <p className="text-[8px] font-mono text-gray-500 leading-relaxed">
              {explanation?.description || 'NAT allows multiple devices to share a single public IP, conserving the limited pool of IPv4 addresses.'}
            </p>
          </div>
        </div>
      )}
    </motion.div>
  );
}
