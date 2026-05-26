import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { TypewriterText, ParticleBackground, NumberTicker } from '../../utils/animationEngine';

/**
 * HeroSection — Professional landing page hero with:
 * - Animated networking background
 * - Typewriter headline
 * - Live stats counters
 * - Dual CTAs
 * - Floating protocol tags
 */
const protocols = ['TCP/IP', 'DNS', 'HTTP/HTTPS', 'TLS 1.3', 'BGP', 'OSPF', 'Ethernet', 'IPv6'];

export default function HeroSection() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden">
      {/* Animated background layers */}
      <div className="absolute inset-0">
        {/* Base gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#060612] via-[#0a0a1a] to-[#060612]" />

        {/* Grid overlay */}
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: `
              linear-gradient(rgba(99, 102, 241, 0.04) 1px, transparent 1px),
              linear-gradient(90deg, rgba(99, 102, 241, 0.04) 1px, transparent 1px)
            `,
            backgroundSize: '60px 60px',
          }}
        />

        {/* Radial glow accents */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-indigo-600/5 blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full bg-cyan-600/5 blur-[100px]" />

        {/* Floating particles */}
        <ParticleBackground count={40} />

        {/* Animated connection lines */}
        <svg className="absolute inset-0 w-full h-full opacity-20" viewBox="0 0 1440 900" preserveAspectRatio="none">
          <defs>
            <linearGradient id="line-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity="0" />
              <stop offset="50%" stopColor="#22d3ee" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
            </linearGradient>
          </defs>
          <motion.path
            d="M0,450 Q360,100 720,450 T1440,450"
            stroke="url(#line-grad)"
            strokeWidth="1"
            fill="none"
            animate={{ d: ['M0,450 Q360,100 720,450 T1440,450', 'M0,450 Q360,800 720,450 T1440,450', 'M0,450 Q360,100 720,450 T1440,450'] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.path
            d="M0,600 Q360,300 720,600 T1440,600"
            stroke="url(#line-grad)"
            strokeWidth="0.5"
            fill="none"
            animate={{ d: ['M0,600 Q360,300 720,600 T1440,600', 'M0,600 Q360,700 720,600 T1440,600', 'M0,600 Q360,300 720,600 T1440,600'] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          />
        </svg>
      </div>

      {/* Floating protocol tags */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {protocols.map((protocol, i) => (
          <motion.div
            key={protocol}
            className="absolute px-3 py-1 rounded-full bg-indigo-500/5 border border-indigo-500/10 text-[10px] font-mono text-indigo-400/30"
            style={{
              top: `${15 + (i * 8) % 70}%`,
              left: `${5 + (i * 12) % 85}%`,
            }}
            animate={{
              y: [0, -8, 0],
              opacity: [0.2, 0.5, 0.2],
            }}
            transition={{
              duration: 4 + (i % 3),
              repeat: Infinity,
              delay: i * 0.4,
              ease: 'easeInOut',
            }}
          >
            {protocol}
          </motion.div>
        ))}
      </div>

      {/* Hero content */}
      <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-32">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left: Text content */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={mounted ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={mounted ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs font-medium text-indigo-300 mb-6"
            >
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              v1.0.0 — Interactive Network Visualizer
            </motion.div>

            {/* Main headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-4">
              <span className="text-white">Explore the </span>
              <span className="pv-heading-gradient">Internet</span>
              <br />
              <span className="text-white">Like Never Before</span>
            </h1>

            {/* Typewriter subtitle */}
            <div className="text-lg sm:text-xl text-gray-500 mb-8 h-8">
              <TypewriterText
                text="Visualize. Simulate. Understand. The complete networking education platform."
                speed={25}
                delay={500}
              />
            </div>

            {/* Description */}
            <p className="text-sm sm:text-base text-gray-600 max-w-xl leading-relaxed mb-8">
              PacketVerse transforms complex networking concepts into beautiful, interactive visualizations.
              From DNS resolution to packet delivery, watch your data travel across the globe in real-time.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-start gap-4">
              <Link
                to="/analysis"
                className="group relative inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 text-white font-semibold text-sm shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all duration-300"
              >
                <span>Start Exploring</span>
                <motion.span
                  className="inline-block"
                  animate={{ x: [0, 4, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  →
                </motion.span>
                <div className="absolute inset-0 rounded-xl bg-white/0 group-hover:bg-white/5 transition-colors" />
              </Link>

              <Link
                to="/about"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-indigo-500/20 text-gray-400 font-medium text-sm hover:border-indigo-500/40 hover:text-gray-200 transition-all duration-300"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Watch Demo
              </Link>
            </div>

            {/* Stats bar */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={mounted ? { opacity: 1 } : {}}
              transition={{ delay: 1, duration: 0.5 }}
              className="flex items-center gap-8 mt-12 pt-8 border-t border-indigo-500/10"
            >
              <div>
                <div className="text-2xl font-bold text-white">
                  <NumberTicker end={7} suffix="" />+
                </div>
                <div className="text-xs text-gray-600 font-mono mt-0.5">OSI Layers</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-white">
                  <NumberTicker end={16} suffix="" />+
                </div>
                <div className="text-xs text-gray-600 font-mono mt-0.5">Protocols</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-white">
                  <NumberTicker end={80} suffix="+" />
                </div>
                <div className="text-xs text-gray-600 font-mono mt-0.5">Simulations</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-white">
                  <NumberTicker end={60} suffix="+" />
                </div>
                <div className="text-xs text-gray-600 font-mono mt-0.5">Quiz Topics</div>
              </div>
            </motion.div>
          </motion.div>

          {/* Right: Animated visualization preview */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={mounted ? { opacity: 1, scale: 1 } : {}}
            transition={{ delay: 0.3, duration: 0.7, ease: 'easeOut' }}
            className="hidden lg:block relative"
          >
            <div className="relative w-full aspect-square max-w-md mx-auto">
              {/* Animated concentric rings */}
              {[0, 1, 2, 3].map((i) => (
                <motion.div
                  key={i}
                  className="absolute inset-0 rounded-full border border-indigo-500/10"
                  style={{ margin: `${i * 20}px` }}
                  animate={{
                    scale: [1, 1.05, 1],
                    opacity: [0.3, 0.6, 0.3],
                    rotate: [0, 360],
                  }}
                  transition={{
                    duration: 8 + i * 2,
                    repeat: Infinity,
                    ease: 'linear',
                  }}
                />
              ))}

              {/* Center globe */}
              <motion.div
                className="absolute inset-0 flex items-center justify-center"
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              >
                <div className="w-32 h-32 rounded-full bg-gradient-to-br from-indigo-600/20 to-cyan-600/20 flex items-center justify-center border border-indigo-500/20 shadow-[0_0_60px_rgba(99,102,241,0.15)]">
                  <span className="text-5xl">🌐</span>
                </div>
              </motion.div>

              {/* Orbiting packet dots */}
              {[0, 1, 2, 3, 4, 5].map((i) => {
                const angle = (i / 6) * 360;
                const radius = 100;
                return (
                  <motion.div
                    key={i}
                    className="absolute w-2.5 h-2.5 rounded-full shadow-lg"
                    style={{
                      background: i % 2 === 0 ? '#6366f1' : '#22d3ee',
                      boxShadow: i % 2 === 0
                        ? '0 0 12px rgba(99, 102, 241, 0.8)'
                        : '0 0 12px rgba(34, 211, 238, 0.8)',
                      left: 'calc(50% - 5px)',
                      top: 'calc(50% - 5px)',
                    }}
                    animate={{
                      x: [Math.cos((angle * Math.PI) / 180) * radius, Math.cos(((angle + 60) * Math.PI) / 180) * radius],
                      y: [Math.sin((angle * Math.PI) / 180) * radius, Math.sin(((angle + 60) * Math.PI) / 180) * radius],
                    }}
                    transition={{
                      duration: 4,
                      repeat: Infinity,
                      ease: 'linear',
                      delay: i * 0.3,
                    }}
                  />
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
      >
        <span className="text-[10px] font-mono text-gray-700 tracking-widest uppercase">Scroll</span>
        <motion.div
          className="w-4 h-7 rounded-full border border-gray-700 flex justify-center pt-1.5"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <motion.div
            className="w-1 h-2 rounded-full bg-indigo-400"
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
        </motion.div>
      </motion.div>
    </section>
  );
}
