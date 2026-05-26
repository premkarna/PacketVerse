import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getCRC, getRetransmissionFlow } from '../../services/datalinkApi';

/**
 * CRCVisualizer — Interactive CRC-32 error detection visualization.
 * Shows data, CRC calculation, transmission, verification, and retransmission.
 */
export default function CRCVisualizer() {
  const [crcResult, setCrcResult] = useState(null);
  const [retransmission, setRetransmission] = useState(null);
  const [corrupt, setCorrupt] = useState(false);
  const [customData, setCustomData] = useState('Hello from PacketVerse!');
  const [loading, setLoading] = useState(false);

  const runCRC = async () => {
    setLoading(true);
    try {
      const [crc, retx] = await Promise.all([
        getCRC({ data: customData, corrupt }),
        getRetransmissionFlow({ error: corrupt }),
      ]);
      setCrcResult(crc);
      setRetransmission(retx);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runCRC();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60"
    >
      <h3 className="text-sm font-semibold text-gray-200 mb-4 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
        CRC-32 Error Detection & Retransmission
      </h3>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left: CRC check */}
        <div className="space-y-3">
          {/* Custom data input */}
          <div>
            <label className="text-[9px] font-mono text-gray-600 mb-1 block">Test Data</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={customData}
                onChange={(e) => setCustomData(e.target.value)}
                className="flex-1 px-3 py-1.5 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-[9px] font-mono text-gray-300"
              />
              <button
                onClick={() => setCorrupt(!corrupt)}
                className={`px-3 py-1.5 rounded-lg text-[9px] font-mono transition-all ${
                  corrupt
                    ? 'bg-red-500/10 text-red-400 border border-red-500/30'
                    : 'bg-gray-800/30 text-gray-600 border border-gray-800/30'
                }`}
              >
                {corrupt ? '⚠️ Corrupt' : '✅ Clean'}
              </button>
            </div>
          </div>

          <button
            onClick={runCRC}
            disabled={loading}
            className="w-full px-3 py-1.5 rounded-lg bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 text-[9px] font-mono hover:bg-indigo-600/30 transition-all disabled:opacity-50"
          >
            {loading ? '⏳ Computing...' : '🔍 Run CRC Check'}
          </button>

          {loading ? (
            <div className="flex items-center justify-center py-8">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                className="w-6 h-6 border-2 border-indigo-500/40 border-t-indigo-400 rounded-full"
              />
            </div>
          ) : crcResult ? (
            <div className="space-y-3">
              {/* Original vs Received */}
              <div className="p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
                <p className="text-[8px] font-mono text-gray-700 mb-1">Original Data</p>
                <p className="text-[9px] font-mono text-green-400 break-all">{crcResult.original_data}</p>
              </div>
              <div className="p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
                <p className="text-[8px] font-mono text-gray-700 mb-1">
                  Received Data {crcResult.error_detected && '(CORRUPTED)'}
                </p>
                <p className={`text-[9px] font-mono break-all ${
                  crcResult.error_detected ? 'text-red-400' : 'text-cyan-400'
                }`}>{crcResult.received_data}</p>
              </div>

              {/* CRC values */}
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
                  <p className="text-[7px] font-mono text-gray-700">Original CRC</p>
                  <p className="text-[9px] font-mono text-green-400">{crcResult.crc_value}</p>
                </div>
                <div className="p-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
                  <p className="text-[7px] font-mono text-gray-700">Received CRC</p>
                  <p className={`text-[9px] font-mono ${crcResult.match ? 'text-green-400' : 'text-red-400'}`}>{crcResult.received_crc}</p>
                </div>
              </div>

              {/* Result */}
              <div className={`p-3 rounded-lg ${
                crcResult.error_detected
                  ? 'bg-red-500/10 border border-red-500/30'
                  : 'bg-green-500/10 border border-green-500/30'
              }`}>
                <div className="flex items-center gap-2">
                  <span className="text-lg">{crcResult.error_detected ? '❌' : '✅'}</span>
                  <div>
                    <p className={`text-[9px] font-mono font-semibold ${crcResult.error_detected ? 'text-red-400' : 'text-green-400'}`}>
                      {crcResult.error_detected ? 'Error Detected!' : 'No Errors'}
                    </p>
                    <p className="text-[8px] font-mono text-gray-600">
                      {crcResult.error_detected
                        ? crcResult.error_type
                        : 'CRC-32 checksum verified successfully.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {/* Right: Retransmission flow */}
        <div className="space-y-2">
          <p className="text-[9px] font-mono text-gray-600 mb-2">
            {corrupt ? 'Error Detected — Retransmission Flow' : 'Normal Transmission (no errors)'}
          </p>
          {retransmission?.steps?.map((step, i) => (
            <motion.div
              key={step.step}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`p-2.5 rounded-lg border-l-4 ${
                step.name.includes('Error') || step.name.includes('Discard') || step.name.includes('Timeout')
                  ? 'bg-red-500/5 border-red-500'
                  : step.name.includes('Retransmit')
                    ? 'bg-amber-500/5 border-amber-500'
                    : step.name.includes('Success') || step.name.includes('ACK') || step.name.includes('Verified')
                      ? 'bg-green-500/5 border-green-500'
                      : 'bg-[#060612] border-[#1a1a4e]/60'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="text-sm">{step.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-[9px] font-semibold text-gray-300">{step.name}</p>
                  <p className="text-[7px] font-mono text-gray-600 mt-0.5 truncate">{step.description}</p>
                </div>
                <span className="text-[6px] font-mono text-gray-800">{step.duration_ms}ms</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
