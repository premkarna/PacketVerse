import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { parseMac, randomMac } from '../../services/datalinkApi';

/**
 * MACAddressViewer — Interactive MAC address explorer.
 * Explains MAC address format, OUI, unicast/multicast/broadcast types.
 */
export default function MACAddressViewer() {
  const [macInput, setMacInput] = useState('');
  const [macInfo, setMacInfo] = useState(null);
  const [loading, setLoading] = useState(false);

  const lookupMac = async (mac) => {
    if (!mac || mac.length < 8) return;
    setLoading(true);
    try {
      const data = await parseMac(mac);
      setMacInfo(data);
    } catch {
      setMacInfo(null);
    } finally {
      setLoading(false);
    }
  };

  const generateRandom = async (type) => {
    setLoading(true);
    try {
      const data = await randomMac({
        broadcast: type === 'broadcast',
        multicast: type === 'multicast',
      });
      setMacInfo(data);
      setMacInput(data.mac);
    } catch {
      setMacInfo(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60"
    >
      <h3 className="text-sm font-semibold text-gray-200 mb-4 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
        MAC Address Explorer
      </h3>

      {/* Input */}
      <div className="flex gap-2 mb-4">
        <input
          type="text"
          value={macInput}
          onChange={(e) => {
            setMacInput(e.target.value);
            if (e.target.value.length >= 8) lookupMac(e.target.value);
          }}
          placeholder="Enter MAC (e.g., 00:1A:11:23:45:67)"
          className="flex-1 px-3 py-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-[10px] font-mono text-gray-300 placeholder-gray-800 focus:outline-none focus:border-indigo-500/40"
        />
        <button
          onClick={() => lookupMac(macInput)}
          className="px-3 py-2 rounded-lg bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 text-[9px] font-mono"
        >
          Lookup
        </button>
      </div>

      {/* Quick generate buttons */}
      <div className="flex flex-wrap gap-1 mb-4">
        {[
          { label: 'Random Unicast', type: 'unicast' },
          { label: 'Random Multicast', type: 'multicast' },
          { label: 'Broadcast', type: 'broadcast' },
        ].map((btn) => (
          <button
            key={btn.type}
            onClick={() => generateRandom(btn.type)}
            className="px-3 py-1.5 rounded-lg text-[8px] font-mono bg-[#060612] border border-[#1a1a4e]/40 text-gray-600 hover:text-gray-400 hover:border-indigo-500/30 transition-all"
          >
            {btn.label}
          </button>
        ))}
      </div>

      {/* MAC info */}
      {loading ? (
        <div className="flex items-center justify-center py-8">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
            className="w-6 h-6 border-2 border-indigo-500/40 border-t-indigo-400 rounded-full"
          />
        </div>
      ) : macInfo ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-3"
        >
          {/* MAC display */}
          <div className="p-4 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl font-mono font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400 tracking-wider">
                {macInfo.mac}
              </span>
              <span className={`px-2 py-0.5 rounded text-[8px] font-mono ${
                macInfo.type === 'unicast' ? 'bg-green-500/10 text-green-400' :
                macInfo.type === 'multicast' ? 'bg-blue-500/10 text-blue-400' :
                'bg-red-500/10 text-red-400'
              }`}>
                {macInfo.type.toUpperCase()}
              </span>
            </div>

            {/* OUI + NIC breakdown */}
            <div className="flex items-center gap-0 mb-3">
              <span className="px-3 py-1 rounded-l bg-indigo-500/15 text-[10px] font-mono text-indigo-400 border border-indigo-500/30">
                {macInfo.mac?.slice(0, 8)} (OUI)
              </span>
              <span className="px-3 py-1 rounded-r bg-cyan-500/15 text-[10px] font-mono text-cyan-400 border border-cyan-500/30">
                {macInfo.mac?.slice(9)} (NIC)
              </span>
            </div>

            {/* Vendor */}
            <div className="p-2 rounded bg-[#0a0a1a] border border-[#1a1a4e]/40">
              <p className="text-[9px] font-mono text-gray-500">
                Vendor: <span className="text-amber-400">{macInfo.oui_vendor || 'Unknown'}</span>
              </p>
            </div>
          </div>

          {/* Details grid */}
          <div className="grid grid-cols-2 gap-2">
            <DetailBox label="Type" value={macInfo.type} color="text-cyan-400" />
            <DetailBox label="OUI" value={macInfo.oui} color="text-indigo-400" />
            <DetailBox label="Locally Administered" value={macInfo.is_local ? 'Yes' : 'No'} color={macInfo.is_local ? 'text-amber-400' : 'text-green-400'} />
            <DetailBox label="Broadcast" value={macInfo.is_broadcast ? 'Yes' : 'No'} color={macInfo.is_broadcast ? 'text-red-400' : 'text-gray-600'} />
          </div>

          {/* Description */}
          {macInfo.description && (
            <div className="p-3 rounded-lg bg-gradient-to-r from-indigo-500/5 to-cyan-500/5 border border-indigo-500/20">
              <p className="text-[9px] font-mono text-gray-500 leading-relaxed">{macInfo.description}</p>
            </div>
          )}
        </motion.div>
      ) : (
        <div className="p-4 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-center">
          <p className="text-[9px] font-mono text-gray-700">
            Enter a MAC address or generate one to see details
          </p>
        </div>
      )}

      {/* Educational note */}
      <div className="mt-3 p-2 rounded bg-[#060612] border border-[#1a1a4e]/40">
        <p className="text-[8px] font-mono text-gray-800">
          <span className="text-indigo-400">OUI</span> = Organizationally Unique Identifier (first 3 bytes)
          · <span className="text-cyan-400">NIC</span> = Network Interface Controller (last 3 bytes)
        </p>
      </div>
    </motion.div>
  );
}

function DetailBox({ label, value, color }) {
  return (
    <div className="p-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
      <p className="text-[7px] font-mono text-gray-700">{label}</p>
      <p className={`text-[9px] font-mono font-semibold ${color}`}>{value}</p>
    </div>
  );
}
