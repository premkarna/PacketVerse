import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * DemoMode — Auto-playing showcase experience.
 * Cycles through PacketVerse's key features in presentation mode.
 */

const demoSlides = [
  {
    title: 'DNS Resolution',
    subtitle: 'Full recursive trace from root to authoritative',
    icon: '🌐',
    description: 'Enter any URL and watch the complete DNS resolution path — from root servers through TLD to authoritative nameservers.',
    features: ['Root server query', 'TLD delegation', 'Authoritative response', '6-step educational trace'],
    color: 'from-cyan-400 to-teal-400',
    gradient: 'from-cyan-500/20 to-teal-500/5',
  },
  {
    title: 'TCP Handshake',
    subtitle: 'SYN → SYN-ACK → ACK visualized',
    icon: '🤝',
    description: 'See the TCP three-way handshake in action with state transitions, sequence numbers, and connection lifecycle.',
    features: ['SYN synchronization', 'SYN-ACK acknowledgment', 'Connection established', 'State machine visualization'],
    color: 'from-green-400 to-emerald-500',
    gradient: 'from-green-500/20 to-emerald-500/5',
  },
  {
    title: 'OSI 7-Layer Model',
    subtitle: 'From bits to application data',
    icon: '📶',
    description: 'Visualize how data is encapsulated and decapsulated across all 7 OSI layers with detailed header information.',
    features: ['Encapsulation animation', 'Layer-by-layer breakdown', 'Protocol details', 'PDU transformation'],
    color: 'from-indigo-400 to-purple-500',
    gradient: 'from-indigo-500/20 to-purple-500/5',
  },
  {
    title: 'Interactive Network Lab',
    subtitle: 'Build. Configure. Simulate.',
    icon: '🔬',
    description: 'Create network topologies by dragging and dropping devices. Configure IPs, routing protocols, and simulate packet flow.',
    features: ['Topology builder', 'Device configuration', 'Packet simulation', 'Real-time inspection'],
    color: 'from-violet-400 to-pink-500',
    gradient: 'from-violet-500/20 to-pink-500/5',
  },
  {
    title: 'AI Networking Tutor',
    subtitle: 'Learn at your own pace',
    icon: '🤖',
    description: 'Smart explanations at 5 difficulty levels. Adaptive quizzes, interview preparation, and troubleshooting assistance.',
    features: ['5 learning levels', 'Adaptive quizzes', 'Interview simulator', 'Troubleshooting assistant'],
    color: 'from-amber-400 to-orange-500',
    gradient: 'from-amber-500/20 to-orange-500/5',
  },
  {
    title: 'Routing Protocols',
    subtitle: 'RIP, OSPF, BGP & Dijkstra',
    icon: '🗺️',
    description: 'Watch routing protocols converge in real-time. Visualize Dijkstra\'s shortest path algorithm step by step.',
    features: ['RIP simulation', 'OSPF areas', 'BGP path selection', 'Dijkstra visualization'],
    color: 'from-rose-400 to-red-500',
    gradient: 'from-rose-500/20 to-red-500/5',
  },
];

export default function DemoMode({ onClose }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  // Auto-advance slides
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % demoSlides.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [isPlaying]);

  const slide = demoSlides[currentSlide];

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center bg-[#060612]/95 backdrop-blur-md">
      <div className="relative w-full max-w-4xl mx-4">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute -top-12 right-0 px-4 py-2 rounded-lg text-xs font-medium text-gray-500 hover:text-gray-300 hover:bg-gray-800/30 transition-all z-10"
        >
          Exit Demo
        </button>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -30, scale: 0.95 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="rounded-2xl overflow-hidden border border-[#1a1a4e]/60"
          >
            <div className={`bg-gradient-to-br ${slide.gradient} p-8 sm:p-12`}>
              {/* Header */}
              <div className="flex items-start gap-5 mb-8">
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${slide.color} flex items-center justify-center text-2xl shadow-lg`}>
                  {slide.icon}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <h2 className="text-2xl sm:text-3xl font-bold text-white">{slide.title}</h2>
                    <span className="text-[10px] font-mono text-gray-600 bg-gray-900/50 px-2 py-0.5 rounded">
                      {currentSlide + 1}/{demoSlides.length}
                    </span>
                  </div>
                  <p className="text-sm text-cyan-400/80 font-mono">{slide.subtitle}</p>
                </div>
              </div>

              {/* Content */}
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <p className="text-sm text-gray-400 leading-relaxed mb-6">
                    {slide.description}
                  </p>
                  <ul className="space-y-2">
                    {slide.features.map((feature, i) => (
                      <motion.li
                        key={feature}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 + i * 0.1 }}
                        className="flex items-center gap-3 text-sm text-gray-500"
                      >
                        <div className={`w-1.5 h-1.5 rounded-full bg-gradient-to-r ${slide.color}`} />
                        {feature}
                      </motion.li>
                    ))}
                  </ul>
                </div>

                {/* Preview animation */}
                <div className="flex items-center justify-center">
                  <div className="relative w-48 h-48">
                    {[0, 1, 2].map((i) => (
                      <motion.div
                        key={i}
                        className="absolute inset-0 rounded-full border border-indigo-500/10"
                        style={{ margin: `${i * 15}px` }}
                        animate={{ rotate: 360, scale: [1, 1.03, 1] }}
                        transition={{
                          duration: 6 + i * 2,
                          repeat: Infinity,
                          ease: 'linear',
                        }}
                      />
                    ))}
                    <motion.div
                      className="absolute inset-0 flex items-center justify-center"
                      animate={{ scale: [1, 1.05, 1] }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      <span className="text-5xl">{slide.icon}</span>
                    </motion.div>
                  </div>
                </div>
              </div>

              {/* Progress dots */}
              <div className="flex items-center justify-center gap-2 mt-8">
                {demoSlides.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentSlide(i)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      i === currentSlide ? 'w-8 bg-indigo-400' : 'w-1.5 bg-gray-700 hover:bg-gray-600'
                    }`}
                    aria-label={`Go to slide ${i + 1}`}
                  />
                ))}
              </div>

              {/* Controls */}
              <div className="flex items-center justify-center gap-4 mt-4">
                <button
                  onClick={() => setCurrentSlide((prev) => (prev - 1 + demoSlides.length) % demoSlides.length)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium text-gray-500 hover:text-gray-300 hover:bg-gray-800/30 transition-all"
                >
                  ← Prev
                </button>
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium text-gray-500 hover:text-gray-300 hover:bg-gray-800/30 transition-all"
                >
                  {isPlaying ? '⏸ Pause' : '▶ Play'}
                </button>
                <button
                  onClick={() => setCurrentSlide((prev) => (prev + 1) % demoSlides.length)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium text-gray-500 hover:text-gray-300 hover:bg-gray-800/30 transition-all"
                >
                  Next →
                </button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
