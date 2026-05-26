import { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { simulateBandwidth } from '../../services/physicalLayerApi';

/**
 * BandwidthSimulator — Interactive bandwidth/throughput simulation.
 * Visualizes how latency, packet loss, and jitter affect effective throughput.
 */
export default function BandwidthSimulator() {
  const [bandwidth, setBandwidth] = useState(100);
  const [latency, setLatency] = useState(10);
  const [packetLoss, setPacketLoss] = useState(0);
  const [jitter, setJitter] = useState(0);
  const [fileSize, setFileSize] = useState(100);
  const [result, setResult] = useState(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const mountedRef = useRef(true);

  const runSimulation = useCallback(async () => {
    setIsSimulating(true);
    try {
      const data = await simulateBandwidth({
        throughput_mbps: bandwidth,
        file_size_mb: fileSize,
        latency_ms: latency,
        jitter_ms: jitter,
        packet_loss_percent: packetLoss,
      });
      if (mountedRef.current) setResult(data);
    } catch {
      if (!mountedRef.current) return;
      // Fallback: local calculation
      const bps = bandwidth * 1_000_000;
      const fileBits = fileSize * 8_000_000;
      const theoretical = fileBits / bps;
      const lossFactor = 1 + (packetLoss / 100);
      const effectiveBps = bps * (1 / lossFactor);
      const latencyOverhead = (latency / 1000) * 2;
      const jitterOverhead = (jitter / 1000) * 1.5;
      const actual = (fileBits / Math.max(effectiveBps, 1)) + latencyOverhead + jitterOverhead;
      const efficiency = theoretical / actual * 100;
      const effectiveThroughput = fileSize / actual;

      setResult({
        bandwidth_mbps: bandwidth,
        file_size_mb: fileSize,
        theoretical_transfer_time_s: Math.round(theoretical * 100) / 100,
        actual_transfer_time_s: Math.round(actual * 100) / 100,
        effective_throughput_mbps: Math.round(effectiveThroughput * 100) / 100,
        efficiency_percent: Math.round(efficiency * 10) / 10,
        latency_ms: latency,
        jitter_ms: jitter,
        packet_loss_percent: packetLoss,
        explanation: `At ${bandwidth} Mbps, a ${fileSize} MB file transfers in ${theoretical.toFixed(1)}s ideally. With impairments, actual time is ${actual.toFixed(1)}s.`,
        comparison_data: {
          bandwidth_mbps: bandwidth,
          effective_mbps: Math.round(effectiveThroughput * 100) / 100,
          theoretical_time_s: Math.round(theoretical * 100) / 100,
          actual_time_s: Math.round(actual * 100) / 100,
        },
      });
    } finally {
      if (mountedRef.current) setIsSimulating(false);
    }
  }, [bandwidth, fileSize, latency, jitter, packetLoss]);

  useEffect(() => {
    const timer = setTimeout(runSimulation, 300);
    return () => clearTimeout(timer);
  }, [runSimulation]);

  useEffect(() => {
    return () => { mountedRef.current = false; };
  }, []);

  const sliderClass = "w-full h-1.5 rounded-full appearance-none bg-[#1a1a4e]/60 cursor-pointer accent-indigo-500 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-indigo-500 [&::-webkit-slider-thumb]:cursor-pointer";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60"
    >
      <h3 className="text-sm font-semibold text-gray-200 mb-4 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
        Bandwidth & Throughput Simulator
      </h3>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Controls */}
        <div className="space-y-4">
          {/* Bandwidth */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[9px] font-mono text-gray-600">Bandwidth</label>
              <span className="text-[10px] font-mono text-cyan-400">{bandwidth} Mbps</span>
            </div>
            <input
              type="range" min={1} max={10000} step={1}
              value={bandwidth} onChange={(e) => setBandwidth(Number(e.target.value))}
              className={sliderClass}
            />
            <div className="flex justify-between text-[7px] font-mono text-gray-800 mt-0.5">
              <span>1 Mbps</span>
              <span>10 Gbps</span>
            </div>
          </div>

          {/* Latency */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[9px] font-mono text-gray-600">Latency</label>
              <span className="text-[10px] font-mono text-amber-400">{latency} ms</span>
            </div>
            <input
              type="range" min={0} max={500} step={1}
              value={latency} onChange={(e) => setLatency(Number(e.target.value))}
              className={sliderClass}
            />
            <div className="flex justify-between text-[7px] font-mono text-gray-800 mt-0.5">
              <span>0 ms</span>
              <span>500 ms</span>
            </div>
          </div>

          {/* Packet Loss */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[9px] font-mono text-gray-600">Packet Loss</label>
              <span className="text-[10px] font-mono text-red-400">{packetLoss}%</span>
            </div>
            <input
              type="range" min={0} max={50} step={0.5}
              value={packetLoss} onChange={(e) => setPacketLoss(Number(e.target.value))}
              className={sliderClass}
            />
            <div className="flex justify-between text-[7px] font-mono text-gray-800 mt-0.5">
              <span>0%</span>
              <span>50%</span>
            </div>
          </div>

          {/* Jitter */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[9px] font-mono text-gray-600">Jitter</label>
              <span className="text-[10px] font-mono text-purple-400">{jitter} ms</span>
            </div>
            <input
              type="range" min={0} max={100} step={1}
              value={jitter} onChange={(e) => setJitter(Number(e.target.value))}
              className={sliderClass}
            />
            <div className="flex justify-between text-[7px] font-mono text-gray-800 mt-0.5">
              <span>0 ms</span>
              <span>100 ms</span>
            </div>
          </div>

          {/* File Size */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[9px] font-mono text-gray-600">File Size</label>
              <span className="text-[10px] font-mono text-gray-400">{fileSize} MB</span>
            </div>
            <input
              type="range" min={1} max={10000} step={1}
              value={fileSize} onChange={(e) => setFileSize(Number(e.target.value))}
              className={sliderClass}
            />
            <div className="flex justify-between text-[7px] font-mono text-gray-800 mt-0.5">
              <span>1 MB</span>
              <span>10 GB</span>
            </div>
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
              {/* Speed comparison bars */}
              <div className="p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
                <p className="text-[9px] font-mono text-gray-600 mb-2">Throughput Comparison</p>
                <div className="space-y-2">
                  <BarRow label="Bandwidth" value={result.bandwidth_mbps} max={Math.max(result.bandwidth_mbps, result.effective_throughput_mbps)} color="bg-indigo-500" />
                  <BarRow label="Effective" value={result.effective_throughput_mbps} max={Math.max(result.bandwidth_mbps, result.effective_throughput_mbps)} color="bg-cyan-400" />
                </div>
              </div>

              {/* Stats grid */}
              <div className="grid grid-cols-2 gap-2">
                <StatBox label="Theoretical Time" value={`${result.theoretical_transfer_time_s}s`} color="text-green-400" />
                <StatBox label="Actual Time" value={`${result.actual_transfer_time_s}s`} color={`${result.actual_transfer_time_s > result.theoretical_transfer_time_s * 1.5 ? 'text-red-400' : 'text-amber-400'}`} />
                <StatBox label="Efficiency" value={`${result.efficiency_percent}%`} color={result.efficiency_percent > 80 ? 'text-green-400' : result.efficiency_percent > 50 ? 'text-amber-400' : 'text-red-400'} />
                <StatBox label="Effective Speed" value={`${result.effective_throughput_mbps} Mbps`} color="text-cyan-400" />
              </div>

              {/* Explanation */}
              <div className="p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
                <p className="text-[9px] font-mono text-gray-500 leading-relaxed">{result.explanation}</p>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-600 text-[10px] font-mono">
              Adjust the sliders to simulate...
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function BarRow({ label, value, max, color }) {
  const pct = max > 0 ? (value / max) * 100 : 0;
  return (
    <div>
      <div className="flex items-center justify-between text-[8px] font-mono text-gray-600 mb-0.5">
        <span>{label}</span>
        <span>{value.toFixed(1)} Mbps</span>
      </div>
      <div className="h-3 rounded-full bg-[#0a0a1a] overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(pct, 100)}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className={`h-full rounded-full ${color} opacity-80`}
        />
      </div>
    </div>
  );
}

function StatBox({ label, value, color }) {
  return (
    <div className="p-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
      <p className="text-[8px] font-mono text-gray-700">{label}</p>
      <p className={`text-[11px] font-mono font-semibold ${color}`}>{value}</p>
    </div>
  );
}
