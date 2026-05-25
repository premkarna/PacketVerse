import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

/**
 * Home — Landing page with animated hero, feature cards, and CTA.
 */
const features = [
  {
    icon: '🔍',
    title: 'DNS Resolution',
    desc: 'Trace the full DNS journey from root servers to authoritative nameservers. Watch each step unfold in real-time.',
    color: 'from-indigo-500 to-purple-500',
  },
  {
    icon: '🌐',
    title: 'OSI Model',
    desc: 'Visualize how data travels through all 7 OSI layers with encapsulation and decapsulation animations.',
    color: 'from-cyan-400 to-teal-400',
  },
  {
    icon: '🤝',
    title: 'TCP Handshake',
    desc: 'See the SYN, SYN-ACK, ACK sequence in action with interactive packet flow diagrams.',
    color: 'from-green-400 to-emerald-500',
  },
  {
    icon: '🗺️',
    title: 'Traceroute',
    desc: 'Map the path your data takes across routers, ISPs, and backbone networks worldwide.',
    color: 'from-purple-400 to-violet-500',
  },
  {
    icon: '🔒',
    title: 'TLS/SSL',
    desc: 'Understand certificate validation, encryption handshakes, and how your data stays secure.',
    color: 'from-pink-400 to-rose-500',
  },
  {
    icon: '📦',
    title: 'Packet Analysis',
    desc: 'Dive into raw packet structures with a Wireshark-inspired interface for deep protocol inspection.',
    color: 'from-amber-400 to-orange-500',
  },
];

export default function Home() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-20">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="text-center mb-16 sm:mb-24"
      >
        {/* Animated globe icon */}
        <motion.div
          className="inline-flex mb-8"
          animate={{ rotate: [0, 5, -5, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        >
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br from-indigo-600/30 to-cyan-600/30 flex items-center justify-center border border-indigo-500/30 shadow-[0_0_60px_rgba(99,102,241,0.15)]">
            <span className="text-4xl sm:text-5xl">🌐</span>
          </div>
        </motion.div>

        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold mb-4 leading-tight">
          <span className="text-white">Understand the </span>
          <span className="heading-gradient">Internet</span>
          <br />
          <span className="text-white">Visually</span>
        </h1>

        <p className="text-sm sm:text-base text-gray-500 max-w-2xl mx-auto mb-8 leading-relaxed">
          PacketVerse transforms complex networking concepts into beautiful, interactive visualizations.
          Enter any URL and watch your data travel across the globe — from DNS resolution to packet delivery.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/analysis"
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 text-white font-semibold text-sm shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/40 transition-all duration-300 hover:scale-105"
          >
            Start Exploring
            <span className="ml-2">→</span>
          </Link>
          <Link
            to="/about"
            className="px-6 py-3 rounded-xl border border-[#1a1a4e]/60 text-gray-400 font-medium text-sm hover:border-indigo-500/40 hover:text-gray-200 transition-all duration-300"
          >
            Learn More
          </Link>
        </div>
      </motion.div>

      {/* Features Grid */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-100px' }}
        transition={{ duration: 0.5 }}
      >
        <div className="text-center mb-10">
          <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">What You Can Explore</h2>
          <p className="text-sm text-gray-500">Click on a feature to learn more about how the internet works</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.4 }}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="glass-card p-5 sm:p-6 group cursor-default"
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} bg-opacity-20 flex items-center justify-center text-xl mb-4 shadow-lg`}>
                {feature.icon}
              </div>
              <h3 className="text-sm font-semibold text-gray-200 mb-2 group-hover:text-white transition-colors">
                {feature.title}
              </h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                {feature.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Footer quote */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="text-center mt-16 sm:mt-24"
      >
        <p className="text-sm text-gray-700 font-mono">
          &ldquo;The internet is not a thing, it&apos;s a agreement.&rdquo;
        </p>
        <p className="text-xs text-gray-800 mt-1 font-mono">— David Clark, Internet Pioneer</p>
      </motion.div>
    </div>
  );
}
