import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getAppOverview } from '../../services/appLayerApi';
import HTTPVisualizer from './HTTPVisualizer';
import HTTPSFlow from './HTTPSFlow';
import DNSDeepDive from './DNSDeepDive';
import EmailProtocolViewer from './EmailProtocolViewer';
import FTPVisualizer from './FTPVisualizer';
import APICommunicationViewer from './APICommunicationViewer';
import WebSocketSimulation from './WebSocketSimulation';
import CDNVisualizer from './CDNVisualizer';
import SessionCookieViewer from './SessionCookieViewer';

/**
 * AppLayerDashboard — Main Application Layer education hub.
 * Shows concept cards for each application-layer topic with expandable detail views.
 */
export default function AppLayerDashboard() {
  const [overview, setOverview] = useState(null);
  const [activeView, setActiveView] = useState('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getAppOverview();
      setOverview(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center">
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            className="w-10 h-10 border-2 border-indigo-500/40 border-t-indigo-400 rounded-full mx-auto mb-4"
          />
          <p className="text-xs text-gray-600 font-mono">Loading Application Layer...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-900/20 border border-red-500/30 flex items-center justify-center">
            <span className="text-2xl">⚠️</span>
          </div>
          <h3 className="text-sm font-semibold text-red-400 mb-2">Failed to Load</h3>
          <p className="text-xs text-gray-500 font-mono mb-4">{error}</p>
          <button onClick={loadData} className="px-4 py-2 rounded-lg bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 text-xs font-mono hover:bg-indigo-600/30 transition-colors">
            ⟳ Retry
          </button>
        </div>
      </div>
    );
  }

  const concepts = overview?.concepts || [];
  const categories = overview?.categories || [];

  // Render active view
  const renderActiveView = () => {
    switch (activeView) {
      case 'http': return <HTTPVisualizer onBack={() => setActiveView('overview')} />;
      case 'https': return <HTTPSFlow onBack={() => setActiveView('overview')} />;
      case 'dns': return <DNSDeepDive onBack={() => setActiveView('overview')} />;
      case 'email': return <EmailProtocolViewer onBack={() => setActiveView('overview')} />;
      case 'ftp': return <FTPVisualizer onBack={() => setActiveView('overview')} />;
      case 'api': return <APICommunicationViewer onBack={() => setActiveView('overview')} />;
      case 'websocket': return <WebSocketSimulation onBack={() => setActiveView('overview')} />;
      case 'cdn': return <CDNVisualizer onBack={() => setActiveView('overview')} />;
      case 'sessions-cookies': return <SessionCookieViewer onBack={() => setActiveView('overview')} />;
      default: return null;
    }
  };

  return (
    <div className="min-h-[calc(100vh-8rem)]">
      <AnimatePresence mode="wait">
        {activeView === 'overview' ? (
          <motion.div
            key="overview"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="max-w-6xl mx-auto px-4 sm:px-6 py-8"
          >
            {/* Header */}
            <div className="mb-8">
              <motion.h1
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-2xl sm:text-3xl font-bold text-white mb-2"
              >
                💻 Application Layer
              </motion.h1>
              <p className="text-sm text-gray-500 max-w-2xl">
                The Application Layer (OSI Layer 7) is where network applications and user-facing protocols live.
                This is the layer closest to you — web browsing, email, file transfers, APIs, and real-time communication.
              </p>
            </div>

            {/* Category sections */}
            {categories.map((cat, ci) => (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: ci * 0.05 }}
                className="mb-8"
              >
                <h2 className="text-sm font-semibold text-gray-400 mb-3 flex items-center gap-2">
                  <span>{cat.icon}</span>
                  <span>{cat.title}</span>
                  <span className="text-[10px] text-gray-700 font-mono">({cat.count} topics)</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {concepts
                    .filter((c) => c.tags.some((t) => cat.id === 'web' ? ['web', 'http', 'https'].includes(t) : t === cat.id || t === cat.icon.toLowerCase()))
                    .map((concept, i) => (
                      <motion.button
                        key={concept.id}
                        onClick={() => setActiveView(concept.id)}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: ci * 0.05 + i * 0.03 }}
                        className="group text-left p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60 hover:border-indigo-500/40 hover:bg-[#0f0f2e] transition-all duration-300"
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                      >
                        <div className="flex items-start gap-3">
                          <span className="text-xl mt-0.5">{concept.icon}</span>
                          <div className="min-w-0 flex-1">
                            <h3 className="text-sm font-semibold text-white mb-0.5 group-hover:text-indigo-300 transition-colors">
                              {concept.title}
                            </h3>
                            <p className="text-[11px] text-gray-600 leading-relaxed line-clamp-2">
                              {concept.subtitle}
                            </p>
                            <div className="flex items-center gap-2 mt-2">
                              <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono ${
                                concept.difficulty === 'beginner' ? 'bg-green-900/30 text-green-400' :
                                concept.difficulty === 'intermediate' ? 'bg-yellow-900/30 text-yellow-400' :
                                'bg-red-900/30 text-red-400'
                              }`}>
                                {concept.difficulty}
                              </span>
                              <span className="text-[9px] text-gray-700 font-mono">⏱️ {concept.estimated_minutes} min</span>
                            </div>
                          </div>
                          <span className="text-gray-700 group-hover:text-indigo-400 transition-colors text-sm mt-1">→</span>
                        </div>
                      </motion.button>
                    ))}
                </div>
              </motion.div>
            ))}

            {/* Quick stats */}
            <div className="mt-8 p-3 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
              <div className="flex items-center gap-3 text-[10px] font-mono text-gray-600 flex-wrap">
                <span>💡 {concepts.length} concepts</span>
                <span className="text-gray-800">·</span>
                <span>📚 {categories.length} categories</span>
                <span className="text-gray-800">·</span>
                <span>⏱️ ~{concepts.reduce((a, c) => a + (c.estimated_minutes || 0), 0)} min total</span>
                <span className="text-gray-800">·</span>
                <span className="text-gray-700">Top layer of the OSI model</span>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            {renderActiveView()}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
