import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

/**
 * VersionDisplay — Displays PacketVerse version and build information.
 * Fetches version metadata from the backend API or shows static info.
 */
const VERSION_INFO = {
  version: '1.0.0',
  buildDate: '2025-05-26',
  buildType: 'stable',
  environment: process.env.NODE_ENV || 'development',
  apiVersion: '/api/v1',
  framework: 'FastAPI + React',
};

export default function VersionDisplay({ className = '', showDetails = false, onShowChangelog }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex items-center gap-2 ${className}`}
    >
      {/* Version badge */}
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-indigo-500/5 border border-indigo-500/10">
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          <span className="text-[11px] font-mono text-indigo-400/80 font-medium">
            v{VERSION_INFO.version}
          </span>
        </div>

        {onShowChangelog && (
          <button
            onClick={onShowChangelog}
            className="ml-1.5 text-[10px] font-mono text-gray-600 hover:text-indigo-400 transition-colors"
            title="View changelog"
          >
            changelog
          </button>
        )}
      </div>

      {/* Detailed info (when expanded) */}
      {showDetails && (
        <motion.div
          initial={{ opacity: 0, width: 0 }}
          animate={{ opacity: 1, width: 'auto' }}
          className="flex items-center gap-3 text-[10px] font-mono text-gray-700"
        >
          <span className="w-1 h-1 rounded-full bg-gray-800" />
          <span>Build: {VERSION_INFO.buildDate}</span>
          <span className="w-1 h-1 rounded-full bg-gray-800" />
          <span className={`px-1.5 py-0.5 rounded ${
            VERSION_INFO.buildType === 'stable' ? 'bg-green-500/10 text-green-400/60' : 'bg-amber-500/10 text-amber-400/60'
          }`}>
            {VERSION_INFO.buildType}
          </span>
          <span className="w-1 h-1 rounded-full bg-gray-800" />
          <span>{VERSION_INFO.environment}</span>
        </motion.div>
      )}
    </motion.div>
  );
}
