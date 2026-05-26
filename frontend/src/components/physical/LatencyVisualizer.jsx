import { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { simulateLatency } from '../../services/physicalLayerApi';

/**
 * LatencyVisualizer — Interactive latency simulation with delay breakdown.
 * Visualizes propagation, transmission, queuing, and processing delays.
 */
export default function LatencyVisualizer() {
  const [distance, setDistance] = useState(1000);
  const [media, setMedia] = useState('fiber_optic');
  const [result, setResult] = useState(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const mountedRef = useRef(true);

  const mediaOptions = [
    { id: 'fiber_optic', label: 'Fiber Optic', icon: '💡', speed: '200,000 km/s' },
    { id: 'copper', label: 'Copper', icon: '🔌', speed: '230,000 km/s' },
    { id: 'coaxial', label: 'Coaxial', icon: '📡', speed: '210,000 km/s' },
    { id: 'wireless', label: 'Wireless', icon: '📶', speed: '300,000 km/s' },
  ];

  const runSimulation = useCallback(async () => {
    setIsSimulating(true);
    try {
      const data = await simulateLatency({
        distance_km: distance,
        file_size_mb: 1,
        bandwidth_mbps: 100,
        media_type: media,
      });
      if (mountedRef.current) setResult(data);
    } catch {
      if (mountedRef.current) setResult(null);
    } finally {
      if (mountedRef.current) setIsSimulating(false);
    }
  }, [distance, media]);

  useEffect(() => {
    const timer = setTimeout(runSimulation, 200);
    return () => clearTimeout(timer);
  }, [runSimulation]);

  useEffect(() => {
    return () => { mountedRef.current = false; };
  }, []);

  const currentMedia = mediaOptions.find((m) => m.id === media);
  const totalMs = result?.total_latency_ms || 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60"
    >
      <h3 className="text-sm font-semibold text-gray-200 mb-4 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
        Latency Breakdown Visualizer
      </h3>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Controls */}
        <div className="space-y-4">
          {/* Media selector */}
          <div>
            <label className="text-[9px] font-mono text-gray-600 mb-1 block">Transmission Medium</label>
            <div className="grid grid-cols-2 gap-1">
              {mediaOptions.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setMedia(m.id)}
                  className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-[9px] font-mono transition-all ${
                    media === m.id
                      ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                      : 'bg-[#060612] text-gray-700 border border-[#1a1a4e]/40 hover:text-gray-500'
                  }`}
                >
                  <span>{m.icon}</span>
                  <span>{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Distance slider */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[9px] font-mono text-gray-600">Distance</label>
              <span className="text-[10px] font-mono text-cyan-400">{distance.toLocaleString()} km</span>
            </div>
            <input
              type="range" min={1} max={20000} step={1}
              value={distance} onChange={(e) => setDistance(Number(e.target.value))}
              className="w-full h-1.5 rounded-full appearance-none bg-[#1a1a4e]/60 cursor-pointer accent-indigo-500 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-indigo-500"
            />
            <div className="flex justify-between text-[7px] font-mono text-gray-800 mt-0.5">
              <span>1 km</span>
              <span>20,000 km</span>
            </div>
          </div>

          {/* Media info */}
          <div className="p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
            <p className="text-[9px] font-mono text-gray-500">
              Signal speed in <span className="text-indigo-400">{currentMedia?.label}</span>: {currentMedia?.speed}
            </p>
            <p className="text-[8px] font-mono text-gray-700 mt-1">
              {distance} km → ~{((distance / (media === 'wireless' ? 300 : media === 'copper' ? 230 : 200)) * 5).toFixed(1)} ms propagation
            </p>
          </div>
        </div>

        {/* Results */}
        <div className="space-y-3">
          {isSimulating ? (
            <div className="flex items-center justify-center h-full">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                className="w-8 h-8 border-2 border-indigo-500/40 border-t-indigo-400 rounded-full"
              />
            </div>
          ) : result ? (
            <>
              {/* Total latency */}
              <div className="text-center p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
                <p className="text-[9px] font-mono text-gray-600 mb-1">Total Latency</p>
                <p className="text-2xl font-mono font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">
                  {totalMs.toFixed(1)} ms
                </p>
              </div>

              {/* Breakdown bars */}
              <div className="space-y-1.5">
                {result.breakdown?.map((item) => (
                  <div key={item.name}>
                    <div className="flex items-center justify-between text-[8px] font-mono mb-0.5">
                      <span className="text-gray-500">{item.name}</span>
                      <span style={{ color: item.color }}>{item.value_ms} ms ({item.percentage}%)</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#060612] overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(item.percentage, 100)}%` }}
                        transition={{ duration: 0.6, ease: 'easeOut' }}
                        className="h-full rounded-full"
                        style={{ background: item.color, opacity: 0.7 }}
                      />
                    </div>
                    <p className="text-[7px] font-mono text-gray-800 mt-0.5">{item.description}</p>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-600 text-[10px] font-mono">
              Select parameters to simulate...
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
