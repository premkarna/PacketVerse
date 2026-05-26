import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const EXPLANATION_STEPS = [
  {
    title: 'Packet Creation',
    description: 'Your device creates a packet with source/destination IP addresses and ports.',
    detail: 'The application layer data is encapsulated with TCP/UDP headers, then an IP header, and finally an Ethernet frame header.',
    highlight: 'packet',
    icon: '📦',
  },
  {
    title: 'ARP Resolution',
    description: 'Your device sends an ARP request to find the MAC address of the default gateway.',
    detail: 'ARP uses broadcast frames to ask "Who has this IP?" and the router with that IP responds with its MAC address.',
    highlight: 'arp',
    icon: '🔍',
  },
  {
    title: 'Routing Decision',
    description: 'The router examines the destination IP and consults its routing table.',
    detail: 'The router performs a longest-prefix match lookup to determine the best next-hop for the packet.',
    highlight: 'router',
    icon: '🗺️',
  },
  {
    title: 'Forwarding',
    description: 'The router rewrites the MAC addresses and forwards the packet toward the destination.',
    detail: 'TTL is decremented by 1. If TTL reaches 0, the packet is dropped and an ICMP Time Exceeded message is sent back.',
    highlight: 'forward',
    icon: '➡️',
  },
  {
    title: 'Arrival',
    description: 'The packet arrives at the destination server, which processes it and sends a response.',
    detail: 'The server strips each layer of headers (Ethernet → IP → TCP → Application) and delivers the data to the application.',
    highlight: 'arrival',
    icon: '✅',
  },
];

const TROUBLESHOOTING_GUIDES = {
  'ping-failure': {
    title: '🔍 Ping Failure Analysis',
    steps: [
      'Check if the destination IP address is correct',
      'Verify the source device has an IP address configured',
      'Check if the default gateway is reachable',
      'Verify the destination device is powered on',
      'Check if any firewall rules are blocking ICMP',
      'Use traceroute to find where packets are being dropped',
    ],
    common_causes: [
      'Wrong IP address or subnet mask',
      'Device not connected to the network',
      'Firewall blocking ICMP packets',
      'Router missing route to destination',
      'ARP resolution failure',
    ],
  },
  'dns-failure': {
    title: '📋 DNS Resolution Failure',
    steps: [
      'Check if the domain name is spelled correctly',
      'Verify DNS server configuration on the device',
      'Ping the DNS server to check connectivity',
      'Try using a public DNS server (8.8.8.8)',
      'Check DNS records on the authoritative server',
      'Clear DNS cache and retry',
    ],
    common_causes: [
      'Incorrect DNS server configuration',
      'DNS server is down or unreachable',
      'Domain name does not exist or has expired',
      'DNS cache corruption',
      'DNS propagation delay for recent changes',
    ],
  },
  'no-internet': {
    title: '🌐 No Internet Access',
    steps: [
      'Check physical cable/WiFi connectivity',
      'Verify IP address configuration (DHCP or static)',
      'Ping the default gateway',
      'Ping a public IP like 8.8.8.8',
      'Check DNS resolution with nslookup',
      'Test with different browsers or applications',
    ],
    common_causes: [
      'ISP outage or maintenance',
      'Router misconfiguration (NAT, DHCP)',
      'DNS server issues',
      'Firewall or proxy blocking traffic',
      'Faulty cable or WiFi signal',
    ],
  },
};

const MODE_COLORS = {
  beginner: 'from-green-500/20 to-emerald-500/5 border-green-500/30',
  intermediate: 'from-blue-500/20 to-indigo-500/5 border-blue-500/30',
  advanced: 'from-purple-500/20 to-violet-500/5 border-purple-500/30',
  cisco: 'from-cyan-500/20 to-teal-500/5 border-cyan-500/30',
};

