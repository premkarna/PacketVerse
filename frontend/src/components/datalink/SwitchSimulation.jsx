import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getSwitchInfo, simulateLAN } from '../../services/datalinkApi';

/**
 * SwitchSimulation — Interactive Layer 2 switch with MAC table learning.
 * Visualizes ports, MAC address table, frame forwarding decisions.
 */
export default function SwitchSimulation() {
  const [switchData, setSwitchData] = useState(null);
  const [activeTab, setActiveTab] = useState('diagram');
  const [lanResult, setLanResult] = useState(null);
  const [running, setRunning] = useState(false);
  const [numDevices, setNumDevices] = useState(4);

  useEffect(() => {
    getSwitchInfo({ ports: 8 }).then(setSwitchData).catch(() => {});
  }, []);

  const runSimulation = async () => {
    setRunning(true);
    try {
      const result = await simulateLAN({
        num_devices: numDevices,
        error_rate: 0.1,
        traffic_pattern: 'random',
        enable_collisions: true,
      });
      setLanResult(result);
    } catch {
      // fallback
    } finally {
      setRunning(false);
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
        Layer 2 Switch Simulation
      </h3>

      {/* Tabs */}
      <div className="flex gap-1 p-0.5 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 mb-4">
        {[
          { id: 'diagram', label: 'Switch Diagram', icon: '🔲' },
          { id: 'mac-table', label: 'MAC Table', icon: '📋' },
          { id: 'traffic', label: 'Traffic Simulation', icon: '📊' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 px-3 py-1.5 rounded-lg text-[9px] font-mono transition-all ${
              activeTab === tab.id
                ? 'bg-indigo-600/20 text-indigo-300'
                : 'text-gray-700 hover:text-gray-500'
            }`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'diagram' && switchData && (
        <div className="space-y-4">
          <div className="rounded-lg border border-[#1a1a4e]/40 bg-[#060612] p-6">
            <div className="flex items-center justify-center">
              <svg viewBox="0 0 400 240" className="w-full max-w-md">
                {/* Switch body */}
                <rect x="80" y="60" width="240" height="120" rx="8" fill="rgba(99, 102, 241, 0.08)" stroke="#6366f1" strokeWidth="1.5" />
                <text x="160" y="105" className="text-[9px] font-mono" fill="#6366f1" opacity="0.6">SWITCH</text>
                <text x="145" y="120" className="text-[7px] font-mono" fill="#6366f1" opacity="0.4">{switchData.name}</text>

                {/* Ports - left side */}
                {switchData.ports?.slice(0, 4).map((port, i) => {
                  const y = 80 + i * 18;
                  return (
                    <g key={port.port_id}>
                      <rect x="50" y={y} width="28" height="12" rx="3"
                        fill={port.status === 'up' ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.1)'}
                        stroke={port.status === 'up' ? '#22c55e' : '#ef4444'} strokeWidth="0.8" />
                      <text x="54" y={y + 8} className="text-[6px] font-mono" fill={port.status === 'up' ? '#22c55e' : '#ef4444'} opacity="0.7">
                        {port.name}
                      </text>
                    </g>
                  );
                })}

                {/* Ports - right side */}
                {switchData.ports?.slice(4, 8).map((port, i) => {
                  const y = 80 + i * 18;
                  return (
                    <g key={port.port_id}>
                      <rect x="322" y={y} width="28" height="12" rx="3"
                        fill={port.status === 'up' ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.1)'}
                        stroke={port.status === 'up' ? '#22c55e' : '#ef4444'} strokeWidth="0.8" />
                      <text x={port.is_uplink ? 324 : 326} y={y + 8} className="text-[6px] font-mono" fill={port.status === 'up' ? '#22c55e' : '#ef4444'} opacity="0.7">
                        {port.is_uplink ? 'UPLINK' : port.name}
                      </text>
                    </g>
                  );
                })}

                {/* Devices */}
                {[
                  { label: 'PC-A', port: 1, x: 20, y: 82 },
                  { label: 'PC-B', port: 2, x: 20, y: 100 },
                  { label: 'Printer', port: 3, x: 20, y: 118 },
                  { label: 'Server', port: 5, x: 380, y: 82 },
                  { label: 'Router', port: 8, x: 380, y: 100 },
                ].map((dev) => (
                  <g key={dev.label}>
                    <rect x={dev.x} y={dev.y} width={28} height="10" rx="2"
                      fill="rgba(34, 211, 238, 0.1)" stroke="#22d3ee" strokeWidth="0.5" />
                    <text x={dev.x + 2} y={dev.y + 7} className="text-[5px] font-mono" fill="#22d3ee" opacity="0.7">
                      {dev.label}
                    </text>
                  </g>
                ))}

                {/* Status indicator */}
                <circle cx="340" cy="165" r="4" fill={switchData.learning_enabled ? '#22c55e' : '#ef4444'} opacity="0.8" />
                <text x="280" y="168" className="text-[6px] font-mono" fill="#22c55e" opacity="0.5">
                  Learning: {switchData.learning_enabled ? 'ON' : 'OFF'}
                </text>
              </svg>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <StatCard label="Ports" value={`${switchData.total_ports}`} color="text-indigo-400" />
            <StatCard label="MAC Entries" value={`${switchData.mac_table?.length || 0}`} color="text-cyan-400" />
            <StatCard label="Learning" value={switchData.learning_enabled ? 'Enabled' : 'Disabled'} color="text-green-400" />
            <StatCard label="Forwarding" value={switchData.forward_filter_enabled ? 'Enabled' : 'Disabled'} color="text-amber-400" />
          </div>
        </div>
      )}

      {activeTab === 'mac-table' && (
        <div className="space-y-3">
          <p className="text-[9px] font-mono text-gray-600">
            The switch learns which MAC addresses are connected to which ports by examining
            the source MAC address of every incoming frame.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-[9px] font-mono">
              <thead>
                <tr className="border-b border-[#1a1a4e]/60">
                  <th className="px-3 py-2 text-left text-gray-400">MAC Address</th>
                  <th className="px-3 py-2 text-left text-gray-400">Port</th>
                  <th className="px-3 py-2 text-left text-gray-400">Device</th>
                  <th className="px-3 py-2 text-left text-gray-400">Learned</th>
                </tr>
              </thead>
              <tbody>
                {switchData?.mac_table?.map((entry) => (
                  <tr key={entry.mac_address} className="border-b border-[#1a1a4e]/30 hover:bg-indigo-500/5">
                    <td className="px-3 py-2 text-cyan-400 font-mono text-[8px]">{entry.mac_address}</td>
                    <td className="px-3 py-2">
                      <span className="px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 text-[8px]">
                        Gi0/{entry.port}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-gray-400">{entry.device_name}</td>
                    <td className="px-3 py-2 text-gray-700">{entry.learned_seconds_ago}s ago</td>
                  </tr>
                )) || (
                  <tr><td colSpan={4} className="px-3 py-4 text-center text-gray-700">No entries</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'traffic' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <label className="text-[9px] font-mono text-gray-600 block mb-1">Devices</label>
              <input
                type="range" min={2} max={8} step={1}
                value={numDevices} onChange={(e) => setNumDevices(Number(e.target.value))}
                className="w-full accent-indigo-500"
              />
              <div className="flex justify-between text-[7px] font-mono text-gray-800 mt-0.5">
                <span>2</span><span>{numDevices}</span><span>8</span>
              </div>
            </div>
            <button
              onClick={runSimulation}
              disabled={running}
              className="px-4 py-2 rounded-lg bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 text-[10px] font-mono hover:bg-indigo-600/30 transition-all disabled:opacity-50"
            >
              {running ? 'Running...' : '▶ Simulate'}
            </button>
          </div>

          {lanResult && (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <StatCard label="Frames Sent" value={lanResult.total_frames_sent} color="text-cyan-400" />
                <StatCard label="Collisions" value={lanResult.total_collisions} color="text-red-400" />
                <StatCard label="Efficiency" value={`${lanResult.efficiency_percent}%`} color={lanResult.efficiency_percent > 80 ? 'text-green-400' : 'text-amber-400'} />
              </div>

              <div className="overflow-x-auto max-h-[200px] overflow-y-auto">
                <table className="w-full text-[8px] font-mono">
                  <thead>
                    <tr className="border-b border-[#1a1a4e]/60 sticky top-0 bg-[#0a0a1a]">
                      <th className="px-2 py-1 text-left text-gray-500">Frame</th>
                      <th className="px-2 py-1 text-left text-gray-500">From</th>
                      <th className="px-2 py-1 text-left text-gray-500">To</th>
                      <th className="px-2 py-1 text-left text-gray-500">Action</th>
                      <th className="px-2 py-1 text-left text-gray-500">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lanResult.transmissions?.map((tx) => (
                      <tr key={tx.frame_id} className="border-b border-[#1a1a4e]/20 hover:bg-indigo-500/5">
                        <td className="px-2 py-1 text-gray-600">{tx.frame_id}</td>
                        <td className="px-2 py-1 text-cyan-400">{tx.source_device}</td>
                        <td className="px-2 py-1 text-purple-400">{tx.dest_device}</td>
                        <td className="px-2 py-1">
                          <span className={`px-1 py-0.5 rounded text-[7px] ${
                            tx.forwarding_action === 'forward' ? 'bg-green-500/10 text-green-400' :
                            tx.forwarding_action === 'flood' ? 'bg-amber-500/10 text-amber-400' :
                            'bg-blue-500/10 text-blue-400'
                          }`}>{tx.forwarding_action}</span>
                        </td>
                        <td className="px-2 py-1">
                          {tx.was_collision ? '💥' : tx.was_corrupted ? '⚠️' : '✅'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}

function StatCard({ label, value, color }) {
  return (
    <div className="p-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-center">
      <p className="text-[8px] font-mono text-gray-700">{label}</p>
      <p className={`text-[12px] font-mono font-semibold ${color}`}>{value}</p>
    </div>
  );
}
