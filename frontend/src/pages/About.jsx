import { motion } from 'framer-motion';

/**
 * About — Educational overview of the PacketVerse platform.
 */
const sections = [
  {
    title: 'What is PacketVerse?',
    content: 'PacketVerse is an interactive educational platform that visualizes how the internet works when you visit a website. It transforms complex networking concepts — DNS resolution, OSI layers, TCP handshakes, packet routing, and more — into beautiful, step-by-step animations that anyone can understand.',
    icon: '🌐',
  },
  {
    title: 'Who is it for?',
    content: 'Students learning computer networking, developers who want to deepen their understanding of internet infrastructure, cybersecurity enthusiasts exploring protocol behaviors, and anyone curious about what happens when they type a URL into their browser.',
    icon: '🎓',
  },
  {
    title: 'How it Works',
    content: 'Enter a URL or domain name, and PacketVerse traces the real networking journey step by step. It performs live DNS resolution, maps the OSI model encapsulation, visualizes TCP connections, and traces packet routes — all with interactive diagrams and plain-English educational explanations.',
    icon: '⚙️',
  },
  {
    title: 'Technology Stack',
    content: 'Backend: Python 3.11 + FastAPI + dnspython + Scapy. Frontend: React 18 + Vite + TailwindCSS + Framer Motion. The entire platform runs locally on your machine — no data is sent to external servers beyond the networking queries needed for live demonstrations.',
    icon: '💻',
  },
];

const protocols = [
  { name: 'HTTP', desc: 'HyperText Transfer Protocol — the foundation of web data communication.', port: 80 },
  { name: 'HTTPS', desc: 'HTTP over TLS — encrypted web communication.', port: 443 },
  { name: 'DNS', desc: 'Domain Name System — translates domain names to IP addresses.', port: 53 },
  { name: 'TCP', desc: 'Transmission Control Protocol — reliable, connection-oriented data delivery.', port: '—' },
  { name: 'UDP', desc: 'User Datagram Protocol — fast, connectionless data transmission.', port: '—' },
  { name: 'ICMP', desc: 'Internet Control Message Protocol — error reporting and diagnostics (ping).', port: '—' },
  { name: 'ARP', desc: 'Address Resolution Protocol — maps IP addresses to MAC addresses on local networks.', port: '—' },
  { name: 'TLS', desc: 'Transport Layer Security — cryptographic protocol for secure communication.', port: 443 },
];

export default function About() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-16">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-3">
          About <span className="heading-gradient">PacketVerse</span>
        </h1>
        <p className="text-sm text-gray-500 max-w-2xl mx-auto">
          Making the internet understandable for everyone — one packet at a time.
        </p>
      </motion.div>

      {/* Sections */}
      <div className="space-y-6 mb-16">
        {sections.map((section, i) => (
          <motion.div
            key={section.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card p-5 sm:p-6"
          >
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-[#0f0f2e] border border-[#1a1a4e]/60 flex items-center justify-center text-lg flex-shrink-0">
                {section.icon}
              </div>
              <div>
                <h2 className="text-base font-semibold text-gray-200 mb-2">{section.title}</h2>
                <p className="text-sm text-gray-500 leading-relaxed">{section.content}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Protocols Reference */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
      >
        <h2 className="text-lg font-semibold text-white mb-4">Protocol Reference</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {protocols.map((proto, i) => (
            <motion.div
              key={proto.name}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="glass-card p-4"
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-mono font-semibold text-cyan-400 text-sm">{proto.name}</span>
                {proto.port !== '—' && (
                  <span className="text-xs font-mono text-gray-600">
                    Port {proto.port}
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500 leading-relaxed">{proto.desc}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Educational note */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="mt-12 p-5 rounded-xl bg-indigo-500/5 border border-indigo-500/20 text-center"
      >
        <p className="text-xs text-gray-500 leading-relaxed">
          <strong className="text-indigo-400">Educational Purpose:</strong> PacketVerse is designed solely for learning about computer networking. 
          It is not a hacking tool, packet sniffer, or network attack platform. All visualizations are based on real networking protocols 
          and standards to provide accurate, production-grade educational content.
        </p>
      </motion.div>
    </div>
  );
}
