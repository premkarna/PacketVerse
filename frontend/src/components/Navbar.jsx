import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';

/**
 * Navbar — Glass-morphism navigation bar with active route highlighting.
 */
export default function Navbar() {
  const links = [
    { to: '/', label: 'Home', icon: '🏠' },
    { to: '/analysis', label: 'Analysis', icon: '🔬' },
    { to: '/learn', label: 'Learn', icon: '📚' },
    { to: '/physical-layer', label: 'Physical', icon: '⚡' },
    { to: '/datalink-layer', label: 'Data Link', icon: '🔗' },
    { to: '/network-layer', label: 'Network', icon: '🌐' },
    { to: '/routing-layer', label: 'Routing', icon: '🗺️' },
    { to: '/transport-layer', label: 'Transport', icon: '📦' },
    { to: '/app-layer', label: 'Application', icon: '🌍' },
    { to: '/lab', label: 'Network Lab', icon: '🔬' },
    { to: '/ai-tutor', label: 'AI Tutor', icon: '🤖' },
    { to: '/login', label: 'Login', icon: '🔑' },
    { to: '/signup', label: 'Sign Up', icon: '📝' },
    { to: '/about', label: 'About', icon: 'ℹ️' },
  ];

  return (
    <nav className="sticky top-0 z-50 border-b border-[#1a1a4e]/60 bg-[#060612]/80 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <NavLink to="/" className="flex items-center gap-3 group">
            <motion.div
              className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-cyan-600 flex items-center justify-center shadow-lg shadow-indigo-500/20"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span className="text-lg">🌐</span>
            </motion.div>
            <div className="hidden sm:block">
              <h1 className="text-base font-bold text-white tracking-tight">
                Packet<span className="text-cyan-400">Verse</span>
              </h1>
              <p className="text-[10px] text-gray-600 font-mono -mt-0.5">Network Visualizer</p>
            </div>
          </NavLink>

          {/* Navigation links */}
          <div className="flex items-center gap-1">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) => `
                  relative px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200
                  ${isActive
                    ? 'text-indigo-300'
                    : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800/30'
                  }
                `}
              >
                {({ isActive }) => (
                  <>
                    <span className="mr-1.5">{link.icon}</span>
                    {link.label}
                    {isActive && (
                      <motion.div
                        layoutId="nav-indicator"
                        className="absolute -bottom-0.5 left-2 right-2 h-0.5 bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full"
                        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}
