import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import UrlInput from '../components/UrlInput';
import Loader from '../components/Loader';
import DNSVisualizer from '../components/DNSVisualizer';
import OSIVisualizer from '../components/OSIVisualizer';
import PacketAnimation from '../components/PacketAnimation';
import TraceGraph from '../components/TraceGraph';
import RouterHopCard from '../components/RouterHopCard';
import TLSVisualizer from '../components/TLSVisualizer';
import EncryptionFlow from '../components/EncryptionFlow';
import CertificateCard from '../components/CertificateCard';
import SecurePacketAnimation from '../components/SecurePacketAnimation';
import FailureVisualizer from '../components/FailureVisualizer';
import { resolveDNS, getOSIBreakdown, getTCPIPBreakdown, getTCPHandshake, getPacketJourney, startTraceroute, getTLSExplanations, explainFailure } from '../services/api';

/**
 * Tab definitions for the analysis view switching.
 */
const TABS = [
  { id: 'dns', label: 'DNS Resolution', icon: '🌐' },
  { id: 'osi', label: 'OSI / TCP/IP', icon: '📚' },
  { id: 'tcp', label: 'TCP Handshake', icon: '🤝' },
  { id: 'journey', label: 'Packet Journey', icon: '📦' },
  { id: 'tls', label: 'HTTPS / TLS', icon: '🔒' },
  { id: 'failure', label: 'Failures', icon: '⚠️' },
  { id: 'trace', label: 'Traceroute', icon: '📡' },
];

/**
 * Analysis — Main analysis page with tabbed views for DNS, OSI, TCP, and Packet Journey.
 */
