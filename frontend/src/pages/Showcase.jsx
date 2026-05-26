import { useState } from 'react';
import { motion } from 'framer-motion';
import { AnimatedSection, StaggerContainer, StaggerItem, NumberTicker } from '../utils/animationEngine';
import DemoMode from '../components/demo/DemoMode';

/**
 * Showcase — Portfolio-grade presentation page for GitHub and recruiters.
 * Displays architecture, capabilities, and platform overview.
 */

const showcaseSections = [
  {
    id: 'networking-engines',
    title: 'Networking Engines',
    icon: '⚙️',
    items: [
      { name: 'DNS Resolution', desc: 'Full recursive tracing from root to authoritative servers with 6-step educational breakdown' },
      { name: 'Traceroute Engine', desc: 'Multi-hop path discovery with router types, RTT visualization, and interactive maps' },
      { name: 'TCP Analysis', desc: 'Three-way handshake, connection states, congestion control algorithms visualized' },
      { name: 'TLS/SSL Inspection', desc: 'Complete handshake process, cipher suites, certificate validation, key exchange' },
    ],
  },
  {
    id: 'simulation-systems',
    title: 'Simulation Systems',
    icon: '🔬',
    items: [
      { name: 'Packet Journey', desc: 'End-to-end packet travel from browser to server through firewalls, NAT, and routers' },
      { name: 'Failure Simulation', desc: '7 failure categories (DNS, TCP, TLS, Firewall, Network, HTTP, NAT) with severity levels' },
      { name: 'Congestion Control', desc: 'Slow start, congestion avoidance, fast retransmit, and recovery visualization' },
      { name: 'Routing Protocols', desc: 'RIP, OSPF, BGP simulations with Dijkstra\'s shortest path algorithm' },
    ],
  },
  {
    id: 'ai-capabilities',
    title: 'AI Capabilities',
    icon: '🤖',
    items: [
      { name: 'Smart Tutor', desc: '5 learning levels from beginner to interview prep with contextual explanations' },
      { name: 'Adaptive Quizzes', desc: '16 topic areas with dynamic difficulty adjustment based on performance' },
      { name: 'Interview Simulator', desc: '60+ questions across 10 networking categories with real-time feedback' },
      { name: 'Troubleshooting Assistant', desc: 'Symptom analysis, guided resolution, and step-by-step debugging' },
    ],
  },
  {
    id: 'educational-modules',
    title: 'Educational Modules',
    icon: '📚',
    items: [
      { name: 'OSI 7-Layer Model', desc: 'Complete layer-by-layer breakdown with encapsulation/de capsulation animations' },
      { name: 'Physical Layer', desc: 'Signals, media types, bandwidth simulation, impairments, circuit vs packet switching' },
      { name: 'Data Link Layer', desc: 'Ethernet frames, MAC addressing, switching logic, VLANs, collision detection' },
      { name: 'Network Layer', desc: 'IPv4/IPv6 structure, ARP, DHCP, NAT, subnetting with interactive calculators' },
      { name: 'Transport Layer', desc: 'TCP/UDP comparison, port communication, socket visualization, flow control' },
      { name: 'Application Layer', desc: 'HTTP/HTTPS, DNS deep dive, email protocols, FTP, CDN, WebSockets' },
    ],
  },
];