export default function GuidedExplanationOverlay({
  isOpen,
  onClose,
  mode = 'intermediate',
  topic = 'packet-flow',
}) {
  const [currentStep, setCurrentStep] = useState(0);
  const [showDetail, setShowDetail] = useState(false);
  const [activeTab, setActiveTab] = useState('guide');

  const steps = topic === 'packet-flow' ? EXPLANATION_STEPS : null;
  const troubleshootingGuide = TROUBLESHOOTING_GUIDES[topic];

  const handleNext = useCallback(() => {
    if (steps && currentStep < steps.length - 1) {
      setCurrentStep((s) => s + 1);
      setShowDetail(false);
    }
  }, [steps, currentStep]);

  const handlePrev = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep((s) => s - 1);
      setShowDetail(false);
    }
  }, [currentStep]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isOpen) return;
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, handleNext, handlePrev]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className={`relative w-full max-w-2xl mx-4 bg-gray-800/90 rounded-2xl border ${MODE_COLORS[mode] || MODE_COLORS.intermediate} backdrop-blur-xl shadow-2xl`}
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-700/50">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{steps?.[currentStep]?.icon || '🎓'}</span>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    {steps ? `Step ${currentStep + 1} of ${steps.length}` : 'Guided Explanation'}
                  </h3>
                  <span className="text-xs text-gray-500 capitalize">{mode} mode</span>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-700/50 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Content */}
            <div className="p-6 min-h-[300px]">
              {steps ? (
                /* Packet Flow Steps */
                <div className="space-y-6">
                  <motion.div
                    key={currentStep}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-4"
                  >
                    <h4 className="text-xl font-bold text-white">{steps[currentStep].title}</h4>
                    <p className="text-gray-300 leading-relaxed">{steps[currentStep].description}</p>
                    <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-700/30">
                      <p className="text-gray-400 text-sm leading-relaxed">{steps[currentStep].detail}</p>
                    </div>
                  </motion.div>

                  {/* Navigation */}
                  <div className="flex items-center justify-between pt-4 border-t border-gray-700/30">
                    <button
                      onClick={handlePrev}
                      disabled={currentStep === 0}
                      className="px-4 py-2 rounded-lg text-sm font-medium bg-gray-700/50 text-gray-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-700 transition-colors"
                    >
                      ← Previous
                    </button>
                    <div className="flex gap-1">
                      {steps.map((_, i) => (
                        <div
                          key={i}
                          className={`w-2 h-2 rounded-full transition-all ${
                            i === currentStep ? 'bg-purple-500 w-4' : 'bg-gray-600'
                          }`}
                        />
                      ))}
                    </div>
                    <button
                      onClick={handleNext}
                      disabled={currentStep === steps.length - 1}
                      className="px-4 py-2 rounded-lg text-sm font-medium bg-purple-600 text-white disabled:opacity-30 disabled:cursor-not-allowed hover:bg-purple-500 transition-colors"
                    >
                      Next →
                    </button>
                  </div>
                </div>
              ) : troubleshootingGuide ? (
                /* Troubleshooting Guide */
                <div className="space-y-6">
                  <h4 className="text-xl font-bold text-white">{troubleshootingGuide.title}</h4>

                  {/* Sub-tabs */}
                  <div className="flex gap-2 bg-gray-800/50 rounded-lg p-1">
                    {['guide', 'causes'].map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                          activeTab === tab
                            ? 'bg-purple-600/30 text-purple-300'
                            : 'text-gray-400 hover:text-gray-300'
                        }`}
                      >
                        {tab === 'guide' ? '🔧 Troubleshooting Steps' : '⚠️ Common Causes'}
                      </button>
                    ))}
                  </div>

                  {activeTab === 'guide' ? (
                    <ol className="space-y-3">
                      {troubleshootingGuide.steps.map((step, i) => (
                        <motion.li
                          key={i}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.1 }}
                          className="flex items-start gap-3 text-gray-300"
                        >
                          <span className="flex-shrink-0 w-6 h-6 rounded-full bg-purple-600/20 text-purple-400 text-xs flex items-center justify-center font-bold mt-0.5">
                            {i + 1}
                          </span>
                          <span className="leading-relaxed">{step}</span>
                        </motion.li>
                      ))}
                    </ol>
                  ) : (
                    <div className="space-y-3">
                      {troubleshootingGuide.common_causes.map((cause, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.1 }}
                          className="flex items-center gap-3 p-3 bg-red-500/10 rounded-lg border border-red-500/20"
                        >
                          <span className="text-red-400">⚠️</span>
                          <span className="text-gray-300 text-sm">{cause}</span>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500">
                  Select a topic for guided explanation
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between p-4 border-t border-gray-700/50 bg-gray-900/30 rounded-b-2xl">
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <kbd className="px-1.5 py-0.5 bg-gray-700 rounded text-gray-400">←</kbd>
                <span>/</span>
                <kbd className="px-1.5 py-0.5 bg-gray-700 rounded text-gray-400">→</kbd>
                <span>navigate</span>
                <kbd className="px-1.5 py-0.5 bg-gray-700 rounded text-gray-400 ml-2">Esc</kbd>
                <span>close</span>
              </div>
              <button
                onClick={() => setShowDetail(!showDetail)}
                className="text-xs text-purple-400 hover:text-purple-300 transition-colors"
              >
                {showDetail ? '🔽 Show Less' : '🔼 Show More Detail'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