export default function Analysis() {
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('Analyzing...');
  const [activeTab, setActiveTab] = useState('dns');
  const [searchedUrl, setSearchedUrl] = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  // Data states
  const [dnsData, setDnsData] = useState(null);
  const [osiData, setOsiData] = useState(null);
  const [tcpipData, setTcpipData] = useState(null);
  const [tcpData, setTcpData] = useState(null);
  const [journeyData, setJourneyData] = useState(null);
  const [tlsData, setTlsData] = useState(null);
  const [failureData, setFailureData] = useState(null);
  const [traceData, setTraceData] = useState(null);
  const [traceError, setTraceError] = useState(null);
  const [isTraceLoading, setIsTraceLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchAllData = useCallback(async (formattedUrl) => {
    setError(null);
    setHasSearched(true);

    try {
      // Start with DNS resolution
      setLoadingMessage('Resolving DNS...');
      const dnsResult = await resolveDNS(formattedUrl);
      setDnsData(dnsResult);

      // Fetch OSI and TCP/IP in parallel (depends on URL, not on DNS)
      setLoadingMessage('Fetching OSI model...');
      const [osiResult, tcpipResult] = await Promise.all([
        getOSIBreakdown(formattedUrl),
        getTCPIPBreakdown(formattedUrl),
      ]);
      setOsiData(osiResult);
      setTcpipData(tcpipResult);

      // Fetch TCP handshake
      setLoadingMessage('Fetching TCP handshake...');
      const tcpResult = await getTCPHandshake(formattedUrl);
      setTcpData(tcpResult);

      // Fetch packet journey
      setLoadingMessage('Tracing packet journey...');
      const journeyResult = await getPacketJourney(formattedUrl);
      setJourneyData(journeyResult);

      // Fetch TLS/HTTPS explanation
      setLoadingMessage('Fetching TLS/HTTPS data...');
      const tlsResult = await getTLSExplanations(formattedUrl);
      setTlsData(tlsResult);

      // Fetch failure simulation data
      setLoadingMessage('Loading failure simulations...');
      const failureResult = await explainFailure(formattedUrl);
      setFailureData(failureResult);

    } catch (err) {
      setError(err.message || 'Analysis failed. Please try again.');
    } finally {
      setIsLoading(false);
    }

    // Start traceroute independently (may take longer)
    try {
      setIsTraceLoading(true);
      setTraceError(null);
      const traceResult = await startTraceroute(formattedUrl);
      setTraceData(traceResult);
    } catch (err) {
      setTraceError(err.message || 'Traceroute failed.');
      console.warn('Traceroute failed:', err.message);
    } finally {
      setIsTraceLoading(false);
    }
  }, []);

  const handleSubmit = useCallback(async (formattedUrl, rawDomain) => {
    setIsLoading(true);
    setDnsData(null);
    setOsiData(null);
    setTcpipData(null);
    setTcpData(null);
    setJourneyData(null);
    setTlsData(null);
    setFailureData(null);
    setSearchedUrl(rawDomain);
    setActiveTab('dns');

    await fetchAllData(formattedUrl);
  }, [fetchAllData]);

  const handleRetry = useCallback(() => {
    if (searchedUrl) {
      setDnsData(null);
      setOsiData(null);
      setTcpipData(null);
      setTcpData(null);
      setJourneyData(null);
      setTlsData(null);
      setFailureData(null);
      const formatted = searchedUrl.startsWith('http://') || searchedUrl.startsWith('https://')
        ? searchedUrl
        : `https://${searchedUrl}`;
      setIsLoading(true);
      setActiveTab('dns');
      fetchAllData(formatted);
    }
  }, [searchedUrl, fetchAllData]);

  const isDataReady = dnsData && !isLoading;

  // Render tab content
  const renderTabContent = () => {
    if (error) {
      return (
        <motion.div
          key="error"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-16"
        >
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center">
            <span className="text-2xl">⚠️</span>
          </div>
          <h2 className="text-lg font-semibold text-red-400 mb-2">Error</h2>
          <p className="text-sm text-gray-500 font-mono max-w-md mx-auto mb-6">{error}</p>
          <button
            onClick={handleRetry}
            className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-indigo-600 to-cyan-600 text-white text-sm font-medium shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/40 transition-all duration-300"
          >
            Try Again
          </button>
        </motion.div>
      );
    }

    if (isLoading) {
      return <Loader key="loader" message={loadingMessage} />;
    }

    if (!hasSearched) {
      return (
        <motion.div
          key="empty"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-16 sm:py-24"
        >
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-[#0f0f2e] border border-[#1a1a4e]/60 flex items-center justify-center">
            <motion.span
              className="text-3xl"
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              🌐
            </motion.span>
          </div>
          <h2 className="text-lg text-gray-400 font-medium mb-2">Ready to Explore</h2>
          <p className="text-sm text-gray-600 max-w-md mx-auto">
            Enter a domain above and click <span className="text-indigo-400 font-mono">Trace</span> to start visualizing
            the full networking journey — DNS, OSI model, TCP handshake, and packet routing.
          </p>
          <div className="flex items-center justify-center gap-2 mt-6 flex-wrap">
            {['google.com', 'github.com', 'cloudflare.com'].map((domain) => (
              <button
                key={domain}
                onClick={() => {
                  const formatted = `https://${domain}`;
                  setIsLoading(true);
                  setSearchedUrl(domain);
                  setActiveTab('dns');
                  fetchAllData(formatted);
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-mono text-gray-500 bg-[#0f0f2e]/50 border border-[#1a1a4e]/40 hover:border-indigo-500/40 hover:text-indigo-400 transition-all"
              >
                {domain}
              </button>
            ))}
          </div>
        </motion.div>
      );
    }

    return (
      <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        {/* Tab Navigation */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 mb-6 p-1 rounded-xl bg-[#0a0a1a]/80 border border-[#1a1a4e]/40">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            // Disable tabs that don't have data yet
            const hasData = {
              dns: !!dnsData,
              osi: !!osiData,
              tcp: !!tcpData,
              journey: !!journeyData,
              tls: !!tlsData,
              failure: !!failureData,
              trace: !!traceData,
            }[tab.id];

            return (
              <button
                key={tab.id}
                onClick={() => hasData && setActiveTab(tab.id)}
                disabled={!hasData}
                className={`relative px-3 sm:px-4 py-2 rounded-lg text-xs font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-indigo-600/20 text-indigo-300 shadow-sm'
                    : hasData
                      ? 'text-gray-500 hover:text-gray-300 hover:bg-gray-800/30'
                      : 'text-gray-700 cursor-not-allowed'
                }`}
              >
                <span className="mr-1.5">{tab.icon}</span>
                {tab.label}
                {isActive && (
                  <motion.div
                    layoutId="analysis-tab-indicator"
                    className="absolute -bottom-0.5 left-2 right-2 h-0.5 bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full"
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  />
                )}
                {!hasData && !isActive && (
                  <span className="ml-1 text-[9px] text-gray-700">(pending)</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'dns' && dnsData && (
            <motion.div key="dns" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <DNSVisualizer data={dnsData} />
            </motion.div>
          )}

          {activeTab === 'osi' && osiData && (
            <motion.div key="osi" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <OSIVisualizer osiData={osiData} tcpipData={tcpipData} />
            </motion.div>
          )}

          {activeTab === 'tcp' && tcpData && (
            <motion.div key="tcp" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <TCPHandshakeView data={tcpData} />
            </motion.div>
          )}

          {activeTab === 'journey' && journeyData && (
            <motion.div key="journey" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <PacketAnimation data={journeyData} />
              <div className="mt-6">
                <TraceGraph journeySteps={journeyData.journey_steps} title="Router Hops Timeline" />
              </div>
            </motion.div>
          )}

          {activeTab === 'tls' && tlsData && (
            <motion.div key="tls" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <TLSView data={tlsData} />
            </motion.div>
          )}

          {activeTab === 'failure' && failureData && (
            <motion.div key="failure" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <FailureVisualizer data={failureData} />
            </motion.div>
          )}

          {activeTab === 'trace' && (
            <motion.div key="trace" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {traceData ? (
                <TracerouteView data={traceData} />
              ) : traceError ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-12"
                >
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
                    <span className="text-2xl">⚠️</span>
                  </div>
                  <h3 className="text-sm font-semibold text-amber-400 mb-2">Traceroute Unavailable</h3>
                  <p className="text-xs text-gray-500 max-w-md mx-auto mb-4">{traceError}</p>
                  <p className="text-xs text-gray-600 max-w-md mx-auto">
                    Traceroute requires network-level access (ICMP probes). On some systems or networks,
                    this may be restricted. Try a different URL, or check if you have the necessary permissions.
                  </p>
                </motion.div>
              ) : isTraceLoading ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center">
                    <span className="text-2xl animate-pulse">📡</span>
                  </div>
                  <h3 className="text-sm font-semibold text-gray-400 mb-2">Traceroute in Progress</h3>
                  <p className="text-xs text-gray-600">Traceroute can take 30-60 seconds to complete.</p>
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-xs text-gray-600">Traceroute data will appear here after submission.</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8 sm:mb-12"
      >
        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">
          Network <span className="heading-gradient">Analysis</span>
        </h1>
        <p className="text-sm text-gray-500 max-w-xl mx-auto">
          Enter any URL to trace the full networking journey — from DNS resolution and OSI layers
          to the complete packet path across the internet.
        </p>
      </motion.div>

      {/* URL Input */}
      <UrlInput onSubmit={handleSubmit} isLoading={isLoading} />

      {/* Content Area */}
      <div className="mt-8 sm:mt-12 min-h-[300px]">
        {renderTabContent()}
      </div>

      {/* Bottom info tip */}
      {isDataReady && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="mt-8 p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60"
        >
          <div className="flex items-start gap-3">
            <span className="text-lg">💡</span>
            <div>
              <p className="text-xs text-gray-400 leading-relaxed">
                <strong className="text-gray-300">Tip:</strong> Switch between tabs above to explore different aspects of how
                networking works. <strong className="text-gray-300">DNS Resolution</strong> traces domain name lookup,
                <strong className="text-gray-300"> OSI/TCP/IP</strong> shows protocol layers,
                <strong className="text-gray-300"> TCP Handshake</strong> explains connection setup,
                <strong className="text-gray-300"> Packet Journey</strong> follows the data across the globe,
                <strong className="text-gray-300"> HTTPS/TLS</strong> explains encryption and secure communication,
                and <strong className="text-gray-300"> Failures</strong> simulates network errors and packet loss scenarios.
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}

/**
 * TracerouteView — Sub-component for the traceroute tab with educational data.
 */
function TracerouteView({ data }) {
  const [expandedOverview, setExpandedOverview] = useState(false);

  if (!data) return null;

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-bold text-white mb-1">
          Traceroute <span className="heading-gradient">Visualization</span>
        </h2>
        <p className="text-xs text-gray-500 font-mono">
          {data.target_domain} &rarr; {data.target_ip} &middot; {data.protocol}
        </p>
      </div>

      {/* Traceroute Summary */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60"
      >
        <div className="flex items-start gap-3">
          <span className="text-lg">📡</span>
          <div>
            <p className="text-xs text-gray-400 leading-relaxed">{data.summary}</p>
          </div>
        </div>
      </motion.div>

      {/* Educational Overview (collapsible) */}
      {data.educational_overview && (
        <div
          onClick={() => setExpandedOverview(!expandedOverview)}
          className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60 cursor-pointer hover:border-indigo-500/30 transition-all"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-base">💡</span>
              <h3 className="text-sm font-semibold text-gray-300">How Traceroute Works</h3>
            </div>
            <span className={`text-gray-600 transition-transform ${expandedOverview ? 'rotate-180' : ''}`}>
              ▼
            </span>
          </div>
          {expandedOverview && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              className="overflow-hidden mt-3"
            >
              <div className="p-3 rounded-lg bg-[#060612] border border-gray-800/50">
                {data.educational_overview.split('\n').map((line, i) => (
                  <p key={i} className="text-xs text-gray-500 leading-relaxed mb-1">{line}</p>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      )}

      {/* TraceGraph with full traceroute data */}
      <TraceGraph tracerouteData={data} title="Router Hop Details" />

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { label: 'Total Hops', value: data.total_hops, icon: '📡', color: 'text-indigo-400' },
          { label: 'Timeouts', value: data.total_timeout_hops, icon: '⏱️', color: 'text-red-400' },
          { label: 'Filtered', value: data.total_filtered_hops, icon: '🛡️', color: 'text-amber-400' },
          { label: 'Duration', value: `${data.total_time_ms.toFixed(0)}ms`, icon: '⏱️', color: 'text-cyan-400' },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.05 }}
            className="p-3 rounded-lg bg-[#0a0a1a] border border-[#1a1a4e]/60 text-center"
          >
            <span className="text-base block mb-0.5">{stat.icon}</span>
            <span className={`text-base font-bold font-mono ${stat.color}`}>{stat.value}</span>
            <span className="text-[9px] font-mono text-gray-600 block mt-0.5">{stat.label}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/**
 * TCPHandshakeView — Sub-component showing TCP 3-way handshake + TLS handshake.
 */
/**
 * TLSView — Sub-component for the HTTPS/TLS tab showing handshake,
 * encryption, certificates, and secure packet visualization.
 */
function TLSView({ data }) {
  const [activeSubTab, setActiveSubTab] = useState('handshake');

  if (!data) return null;

  const subTabs = [
    { id: 'handshake', label: 'TLS Handshake', icon: '🤝' },
    { id: 'encryption', label: 'Encryption', icon: '🔐' },
    { id: 'certificates', label: 'Certificates', icon: '📜' },
    { id: 'secure-packet', label: 'Secure Packet', icon: '📦' },
  ];

  return (
    <div className="space-y-6">
      {/* HTTP vs HTTPS Quick Compare */}
      {data.https_vs_http && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 sm:grid-cols-2 gap-3"
        >
          {/* HTTP Card */}
          <div className="relative overflow-hidden rounded-xl border border-red-900/40 p-4 bg-gradient-to-br from-red-950/20 to-[#0a0a1a]">
            <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-red-500 to-red-700/50" />
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">🔓</span>
              <span className="text-sm font-bold text-red-400">HTTP</span>
              <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-red-500/10 text-red-400 border border-red-500/30">
                Port 80
              </span>
            </div>
            <p className="text-[11px] text-gray-500 leading-relaxed mb-2">{data.https_vs_http.http?.description}</p>
            <div className="space-y-1">
              {data.https_vs_http.http?.risks?.slice(0, 2).map((risk, i) => (
                <div key={i} className="flex items-start gap-1.5">
                  <span className="text-red-400 text-[9px] mt-0.5">⚠</span>
                  <span className="text-[10px] text-gray-600">{risk}</span>
                </div>
              ))}
            </div>
          </div>

          {/* HTTPS Card */}
          <div className="relative overflow-hidden rounded-xl border border-green-900/40 p-4 bg-gradient-to-br from-green-950/20 to-[#0a0a1a]">
            <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-green-500 to-green-700/50" />
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">🔒</span>
              <span className="text-sm font-bold text-green-400">HTTPS</span>
              <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-green-500/10 text-green-400 border border-green-500/30">
                Port 443
              </span>
            </div>
            <p className="text-[11px] text-gray-500 leading-relaxed mb-2">{data.https_vs_http.https?.description}</p>
            <div className="space-y-1">
              {data.https_vs_http.https?.benefits?.slice(0, 3).map((benefit, i) => (
                <div key={i} className="flex items-start gap-1.5">
                  <span className="text-green-400 text-[9px] mt-0.5">✓</span>
                  <span className="text-[10px] text-gray-500">{benefit}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Sub-tab navigation */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0a0a1a]/80 border border-[#1a1a4e]/40">
        {subTabs.map((tab) => {
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id)}
              className={`flex-1 py-2 px-2 rounded-lg text-center transition-all ${
                isActive ? 'bg-indigo-600/20 shadow-sm' : 'hover:bg-gray-800/20'
              }`}
            >
              <span className="text-sm block">{tab.icon}</span>
              <span className={`text-[9px] font-medium mt-0.5 block ${
                isActive ? 'text-indigo-300' : 'text-gray-600'
              }`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Sub-tab content */}
      <AnimatePresence mode="wait">
        {activeSubTab === 'handshake' && (
          <motion.div key="handshake" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <TLSVisualizer data={data} />
          </motion.div>
        )}
        {activeSubTab === 'encryption' && (
          <motion.div key="encryption" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <EncryptionFlow data={data.encryption_concepts || data} />
          </motion.div>
        )}
        {activeSubTab === 'certificates' && (
          <motion.div key="certificates" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <CertificateCard data={data.certificate} />
          </motion.div>
        )}
        {activeSubTab === 'secure-packet' && (
          <motion.div key="secure-packet" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <SecurePacketAnimation data={data.secure_packet} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * TCPHandshakeView — Sub-component showing TCP 3-way handshake + TLS handshake.
 */
function TCPHandshakeView({ data }) {
  const [expandedStep, setExpandedStep] = useState(null);

  if (!data) return null;

  const { domain, dest_ip, port, tcp_handshake, tls_handshake, handshake_summary, tls_summary } = data;

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-bold text-white mb-1">
          TCP <span className="heading-gradient">3-Way Handshake</span>
        </h2>
        <p className="text-xs text-gray-500 font-mono">
          {domain} &rarr; {dest_ip}:{port}
        </p>
      </div>

      {/* Summary */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60"
      >
        <span className="text-lg mr-2">🤝</span>
        <span className="text-xs text-gray-400">{handshake_summary}</span>
      </motion.div>

      {/* TCP Handshake Steps */}
      <div className="space-y-3">
        {tcp_handshake.map((step, i) => {
          const isExpanded = expandedStep === `tcp-${i}`;
          const colors = [
            { primary: '#f59e0b', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.3)' },
            { primary: '#22c55e', bg: 'rgba(34,197,94,0.1)', border: 'rgba(34,197,94,0.3)' },
            { primary: '#6366f1', bg: 'rgba(99,102,241,0.1)', border: 'rgba(99,102,241,0.3)' },
          ][i];

          return (
            <motion.div
              key={`tcp-${i}`}
              initial={{ opacity: 0, x: i === 0 ? -20 : i === 2 ? 20 : 0 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.2 }}
              className="relative"
            >
              {/* Arrow between steps */}
              {i < tcp_handshake.length - 1 && (
                <div className="flex justify-center py-1">
                  <motion.div
                    animate={{ y: [0, 3, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="text-gray-700 text-sm"
                  >
                    ⬇
                  </motion.div>
                </div>
              )}
              <div
                onClick={() => setExpandedStep(isExpanded ? null : `tcp-${i}`)}
                className="relative overflow-hidden rounded-xl border border-[#1a1a4e]/60 p-4 cursor-pointer hover:border-indigo-500/30 transition-all"
                style={{ background: `linear-gradient(135deg, ${colors.bg}, rgba(6,6,18,0.8))` }}
              >
                {/* Accent bar */}
                <div className="absolute top-0 left-0 right-0 h-0.5" style={{ background: `linear-gradient(90deg, ${colors.primary}, transparent)` }} />

                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center text-lg border"
                    style={{ background: colors.bg, borderColor: colors.border }}>
                    {i === 0 ? '🟡' : i === 1 ? '🟢' : '🔵'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-semibold text-gray-200">Step {step.step}</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold"
                        style={{ background: colors.bg, color: colors.primary, border: `1px solid ${colors.border}` }}>
                        {step.flag}
                      </span>
                      <span className="text-[10px] font-mono text-gray-500">{step.direction}</span>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">{step.description}</p>

                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        className="overflow-hidden mt-3"
                      >
                        <div className="grid grid-cols-2 gap-2">
                          <div className="p-2 rounded bg-gray-900/50 border border-gray-800/50">
                            <span className="text-[10px] font-mono text-gray-600">Seq #</span>
                            <span className="text-xs font-mono text-cyan-400 ml-2">{step.seq_number}</span>
                          </div>
                          <div className="p-2 rounded bg-gray-900/50 border border-gray-800/50">
                            <span className="text-[10px] font-mono text-gray-600">Ack #</span>
                            <span className="text-xs font-mono text-amber-400 ml-2">{step.ack_number}</span>
                          </div>
                        </div>
                        <div className="mt-2 p-2 rounded bg-gray-900/50 border border-gray-800/50">
                          <span className="text-[10px] font-mono text-gray-600">Flags:</span>
                          <span className="text-xs font-mono text-gray-400 ml-2">{step.flag_details}</span>
                        </div>
                        {step.educational_note && (
                          <div className="mt-2 flex gap-2 p-2 rounded bg-[#060612] border border-gray-800/50">
                            <span className="text-sm flex-shrink-0">💡</span>
                            <p className="text-[11px] text-gray-500">{step.educational_note}</p>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* TLS Handshake (if HTTPS) */}
      {tls_handshake && (
        <div className="space-y-4 mt-8">
          <div className="text-center">
            <h3 className="text-lg font-bold text-white mb-1">
              TLS <span className="heading-gradient">Handshake</span>
            </h3>
            <p className="text-xs text-gray-500 font-mono">Encrypted session establishment</p>
          </div>

          {tls_summary && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60"
            >
              <span className="text-lg mr-2">🔒</span>
              <span className="text-xs text-gray-400">{tls_summary}</span>
            </motion.div>
          )}

          <div className="space-y-2">
            {tls_handshake.map((step, i) => {
              const isExpanded = expandedStep === `tls-${i}`;
              const colors = [
                { primary: '#22d3ee', bg: 'rgba(34,211,238,0.1)', border: 'rgba(34,211,238,0.3)' },
                { primary: '#8b5cf6', bg: 'rgba(139,92,246,0.1)', border: 'rgba(139,92,246,0.3)' },
                { primary: '#22c55e', bg: 'rgba(34,197,94,0.1)', border: 'rgba(34,197,94,0.3)' },
                { primary: '#f59e0b', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.3)' },
                { primary: '#ec4899', bg: 'rgba(236,72,153,0.1)', border: 'rgba(236,72,153,0.3)' },
                { primary: '#6366f1', bg: 'rgba(99,102,241,0.1)', border: 'rgba(99,102,241,0.3)' },
              ][i] || colors[0];

              return (
                <motion.div
                  key={`tls-${i}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  onClick={() => setExpandedStep(isExpanded ? null : `tls-${i}`)}
                  className="relative overflow-hidden rounded-xl border border-[#1a1a4e]/60 p-4 cursor-pointer hover:border-indigo-500/30 transition-all"
                  style={{ background: `linear-gradient(135deg, ${colors.bg}, rgba(6,6,18,0.8))` }}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm border flex-shrink-0"
                      style={{ background: colors.bg, borderColor: colors.border }}>
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-semibold text-gray-200">{step.name}</span>
                        <span className="text-[10px] font-mono text-gray-500">{step.direction}</span>
                        <span className="text-[10px] font-mono text-cyan-400">{step.protocol_version}</span>
                      </div>
                      <p className="text-[11px] text-gray-400 mt-1">{step.description}</p>
                      {isExpanded && step.educational_note && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="mt-2 flex gap-2 p-2 rounded bg-[#060612] border border-gray-800/50"
                        >
                          <span className="text-sm flex-shrink-0">💡</span>
                          <p className="text-[10px] text-gray-500">{step.educational_note}</p>
                        </motion.div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
