import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AnimatedSection } from '../../utils/animationEngine';

/**
 * ChangelogViewer — Interactive changelog display.
 * Fetches and displays release notes in a themed viewer.
 */
const changelogData = [
  {
    version: '1.0.0',
    date: '2025-05-26',
    type: 'stable',
    title: 'Initial Release',
    sections: [
      {
        title: 'Network Visualizations',
        items: [
          'DNS resolution with 8 record types (A, AAAA, CNAME, MX, NS, TXT, SOA, SRV)',
          'TCP handshake simulation with 11 connection states',
          'TLS/HTTPS encryption visualization with certificate validation',
          'Traceroute engine with hop-by-hop visualization across routers and ISPs',
          'Packet analysis with Wireshark-inspired header inspection',
          'OSI 7-layer model with encapsulation/decapsulation animation',
        ],
      },
      {
        title: 'Interactive Learning',
        items: [
          'Network Lab: topology builder with drag-and-drop devices',
          'AI Networking Tutor with 5 learning levels (Beginner → Interview Prep)',
          'Adaptive Quiz Engine: 16 topic areas with dynamic difficulty',
          'Interview Simulator: 60+ questions across 10 categories',
          'Troubleshooting Assistant: symptom analysis with guided resolution',
          'Education Hub: structured curriculum with progress tracking',
        ],
      },
      {
        title: 'Layer-by-Layer Dashboards',
        items: [
          'Physical Layer: signals, media types, bandwidth, impairments',
          'Data Link Layer: Ethernet frames, MAC, switching, VLANs, CRC',
          'Network Layer: IPv4/IPv6, ARP, DHCP, NAT, subnetting',
          'Routing Protocols: Static, RIP, OSPF, BGP, Dijkstra visualization',
          'Transport Layer: TCP/UDP, congestion control, sliding window',
          'Application Layer: HTTP/HTTPS, DNS, email, FTP, CDN, WebSockets',
        ],
      },
      {
        title: 'Infrastructure & Platform',
        items: [
          'FastAPI backend with 80+ API endpoints across 19 route modules',
          'React 18 frontend with Vite 5, TailwindCSS 3, and Framer Motion',
          'Professional landing page with animated hero and feature showcases',
          'User authentication with JWT tokens and progress persistence',
          'Docker deployment with nginx reverse proxy and multi-stage builds',
          '70+ backend unit tests, integration tests, and validation suites',
          'GitHub Actions CI/CD with automated testing and deployment',
          'Comprehensive documentation with API reference and architecture guide',
        ],
      },
    ],
  },
  {
    version: '0.9.0',
    date: '2025-05-20',
    type: 'beta',
    title: 'Beta Preview',
    sections: [
      {
        title: 'Foundation',
        items: [
          'Initial project structure and FastAPI backend setup',
          'Core DNS and TCP analysis modules with real-world simulation',
          'React frontend with basic visualization components',
          'Project documentation and README with quick-start guide',
        ],
      },
    ],
  },
];

export default function ChangelogViewer({ className = '' }) {
  const [expanded, setExpanded] = useState({});
  const [activeVersion, setActiveVersion] = useState('1.0.0');

  const toggleSection = (version, sectionIdx) => {
    const key = `${version}-${sectionIdx}`;
    setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Version tabs */}
      <div className="flex items-center gap-2 mb-6">
        {changelogData.map((release) => (
          <button
            key={release.version}
            onClick={() => setActiveVersion(release.version)}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-all ${
              activeVersion === release.version
                ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                : 'text-gray-500 hover:text-gray-300 border border-transparent'
            }`}
          >
            v{release.version}
            <span className={`ml-2 px-1.5 py-0.5 rounded text-[9px] font-mono ${
              release.type === 'stable' ? 'bg-green-500/20 text-green-400' : 'bg-amber-500/20 text-amber-400'
            }`}>
              {release.type}
            </span>
          </button>
        ))}
      </div>

      {/* Active version content */}
      <AnimatePresence mode="wait">
        {changelogData.filter(r => r.version === activeVersion).map((release) => (
          <motion.div
            key={release.version}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {/* Release header */}
            <div className="mb-6">
              <div className="flex items-center gap-3 mb-1">
                <h3 className="text-lg font-bold text-white">v{release.version}</h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  {release.date}
                </span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                  release.type === 'stable' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                }`}>
                  {release.title}
                </span>
              </div>
              <div className="w-12 h-0.5 bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full" />
            </div>

            {/* Sections */}
            <div className="space-y-4">
              {release.sections.map((section, sIdx) => {
                const key = `${release.version}-${sIdx}`;
                const isExpanded = expanded[key] !== false; // default expanded

                return (
                  <div key={section.title} className="rounded-xl border border-[#1a1a4e]/40 bg-[#0f0f2e]/50 overflow-hidden">
                    {/* Section header (collapsible) */}
                    <button
                      onClick={() => toggleSection(release.version, sIdx)}
                      className="w-full flex items-center justify-between p-4 hover:bg-gray-800/20 transition-colors"
                    >
                      <h4 className="text-sm font-semibold text-gray-200">{section.title}</h4>
                      <motion.svg
                        className="w-4 h-4 text-gray-600"
                        animate={{ rotate: isExpanded ? 180 : 0 }}
                        transition={{ duration: 0.2 }}
                        fill="none" viewBox="0 0 24 24" stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </motion.svg>
                    </button>

                    {/* Items */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 pb-4 space-y-1.5">
                            {section.items.map((item, i) => (
                              <motion.div
                                key={item}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.03 }}
                                className="flex items-start gap-3 text-xs text-gray-500"
                              >
                                <div className="w-1.5 h-1.5 rounded-full bg-indigo-500/40 mt-1 flex-shrink-0" />
                                {item}
                              </motion.div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

// Export data for external use
export { changelogData };
