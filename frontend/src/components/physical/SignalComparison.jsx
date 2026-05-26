import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { compareSignals, generateSignal } from '../../services/physicalLayerApi';

/**
 * SignalComparison — Interactive analog vs digital signal comparison.
 * Shows side-by-side wave visualization with educational differences table.
 */
export default function SignalComparison() {
  const [data, setData] = useState(null);
  const canvasRef = useRef(null);
  const [time, setTime] = useState(0);
  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    compareSignals().then(setData).catch(() => {});
  }, []);

  // Animate using requestAnimationFrame for smooth rendering
  useEffect(() => {
    let animFrameId;
    let lastTime = 0;
    const animate = (timestamp) => {
      if (lastTime === 0) lastTime = timestamp;
      const dt = (timestamp - lastTime) / 1000;
      lastTime = timestamp;
      setTime((prev) => (prev + dt * 2) % (2 * Math.PI));
      animFrameId = requestAnimationFrame(animate);
    };
    animFrameId = requestAnimationFrame(animate);
    return () => {
      if (animFrameId) cancelAnimationFrame(animFrameId);
    };
  }, []);

  // Draw both signals
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !data) return;
    const ctx = canvas.getContext('2d');
    const { width, height } = canvas;
    ctx.clearRect(0, 0, width, height);

    const midY = height / 2;
    const analogH = height * 0.4;
    const digitalH = height * 0.4;
    const gap = height * 0.05;

    // Title areas
    ctx.fillStyle = 'rgba(99, 102, 241, 0.5)';
    ctx.font = '8px monospace';
    ctx.fillText('Analog', 8, 14);
    ctx.fillStyle = 'rgba(34, 211, 238, 0.5)';
    ctx.fillText('Digital', 8, height / 2 + 18);

    // Draw analog
    const analogY = (y) => midY - analogH / 2 + (y / 1.2) * (analogH / 2);
    ctx.strokeStyle = '#6366f1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < width; i++) {
      const t = (i / width) * 4;
      const y = Math.sin(2 * Math.PI * 2 * t + time);
      const px = i;
      const py = analogY(y);
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Draw digital (with phase offset to show square wave)
    const digitalY = (y) => midY + gap + digitalH / 2 + (y / 1.2) * (digitalH / 2);
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    let prevDigital = 0;
    for (let i = 0; i < width; i++) {
      const t = (i / width) * 4;
      const raw = Math.sin(2 * Math.PI * 2 * t + time);
      const y = raw >= 0 ? 1.0 : -1.0;
      const px = i;
      const py = digitalY(y);
      if (i === 0 || y !== prevDigital) {
        if (i > 0) ctx.lineTo(px, prevDigital === 1.0 ? digitalY(1.0) : digitalY(-1.0));
        ctx.moveTo(px, py);
      } else {
        ctx.lineTo(px, py);
      }
      prevDigital = y;
    }
    ctx.stroke();

    // Grid lines
    ctx.strokeStyle = 'rgba(99, 102, 241, 0.04)';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 50) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
  }, [data, time]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60"
    >
      <h3 className="text-sm font-semibold text-gray-200 mb-4 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
        Analog vs Digital Signals
      </h3>

      {/* Canvas */}
      <div className="rounded-lg overflow-hidden border border-[#1a1a4e]/40 bg-[#060612] mb-4">
        <canvas ref={canvasRef} width={600} height={180} className="w-full h-40" />
      </div>

      {/* Key takeaway */}
      <div className="p-3 rounded-lg bg-gradient-to-r from-indigo-500/5 to-cyan-500/5 border border-indigo-500/20 mb-4">
        <p className="text-[9px] font-mono text-gray-500 leading-relaxed">
          {data?.key_takeaway || 'Digital signals are more noise-resistant and dominate modern networking.'}
        </p>
      </div>

      {/* Differences table */}
      <div className="overflow-x-auto">
        <table className="w-full text-[9px] font-mono">
          <thead>
            <tr className="border-b border-[#1a1a4e]/60">
              <th className="px-2 py-1.5 text-left text-gray-400 font-medium">Aspect</th>
              <th className="px-2 py-1.5 text-left text-indigo-400">Analog</th>
              <th className="px-2 py-1.5 text-left text-cyan-400">Digital</th>
            </tr>
          </thead>
          <tbody>
            {(data?.differences || []).map((diff, i) => (
              <tr key={i} className="border-b border-[#1a1a4e]/30 hover:bg-indigo-500/5">
                <td className="px-2 py-1.5 text-gray-500">{diff.aspect}</td>
                <td className="px-2 py-1.5 text-gray-400">{diff.analog}</td>
                <td className="px-2 py-1.5 text-gray-400">{diff.digital}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Advanced toggle */}
      <button
        onClick={() => setShowAdvanced(!showAdvanced)}
        className="mt-3 text-[9px] font-mono text-indigo-500 hover:text-indigo-400 transition-colors flex items-center gap-1"
      >
        {showAdvanced ? '▲' : '▼'} {showAdvanced ? 'Hide' : 'Show'} Advanced Details
      </button>

      {showAdvanced && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="mt-3 p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40"
        >
          <p className="text-[9px] font-mono text-gray-500 leading-relaxed">
            <strong className="text-gray-400">Key Insight:</strong> While analog signals can represent
            infinitely many values, they are vulnerable to noise. Digital signals sacrifice continuous
            values for noise immunity — as long as the signal stays above a threshold, the receiver
            can correctly interpret it. This is why Ethernet, Wi-Fi, and USB all use digital signaling.
            <br /><br />
            <strong className="text-gray-400">Real-World:</strong> Your internet connection likely
            uses analog signals on the last mile (cable/DSL) but everything inside your home network
            and data centers is digital.
          </p>
        </motion.div>
      )}
    </motion.div>
  );
}
