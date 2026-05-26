import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { AnimatedSection, StaggerContainer, StaggerItem, NumberTicker } from '../../utils/animationEngine';

/**
 * FeaturesShowcase — Highlights all major PacketVerse capabilities
 * with animated cards, protocol badges, and exploration CTAs.
 */
const featureCategories = [
  {
    title: 'Network Visualizations',
    subtitle: 'See how the internet works',
    items: [
      {
        icon: '🌐',
        title: 'DNS Resolution',
        desc: 'Trace the full DNS journey from root servers to authoritative nameservers.',
        route: '/analysis',
        color: 'from-cyan-400 to-teal-400',
      },
      {
        icon: '📶',
        title: 'OSI 7-Layer Model',
        desc: 'Visualize encapsulation & decapsulation across all 7 OSI layers.',
        route: '/analysis',
        color: 'from-indigo-500 to-purple-500',
      },
      {
        icon: '🤝',
        title: 'TCP Handshake',
        desc: 'Watch SYN, SYN-ACK, ACK in action with interactive flow diagrams.',
        route: '/analysis',
        color: 'from-green-400 to-emerald-500',
      },
      {
        icon: '🗺️',
        title: 'Traceroute',
        desc: 'Map packets across routers, ISPs, and backbone networks worldwide.',
        route: '/analysis',
        color: 'from-purple-400 to-violet-500',
      },
      {
        icon: '🔒',
        title: 'TLS/SSL Encryption',
        desc: 'Understand certificate validation and encryption handshakes.',
        route: '/analysis',
        color: 'from-pink-400 to-rose-500',
      },
      {
        icon: '📦',
        title: 'Packet Analysis',
        desc: 'Dive into raw packet headers with Wireshark-inspired inspection.',
        route: '/analysis',
        color: 'from-amber-400 to-orange-500',
      },
    ],
  },
  {
    title: 'Interactive Learning',
    subtitle: 'Master networking hands-on',
    items: [
      {
        icon: '🔬',
        title: 'Network Lab',
        desc: 'Build topologies with routers, switches, PCs, and firewalls.',
        route: '/lab',
        color: 'from-blue-400 to-indigo-500',
      },
      {
        icon: '🤖',
        title: 'AI Tutor',
        desc: 'Smart explanations at 5 learning levels, from beginner to interview prep.',
        route: '/ai-tutor',
        color: 'from-violet-400 to-purple-500',
      },
      {
        icon: '📚',
        title: 'Education Hub',
        desc: 'Structured curriculum covering all networking fundamentals.',
        route: '/learn',
        color: 'from-emerald-400 to-green-500',
      },
      {
        icon: '📝',
        title: 'Adaptive Quizzes',
        desc: '16 topic areas with difficulty that adjusts to your knowledge.',
        route: '/ai-tutor',
        color: 'from-amber-400 to-orange-500',
      },
      {
        icon: '🎯',
        title: 'Interview Simulator',
        desc: '60+ networking interview questions across 10 categories.',
        route: '/ai-tutor',
        color: 'from-rose-400 to-pink-500',
      },
      {
        icon: '🔧',
        title: 'Troubleshooting',
        desc: 'Symptom analysis with guided resolution for real-world issues.',
        route: '/ai-tutor',
        color: 'from-cyan-400 to-blue-500',
      },
    ],
  },
  {
    title: 'Layer-by-Layer Exploration',
    subtitle: 'From physical bits to application data',
    items: [
      { icon: '⚡', title: 'Physical Layer', desc: 'Signals, cabling, modulation, bandwidth simulation.', route: '/physical-layer', color: 'from-purple-400 to-fuchsia-500' },
      { icon: '🔗', title: 'Data Link Layer', desc: 'Ethernet frames, MAC addresses, switching, VLANs.', route: '/datalink-layer', color: 'from-pink-400 to-rose-500' },
      { icon: '🌐', title: 'Network Layer', desc: 'IPv4/IPv6, ARP, DHCP, NAT, subnetting labs.', route: '/network-layer', color: 'from-violet-400 to-purple-500' },
      { icon: '🗺️', title: 'Routing Protocols', desc: 'Static, RIP, OSPF, BGP with Dijkstra visualization.', route: '/routing-layer', color: 'from-indigo-400 to-blue-500' },
      { icon: '📦', title: 'Transport Layer', desc: 'TCP/UDP, congestion control, sliding window.', route: '/transport-layer', color: 'from-green-400 to-emerald-500' },
      { icon: '🌍', title: 'Application Layer', desc: 'HTTP/HTTPS, DNS, email, FTP, CDN, WebSockets.', route: '/app-layer', color: 'from-cyan-400 to-teal-500' },
    ],
  },
];

export default function FeaturesShowcase() {
  return (
    <section className="relative py-20 sm:py-28 overflow-hidden">
      {/* Background accent */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-indigo-600/3 blur-[120px]" />

      {featureCategories.map((category, catIdx) => (
        <AnimatedSection key={category.title} className="mb-20 sm:mb-24 last:mb-0" delay={catIdx * 0.15}>
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            {/* Category header */}
            <div className="text-center mb-10 sm:mb-14">
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-3">
                {category.title}
              </h2>
              <p className="text-sm sm:text-base text-gray-600 max-w-2xl mx-auto">
                {category.subtitle}
              </p>
              {catIdx < featureCategories.length - 1 && (
                <div className="w-16 h-0.5 bg-gradient-to-r from-indigo-500/50 to-cyan-500/50 mx-auto mt-6 rounded-full" />
              )}
            </div>

            {/* Feature grid */}
            <StaggerContainer staggerDelay={0.06}>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {category.items.map((feature) => (
                  <StaggerItem key={feature.title}>
                    <Link to={feature.route} className="block group">
                      <div className="pv-card p-5 sm:p-6 h-full cursor-pointer">
                        <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${feature.color} bg-opacity-20 flex items-center justify-center text-lg mb-4 shadow-lg`}>
                          {feature.icon}
                        </div>
                        <h3 className="text-sm font-semibold text-gray-200 mb-2 group-hover:text-white transition-colors">
                          {feature.title}
                        </h3>
                        <p className="text-xs text-gray-500 leading-relaxed">
                          {feature.desc}
                        </p>
                        <div className="mt-3 flex items-center gap-1 text-[10px] text-indigo-400/60 font-mono opacity-0 group-hover:opacity-100 transition-opacity">
                          <span>Explore</span>
                          <span>→</span>
                        </div>
                      </div>
                    </Link>
                  </StaggerItem>
                ))}
              </div>
            </StaggerContainer>
          </div>
        </AnimatedSection>
      ))}

      {/* Bottom CTA */}
      <AnimatedSection>
        <div className="max-w-3xl mx-auto px-4 text-center">
          <div className="pv-card-gradient p-8 sm:p-12 rounded-2xl relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/5 to-cyan-600/5" />
            <div className="relative z-10">
              <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4">
                Ready to Explore the Internet?
              </h2>
              <p className="text-sm text-gray-500 max-w-lg mx-auto mb-8">
                Start your networking journey today. No sign-up required — just enter a URL and watch your data travel across the globe.
              </p>
              <Link
                to="/analysis"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 text-white font-semibold text-sm shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:scale-105 transition-all duration-300"
              >
                Launch Network Visualizer
                <span>→</span>
              </Link>
            </div>
          </div>
        </div>
      </AnimatedSection>
    </section>
  );
}