export default function Showcase() {
  const [demoOpen, setDemoOpen] = useState(false);

  return (
    <main className="min-h-screen">
      {/* Hero */}
      <AnimatedSection className="py-20 sm:py-28">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center">
          <motion.div
            className="inline-flex mb-6"
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-600/30 to-cyan-600/30 flex items-center justify-center border border-indigo-500/20">
              <span className="text-3xl">🌐</span>
            </div>
          </motion.div>

          <h1 className="text-3xl sm:text-5xl font-bold text-white mb-4">
            PacketVerse <span className="pv-heading-gradient">Showcase</span>
          </h1>
          <p className="text-sm sm:text-base text-gray-500 max-w-2xl mx-auto mb-8">
            A comprehensive networking education platform with interactive visualizations,
            AI-powered tutoring, and real-time network simulation — all built with modern web technologies.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => setDemoOpen(true)}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 text-white font-semibold text-sm shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all"
            >
              ▶ Launch Demo
            </button>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 rounded-xl border border-indigo-500/20 text-gray-400 font-medium text-sm hover:border-indigo-500/40 hover:text-gray-200 transition-all"
            >
              View on GitHub →
            </a>
          </div>

          {/* Stats row */}
          <div className="flex items-center justify-center gap-8 sm:gap-12 mt-12 pt-8 border-t border-indigo-500/10">
            <div className="text-center">
              <div className="text-2xl sm:text-3xl font-bold text-white"><NumberTicker end={80} suffix="+" /></div>
              <div className="text-xs text-gray-600 font-mono mt-1">API Endpoints</div>
            </div>
            <div className="text-center">
              <div className="text-2xl sm:text-3xl font-bold text-white"><NumberTicker end={50} suffix="+" /></div>
              <div className="text-xs text-gray-600 font-mono mt-1">Components</div>
            </div>
            <div className="text-center">
              <div className="text-2xl sm:text-3xl font-bold text-white"><NumberTicker end={17} suffix="" /></div>
              <div className="text-xs text-gray-600 font-mono mt-1">Service Modules</div>
            </div>
            <div className="text-center">
              <div className="text-2xl sm:text-3xl font-bold text-white"><NumberTicker end={7} suffix="" /></div>
              <div className="text-xs text-gray-600 font-mono mt-1">OSI Layers</div>
            </div>
          </div>
        </div>
      </AnimatedSection>

      {/* Tech stack */}
      <AnimatedSection>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 mb-16">
          <div className="p-6 sm:p-8 rounded-2xl bg-gray-900/30 border border-gray-800/30">
            <h2 className="text-lg font-bold text-white mb-4 text-center">Technology Stack</h2>
            <div className="flex flex-wrap justify-center gap-3">
              {[
                { name: 'React 18', cat: 'Frontend' },
                { name: 'Vite 5', cat: 'Build' },
                { name: 'TailwindCSS 3', cat: 'Styling' },
                { name: 'Framer Motion', cat: 'Animation' },
                { name: 'FastAPI', cat: 'Backend' },
                { name: 'Python 3', cat: 'Language' },
                { name: 'Pydantic', cat: 'Validation' },
                { name: 'dnspython', cat: 'DNS' },
                { name: 'SQLAlchemy', cat: 'Database' },
                { name: 'Docker', cat: 'Deployment' },
              ].map((tech) => (
                <div key={tech.name} className="px-4 py-2 rounded-xl bg-indigo-500/5 border border-indigo-500/10">
                  <span className="text-sm font-semibold text-indigo-300">{tech.name}</span>
                  <span className="text-[10px] text-gray-700 ml-2 font-mono">{tech.cat}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </AnimatedSection>

      {/* Sections */}
      {showcaseSections.map((section) => (
        <AnimatedSection key={section.id} className="mb-16 sm:mb-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="flex items-center gap-3 mb-8">
              <span className="text-xl">{section.icon}</span>
              <h2 className="text-xl sm:text-2xl font-bold text-white">{section.title}</h2>
            </div>

            <StaggerContainer>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {section.items.map((item) => (
                  <StaggerItem key={item.name}>
                    <div className="pv-card p-5">
                      <h3 className="text-sm font-semibold text-gray-200 mb-1">{item.name}</h3>
                      <p className="text-xs text-gray-500 leading-relaxed">{item.desc}</p>
                    </div>
                  </StaggerItem>
                ))}
              </div>
            </StaggerContainer>
          </div>
        </AnimatedSection>
      ))}

      {/* Demo modal */}
      {demoOpen && <DemoMode onClose={() => setDemoOpen(false)} />}
    </main>
  );
}
