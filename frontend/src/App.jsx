import React, { Suspense, lazy, useState, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import TopNavbar from './components/layout/TopNavbar';
import Home from './pages/Home';
import Showcase from './pages/Showcase';
import Analysis from './pages/Analysis';
import About from './pages/About';
import ErrorBoundary from './components/ErrorBoundary';
import Loader from './components/Loader';
import { useOnboarding } from './hooks/useOnboarding.jsx';
import { ScrollProgress } from './utils/animationEngine.jsx';
import VersionDisplay from './components/release/VersionDisplay';
import ChangelogViewer from './components/release/ChangelogViewer';

/**
 * ─── Lazy-Loaded Route Components ────────────────────────────────────────
 *
 * All heavy dashboard, lab, AI, and auth components are lazy-loaded
 * to reduce initial bundle size and improve time-to-interactive.
 * Webpack/Vite will code-split these into separate chunks automatically.
 */
const Education = lazy(() => import('./pages/Education'));
const OnboardingFlowLazy = lazy(() => import('./components/onboarding/OnboardingFlow'));
const PhysicalLayerDashboard = lazy(() => import('./components/physical/PhysicalLayerDashboard'));
const DataLinkLayerDashboard = lazy(() => import('./components/datalink/DataLinkLayerDashboard'));
const NetworkLayerDashboard = lazy(() => import('./components/network/NetworkLayerDashboard'));
const RoutingProtocolsDashboard = lazy(() => import('./components/routing/RoutingProtocolsDashboard'));
const TransportLayerDashboard = lazy(() => import('./components/transport/TransportLayerDashboard'));
const AppLayerDashboard = lazy(() => import('./components/app-layer/AppLayerDashboard'));
const NetworkLab = lazy(() => import('./components/lab/NetworkLab'));
const AITutor = lazy(() => import('./components/ai/AITutor'));
const Login = lazy(() => import('./components/auth/Login'));
const Signup = lazy(() => import('./components/auth/Signup'));
const UserDashboard = lazy(() => import('./components/auth/UserDashboard'));
const ProgressTracker = lazy(() => import('./components/auth/ProgressTracker'));
const BookmarkPanel = lazy(() => import('./components/auth/BookmarkPanel'));
const QuizHistory = lazy(() => import('./components/auth/QuizHistory'));
const SavedLabs = lazy(() => import('./components/auth/SavedLabs'));
const UserSettings = lazy(() => import('./components/auth/UserSettings'));

/**
 * Suspense fallback with themed loading animation.
 */
function RouteFallback() {
  return (
    <div className="flex items-center justify-center min-h-[40vh]">
      <Loader message="Loading..." />
    </div>
  );
}

/**
 * Wraps a route element with ErrorBoundary + Suspense.
 * Catches rendering errors and shows loading state during lazy import.
 */
function LazyRoute({ children }) {
  return (
    <ErrorBoundary>
      <Suspense fallback={<RouteFallback />}>
        {children}
      </Suspense>
    </ErrorBoundary>
  );
}

/**
 * App — Root component with routing, layout, and code-splitting.
 * Uses AnimatePresence for smooth page transitions.
 * Wraps all routes in ErrorBoundary + Suspense for resilience.
 */
export default function App() {
  const location = useLocation();
  const [showChangelog, setShowChangelog] = useState(false);
  const onboarding = useOnboarding();

  // Start onboarding on first visit after splash
  useEffect(() => {
    if (!onboarding.completed && !localStorage.getItem('pv-splash-seen')) {
      const timer = setTimeout(() => {
        onboarding.start();
      }, 3500);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col">
        <TopNavbar />
        <main className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}
            >
              <Routes location={location}>
                <Route path="/" element={<Home />} />
                <Route path="/showcase" element={<Showcase />} />
                <Route path="/analysis" element={<Analysis />} />
                <Route path="/about" element={<About />} />

                {/* Lazy-loaded routes with error boundary + suspense */}
                <Route path="/learn" element={<LazyRoute><Education /></LazyRoute>} />
                <Route path="/physical-layer" element={<LazyRoute><PhysicalLayerDashboard /></LazyRoute>} />
                <Route path="/datalink-layer" element={<LazyRoute><DataLinkLayerDashboard /></LazyRoute>} />
                <Route path="/network-layer" element={<LazyRoute><NetworkLayerDashboard /></LazyRoute>} />
                <Route path="/routing-layer" element={<LazyRoute><RoutingProtocolsDashboard /></LazyRoute>} />
                <Route path="/transport-layer" element={<LazyRoute><TransportLayerDashboard /></LazyRoute>} />
                <Route path="/app-layer" element={<LazyRoute><AppLayerDashboard /></LazyRoute>} />
                <Route path="/lab" element={<LazyRoute><NetworkLab /></LazyRoute>} />
                <Route path="/ai-tutor" element={<LazyRoute><AITutor /></LazyRoute>} />
                <Route path="/login" element={<LazyRoute><Login /></LazyRoute>} />
                <Route path="/signup" element={<LazyRoute><Signup /></LazyRoute>} />
                <Route path="/dashboard" element={<LazyRoute><UserDashboard /></LazyRoute>} />
                <Route path="/progress" element={<LazyRoute><ProgressTracker /></LazyRoute>} />
                <Route path="/bookmarks" element={<LazyRoute><BookmarkPanel /></LazyRoute>} />
                <Route path="/quiz-history" element={<LazyRoute><QuizHistory /></LazyRoute>} />
                <Route path="/saved-labs" element={<LazyRoute><SavedLabs /></LazyRoute>} />
                <Route path="/settings" element={<LazyRoute><UserSettings /></LazyRoute>} />
              </Routes>
            </motion.div>
          </AnimatePresence>
        </main>

      {/* Onboarding */}
      <Suspense fallback={null}>
        {onboarding.isActive && (
          <OnboardingFlowLazy onboarding={onboarding} />
        )}
      </Suspense>

      {/* Changelog modal */}
      {showChangelog && (
        <div className="fixed inset-0 z-[400] flex items-center justify-center bg-[#060612]/90 backdrop-blur-md">
          <div className="relative w-full max-w-2xl max-h-[80vh] mx-4 p-6 rounded-2xl bg-[#0f0f2e]/95 border border-[#1a1a4e]/60 overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-white">Release Notes</h2>
              <button
                onClick={() => setShowChangelog(false)}
                className="p-2 rounded-lg text-gray-500 hover:text-gray-300 hover:bg-gray-800/30 transition-all"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <ChangelogViewer />
          </div>
        </div>
      )}

      {/* Global scroll progress */}
      <ScrollProgress />

      {/* Footer */}
      <footer className="border-t border-[#1a1a4e]/40 bg-[#060612]/60">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <VersionDisplay onShowChangelog={() => setShowChangelog(true)} />
            <p className="text-xs text-gray-700 font-mono">
              Educational Networking Visualizer
            </p>
          </div>
        </div>      </footer>
    </div>
    </ErrorBoundary>
  );
}
