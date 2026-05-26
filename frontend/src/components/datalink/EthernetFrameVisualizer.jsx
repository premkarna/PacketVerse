import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getEthernetFrame } from '../../services/datalinkApi';

/**
 * EthernetFrameVisualizer — Interactive Ethernet II frame structure.
 * Shows each field (preamble, MACs, EtherType, payload, FCS) with descriptions.
 * Supports corruption simulation to show error detection.
 */
export default function EthernetFrameVisualizer() {
  const [frame, setFrame] = useState(null);
  const [selectedField, setSelectedField] = useState(null);
  const [corrupt, setCorrupt] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getEthernetFrame({ corrupt }).then((data) => {
      setFrame(data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [corrupt]);

  const fieldColors = {
    preamble: '#6366f1',
    sfd: '#22d3ee',
    destination_mac: '#8b5cf6',
    source_mac: '#f59e0b',
    ether_type: '#22c55e',
    payload: '#ec4899',
    fcs: '#14b8a6',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-200 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
          Ethernet Frame Structure
        </h3>
        <button
          onClick={() => setCorrupt(!corrupt)}
          className={`px-3 py-1 rounded-lg text-[10px] font-mono transition-all ${
            corrupt
              ? 'bg-red-500/10 text-red-400 border border-red-500/30'
              : 'bg-gray-800/30 text-gray-600 border border-gray-800/30'
          }`}
        >
          {corrupt ? '⚠️ Corrupted' : '✅ Valid'}
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
            className="w-8 h-8 border-2 border-indigo-500/40 border-t-indigo-400 rounded-full"
          />
        </div>
      ) : frame ? (
        <>
          {/* Frame visualization bar */}
          <div className="rounded-lg overflow-hidden border border-[#1a1a4e]/40 bg-[#060612] mb-4">
            <div className="flex overflow-x-auto">
              {frame.fields?.map((field) => (
                <button
                  key={field.position}
                  onClick={() => setSelectedField(field)}
                  className={`flex-shrink-0 min-w-[80px] p-3 text-center transition-all hover:opacity-80 ${
                    selectedField?.position === field.position
                      ? 'ring-2 ring-white/20'
                      : ''
                  }`}
                  style={{
                    background: `${fieldColors[field.position] || '#6366f1'}22`,
                    borderRight: '1px solid rgba(26, 26, 78, 0.6)',
                    flex: field.size_bytes,
                  }}
                >
                  <p className="text-[7px] font-mono text-gray-500 mb-1 truncate">
                    {field.name.split('(')[0].trim()}
                  </p>
                  <p className="text-[8px] font-mono" style={{ color: fieldColors[field.position] || '#6366f1' }}>
                    {field.size_bytes}B
                  </p>
                  <p className="text-[6px] font-mono text-gray-800 mt-0.5 truncate max-w-[90px]">
                    {field.value.length > 12 ? field.value.slice(0, 12) + '...' : field.value}
                  </p>
                </button>
              ))}
            </div>
            {/* Size indicators */}
            <div className="flex border-t border-[#1a1a4e]/40">
              {frame.fields?.map((field, i) => (
                <div
                  key={i}
                  className="py-1 text-center text-[6px] font-mono text-gray-800"
                  style={{ flex: field.size_bytes }}
                >
                  {field.size_bytes} B
                </div>
              ))}
            </div>
          </div>

          {/* Selected field detail */}
          {selectedField && (
            <motion.div
              key={selectedField.position}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 mb-4"
            >
              <div className="flex items-center gap-2 mb-2">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ background: fieldColors[selectedField.position] }}
                />
                <h4 className="text-[10px] font-semibold text-gray-300">
                  {selectedField.name}
                </h4>
                <span className="text-[8px] font-mono text-gray-700">
                  {selectedField.size_bytes} bytes
                </span>
              </div>
              <p className="text-[9px] font-mono text-gray-500 leading-relaxed">
                {selectedField.description}
              </p>
              {selectedField.value && (
                <div className="mt-2 p-2 rounded bg-[#0a0a1a] border border-[#1a1a4e]/40">
                  <p className="text-[8px] font-mono text-indigo-400 break-all">
                    {selectedField.value}
                  </p>
                </div>
              )}
            </motion.div>
          )}

          {/* Corruption alert */}
          {corrupt && frame.error_description && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 mb-4">
              <p className="text-[9px] font-mono text-red-400 flex items-center gap-1">
                <span>⚠️</span> {frame.error_description}
              </p>
            </div>
          )}

          {/* Total size */}
          <div className="flex items-center gap-3 text-[9px] font-mono text-gray-700">
            <span>Total: <span className="text-cyan-400">{frame.total_size_bytes} bytes</span></span>
            <span>·</span>
            <span>Min frame: 64 bytes</span>
            <span>·</span>
            <span>Max frame: 1518 bytes</span>
          </div>
        </>
      ) : (
        <div className="text-center py-8 text-gray-600 text-[10px] font-mono">
          Failed to load frame data.
        </div>
      )}
    </motion.div>
  );
}
