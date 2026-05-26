import { useRef, useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { generateSignal } from '../../services/physicalLayerApi';

/**
 * SignalVisualizer — Interactive analog/digital signal wave visualization.
 * Renders signal waves using Canvas API for smooth performance.
 * Supports real-time parameter adjustment via sliders.
 */
export default function SignalVisualizer() {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const [signalType, setSignalType] = useState('analog');
  const [frequency, setFrequency] = useState(2);
  const [amplitude, setAmplitude] = useState(1);
  const [addNoise, setAddNoise] = useState(false);
  const [noiseLevel, setNoiseLevel] = useState(0.1);
  const [phase, setPhase] = useState(0);
  const [timeOffset, setTimeOffset] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [points, setPoints] = useState([]);

  // Generate signal data
  const fetchSignal = useCallback(async (tOffset = 0) => {
    try {
      const data = await generateSignal({
        signal_type: signalType,
        frequency,
        amplitude,
        phase: phase + tOffset,
        add_noise: addNoise,
        noise_level: addNoise ? noiseLevel : 0,
        duration_cycles: 4,
      });
      setPoints(data.points || []);
    } catch {
      // Generate locally as fallback
      const localPoints = [];
      const duration = 4 / frequency;
      const numPoints = 200;
      const step = duration / numPoints;
      for (let i = 0; i < numPoints; i++) {
        const t = i * step;
        let y = amplitude * Math.sin(2 * Math.PI * frequency * t + phase + tOffset);
        if (addNoise && noiseLevel > 0) {
          y += (Math.random() - 0.5) * 2 * noiseLevel * amplitude;
        }
        if (signalType === 'digital') {
          y = y >= 0 ? amplitude : -amplitude;
        }
        localPoints.push({ x: t, y: Math.round(y * 1000) / 1000 });
      }
      setPoints(localPoints);
    }
  }, [signalType, frequency, amplitude, addNoise, noiseLevel, phase]);

  useEffect(() => {
    fetchSignal(timeOffset);
  }, [fetchSignal, timeOffset]);

  // Animate time offset
  useEffect(() => {
    if (!isPlaying) {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      return;
    }
    let lastTime = Date.now();
    const animate = () => {
      const now = Date.now();
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      setTimeOffset((prev) => prev + dt * frequency * 0.5);
      animRef.current = requestAnimationFrame(animate);
    };
    animRef.current = requestAnimationFrame(animate);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [isPlaying, frequency]);

  // Draw on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || points.length === 0) return;
    const ctx = canvas.getContext('2d');
    const { width, height } = canvas;
    ctx.clearRect(0, 0, width, height);

    // Grid
    ctx.strokeStyle = 'rgba(99, 102, 241, 0.06)';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Center line
    ctx.strokeStyle = 'rgba(99, 102, 241, 0.15)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();

    if (points.length < 2) return;

    // Calculate bounds
    const xs = points.map((p) => p.x);
    const ys = points.map((p) => p.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const maxAbsY = Math.max(...ys.map(Math.abs), 0.5);

    const padX = 20;
    const padY = 20;
    const plotW = width - padX * 2;
    const plotH = height - padY * 2;
    const midY = height / 2;

    const mapX = (x) => padX + ((x - minX) / (maxX - minX || 1)) * plotW;
    const mapY = (y) => midY - (y / maxAbsY) * (plotH / 2);

    // Draw signal wave
    const gradient = ctx.createLinearGradient(0, 0, width, 0);
    if (signalType === 'digital') {
      gradient.addColorStop(0, '#22d3ee');
      gradient.addColorStop(1, '#06b6d4');
    } else {
      gradient.addColorStop(0, '#6366f1');
      gradient.addColorStop(0.5, '#22d3ee');
      gradient.addColorStop(1, '#8b5cf6');
    }

    ctx.strokeStyle = gradient;
    ctx.lineWidth = signalType === 'digital' ? 3 : 2.5;
    ctx.beginPath();

    if (signalType === 'digital') {
      // Step-based drawing for digital signals
      for (let i = 0; i < points.length - 1; i++) {
        const x1 = mapX(points[i].x);
        const y1 = mapY(points[i].y);
        const x2 = mapX(points[i + 1].x);
        ctx.lineTo(x1, y1);
        ctx.lineTo(x2, y1);
      }
    } else {
      points.forEach((p, i) => {
        const x = mapX(p.x);
        const y = mapY(p.y);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
    }
    ctx.stroke();

    // Glow effect
    ctx.strokeStyle = signalType === 'digital'
      ? 'rgba(34, 211, 238, 0.15)'
      : 'rgba(99, 102, 241, 0.15)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    points.forEach((p, i) => {
      const x = mapX(p.x);
      const y = mapY(p.y);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Labels
    ctx.fillStyle = 'rgba(148, 163, 184, 0.5)';
    ctx.font = '9px monospace';
    ctx.fillText(`Amplitude`, 6, 14);
    ctx.fillText(`0`, 4, height / 2 + 3);
    ctx.fillText(`Time`, width - 30, height - 4);

  }, [points, signalType]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-200 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
          Signal Wave Visualizer
        </h3>
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className={`px-3 py-1 rounded-lg text-[10px] font-mono transition-all ${
            isPlaying
              ? 'bg-green-500/10 text-green-400 border border-green-500/30'
              : 'bg-gray-800/30 text-gray-600 border border-gray-800/30'
          }`}
        >
          {isPlaying ? '⏸ Pause' : '▶ Play'}
        </button>
      </div>

      {/* Canvas */}
      <div className="relative rounded-lg overflow-hidden border border-[#1a1a4e]/40 bg-[#060612] mb-4">
        <canvas
          ref={canvasRef}
          width={600}
          height={200}
          className="w-full h-48"
        />
      </div>

      {/* Controls */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {/* Signal Type */}
        <div>
          <label className="text-[9px] font-mono text-gray-600 mb-1 block">Signal Type</label>
          <div className="flex gap-1 p-0.5 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
            {['analog', 'digital'].map((type) => (
              <button
                key={type}
                onClick={() => setSignalType(type)}
                className={`flex-1 px-2 py-1 rounded text-[9px] font-mono transition-all ${
                  signalType === type
                    ? 'bg-indigo-600/20 text-indigo-300'
                    : 'text-gray-700 hover:text-gray-500'
                }`}
              >
                {type === 'analog' ? '〰️ Analog' : '▬ Digital'}
              </button>
            ))}
          </div>
        </div>

        {/* Frequency */}
        <div>
          <label className="text-[9px] font-mono text-gray-600 mb-1 block">
            Frequency: {frequency.toFixed(1)} Hz
          </label>
          <input
            type="range"
            min={0.5}
            max={10}
            step={0.1}
            value={frequency}
            onChange={(e) => setFrequency(parseFloat(e.target.value))}
            className="w-full accent-indigo-500"
          />
        </div>

        {/* Amplitude */}
        <div>
          <label className="text-[9px] font-mono text-gray-600 mb-1 block">
            Amplitude: {amplitude.toFixed(1)}V
          </label>
          <input
            type="range"
            min={0.2}
            max={3}
            step={0.1}
            value={amplitude}
            onChange={(e) => setAmplitude(parseFloat(e.target.value))}
            className="w-full accent-indigo-500"
          />
        </div>

        {/* Noise toggle */}
        <div>
          <label className="text-[9px] font-mono text-gray-600 mb-1 block">Noise</label>
          <button
            onClick={() => setAddNoise(!addNoise)}
            className={`px-3 py-1.5 rounded-lg text-[9px] font-mono transition-all ${
              addNoise
                ? 'bg-red-500/10 text-red-400 border border-red-500/30'
                : 'bg-[#060612] text-gray-700 border border-[#1a1a4e]/40'
            }`}
          >
            {addNoise ? '🔊 On' : '🔇 Off'}
          </button>
        </div>

        {/* Noise level */}
        {addNoise && (
          <div>
            <label className="text-[9px] font-mono text-gray-600 mb-1 block">
              Noise: {(noiseLevel * 100).toFixed(0)}%
            </label>
            <input
              type="range"
              min={0.05}
              max={0.8}
              step={0.05}
              value={noiseLevel}
              onChange={(e) => setNoiseLevel(parseFloat(e.target.value))}
              className="w-full accent-red-500"
            />
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="mt-4 flex items-center gap-4 text-[9px] font-mono text-gray-700">
        <span className="flex items-center gap-1">
          <span className={`w-3 h-0.5 ${signalType === 'digital' ? 'bg-cyan-400' : 'bg-indigo-500'}`} />
          {signalType === 'digital' ? 'Digital Signal' : 'Analog Signal'}
        </span>
        <span>{signalType === 'digital' ? 'Discrete values (0/1)' : 'Continuous wave'}</span>
      </div>
    </motion.div>
  );
}
