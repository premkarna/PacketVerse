import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';

/**
 * FrameAnimation — Animated Ethernet frame traveling between devices on a LAN.
 * Visualizes frame encapsulation and traversal through switches.
 */
export default function FrameAnimation() {
  const [isAnimating, setIsAnimating] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [framePos, setFramePos] = useState(0);
  const animRef = useRef(null);
  const intervalRef = useRef(null);

  const steps = [
    { name: 'PC-A Sends Frame', desc: 'PC-A encapsulates data in an Ethernet frame', icon: '📤', duration: 800 },
    { name: 'Frame on Wire', desc: 'Frame travels to the switch', icon: '🔌', duration: 1000 },
    { name: 'Switch Learns MAC', desc: 'Switch records PC-A\'s MAC and port', icon: '🧠', duration: 600 },
    { name: 'Switch Forwards', desc: 'Switch forwards frame to PC-B\'s port', icon: '🔄', duration: 800 },
    { name: 'Frame Received', desc: 'PC-B receives the frame and checks CRC', icon: '📥', duration: 600 },
    { name: 'ACK Sent', desc: 'PC-B sends acknowledgment back', icon: '✅', duration: 600 },
  ];

  const startAnimation = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setActiveStep(0);
    setFramePos(0);

    let step = 0;
    const totalDuration = steps.reduce((sum, s) => sum + s.duration, 0);

    // Animate frame position
    let startTime = Date.now();
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / totalDuration, 1);
      setFramePos(progress);

      // Update step
      let accumulated = 0;
      for (let i = 0; i < steps.length; i++) {
        accumulated += steps[i].duration;
        if (elapsed >= accumulated - steps[i].duration && elapsed < accumulated) {
          setActiveStep(i);
          break;
        }
      }

      if (progress < 1) {
        animRef.current = requestAnimationFrame(animate);
      } else {
        setActiveStep(steps.length - 1);
        setIsAnimating(false);
      }
    };
    animRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, []);

  const frameX = 30 + framePos * 340;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60"
    >
      <h3 className="text-sm font-semibold text-gray-200 mb-4 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
        Ethernet Frame Transmission Animation
      </h3>

      {/* Network diagram animation */}
      <div className="rounded-lg border border-[#1a1a4e]/40 bg-[#060612] p-6 mb-4 min-h-[180px]">
        <svg viewBox="0 0 400 140" className="w-full h-36">
          {/* Devices */}
          {/* PC-A */}
          <rect x="10" y="50" width="40" height="20" rx="4" fill="rgba(99, 102, 241, 0.2)" stroke="#6366f1" strokeWidth="1" />
          <text x="18" y="63" className="text-[7px] font-mono" fill="#a5b4fc">PC-A</text>
          <text x="12" y="78" className="text-[5px] font-mono" fill="#6366f1" opacity="0.5">00:1A:11:23:45:01</text>

          {/* Switch */}
          <rect x="170" y="55" width="60" height="30" rx="6" fill="rgba(34, 211, 238, 0.1)" stroke="#22d3ee" strokeWidth="1" />
          <text x="185" y="73" className="text-[7px] font-mono" fill="#22d3ee" opacity="0.7">SWITCH</text>

          {/* PC-B */}
          <rect x="350" y="50" width="40" height="20" rx="4" fill="rgba(34, 197, 94, 0.2)" stroke="#22c55e" strokeWidth="1" />
          <text x="358" y="63" className="text-[7px] font-mono" fill="#86efac">PC-B</text>
          <text x="352" y="78" className="text-[5px] font-mono" fill="#22c55e" opacity="0.5">00:1B:21:67:89:02</text>

          {/* Wires */}
          <line x1="50" y1="60" x2="170" y2="60" stroke="#1a1a4e" strokeWidth="1.5" />
          <line x1="230" y1="60" x2="350" y2="60" stroke="#1a1a4e" strokeWidth="1.5" />

          {/* Frame animation */}
          {isAnimating && (
            <g>
              <rect x={frameX} y="52" width="18" height="14" rx="2" fill="#22d3ee" opacity="0.8">
                <animate attributeName="opacity" values="0.8;0.5;0.8" dur="0.5s" repeatCount="indefinite" />
              </rect>
              <text x={frameX + 2} y="62" className="text-[5px] font-mono" fill="#060612" fontWeight="bold">FRM</text>
            </g>
          )}

          {/* MAC learning indicator */}
          {activeStep >= 2 && (
            <g>
              <rect x="155" y="100" width="90" height="18" rx="4" fill="rgba(139, 92, 246, 0.15)" stroke="#8b5cf6" strokeWidth="0.5" />
              <text x="160" y="112" className="text-[6px] font-mono" fill="#a78bfa" opacity="0.8">
                MAC Table: PC-A → Port 1
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* Control */}
      <button
        onClick={startAnimation}
        disabled={isAnimating}
        className="w-full px-4 py-2 rounded-lg bg-gradient-to-r from-indigo-600/20 to-cyan-600/20 text-indigo-300 border border-indigo-500/30 text-[10px] font-mono hover:from-indigo-600/30 hover:to-cyan-600/30 transition-all disabled:opacity-50 mb-4"
      >
        {isAnimating ? '⏳ Transmitting...' : '▶ Send Frame from PC-A to PC-B'}
      </button>

      {/* Steps */}
      <div className="space-y-1.5">
        {steps.map((step, i) => (
          <div
            key={step.name}
            className={`p-2 rounded-lg transition-all ${
              activeStep === i
                ? 'bg-indigo-600/15 border border-indigo-500/40'
                : activeStep > i
                  ? 'bg-green-500/10 border border-green-500/20'
                  : 'bg-[#060612] border border-[#1a1a4e]/40'
            }`}
          >
            <div className="flex items-center gap-2">
              <span className={`text-sm ${activeStep >= i ? '' : 'opacity-30'}`}>
                {activeStep > i ? '✅' : step.icon}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-[9px] font-semibold text-gray-300 truncate">{step.name}</p>
                <p className="text-[7px] font-mono text-gray-600 truncate">{step.desc}</p>
              </div>
              {activeStep === i && (
                <motion.div
                  animate={{ opacity: [1, 0.3, 1] }}
                  transition={{ duration: 0.8, repeat: Infinity }}
                  className="w-1.5 h-1.5 rounded-full bg-indigo-400"
                />
              )}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
