import { useState, useRef, useEffect } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Logo from '../branding/Logo';

/**
 * TopNavbar — Professional navigation bar with dropdown menus
 * and a polished glass-morphism design.
 */
const navGroups = [
  {
    label: 'Visualizers',
    icon: '🔬',
    items: [
      { to: '/analysis', label: 'Network Analysis', icon: '🔍', desc: 'DNS, TCP, TLS, Traceroute' },
      { to: '/physical-layer', label: 'Physical Layer', icon: '⚡', desc: 'Signals, cabling, bandwidth' },
      { to: '/datalink-layer', label: 'Data Link Layer', icon: '🔗', desc: 'Ethernet, MAC, switching' },
      { to: '/network-layer', label: 'Network Layer', icon: '🌐', desc: 'IPv4/IPv6, ARP, DHCP, NAT' },
      { to: '/routing-layer', label: 'Routing', icon: '🗺️', desc: 'RIP, OSPF, BGP, Dijkstra' },
      { to: '/transport-layer', label: 'Transport Layer', icon: '📦', desc: 'TCP/UDP, congestion control' },
      { to: '/app-layer', label: 'Application Layer', icon: '🌍', desc: 'HTTP, DNS, email, CDN' },
    ],
  },
  {
    label: 'Learn',
    icon: '📚',
    items: [
      { to: '/learn', label: 'Education Hub', icon: '📚', desc: 'Structured curriculum' },
      { to: '/ai-tutor', label: 'AI Tutor', icon: '🤖', desc: 'Chat, quizzes, interviews' },
      { to: '/lab', label: 'Network Lab', icon: '🔬', desc: 'Build & simulate topologies' },
    ],
  },
];

const rightLinks = [
  { to: '/showcase', label: 'Showcase', icon: '⭐' },
  { to: '/about', label: 'About', icon: 'ℹ️' },
];

export default function TopNavbar() {
  const [openDropdown, setOpenDropdown] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();

  // Close dropdown on click outside
  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setOpenDropdown(null);
  }, [location]);

  return (
    <nav className="sticky top-0 z-[200] border-b border-[#1a1a4e]/60 bg-[#060612]/85 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <NavLink to="/" className="flex-shrink-0">
            <Logo size="sm" animated showTagline={false} />
          </NavLink>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-1" ref={dropdownRef}>
            {navGroups.map((group) => (
              <div key={group.label} className="relative">
                <button
                  onClick={() => setOpenDropdown(openDropdown === group.label ? null : group.label)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200
                    ${openDropdown === group.label
                      ? 'text-indigo-300 bg-indigo-500/10'
                      : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800/30'
                    }`}
                  aria-expanded={openDropdown === group.label}
                  aria-haspopup="true"
                >
                  <span>{group.icon}</span>
                  {group.label}
                  <motion.svg
                    className="w-3 h-3"
                    animate={{ rotate: openDropdown === group.label ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                    fill="none" viewBox="0 0 24 24" stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </motion.svg>
                </button>

                <AnimatePresence>
                  {openDropdown === group.label && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.15, ease: 'easeOut' }}
                      className="absolute top-full left-0 mt-2 w-64 rounded-xl bg-[#0f0f2e]/95 backdrop-blur-xl border border-[#1a1a4e]/60 shadow-2xl shadow-black/50 overflow-hidden"
                    >
                      <div className="p-2">
                        {group.items.map((item) => (
                          <Link
                            key={item.to}
                            to={item.to}
                            className={`flex items-start gap-3 p-3 rounded-lg transition-colors ${
                              location.pathname === item.to
                                ? 'bg-indigo-500/10 text-indigo-300'
                                : 'text-gray-400 hover:bg-gray-800/30 hover:text-gray-200'
                            }`}
                            onClick={() => setOpenDropdown(null)}
                          >
                            <span className="text-lg mt-0.5">{item.icon}</span>
                            <div>
                              <div className="text-sm font-medium">{item.label}</div>
                              <div className="text-[10px] text-gray-600 mt-0.5">{item.desc}</div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}

            {/* Direct links */}
            {rightLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200 ${
                    isActive
                      ? 'text-indigo-300'
                      : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800/30'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}

            {/* Auth buttons */}
            <div className="ml-4 flex items-center gap-2">
              <Link
                to="/login"
                className="px-4 py-2 rounded-lg text-xs font-medium text-gray-400 hover:text-gray-200 hover:bg-gray-800/30 transition-all"
              >
                Log In
              </Link>
              <Link
                to="/signup"
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-gradient-to-r from-indigo-600 to-cyan-600 text-white shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30 transition-all"
              >
                Sign Up
              </Link>
            </div>
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg text-gray-400 hover:text-gray-200 hover:bg-gray-800/30 transition-all"
            aria-label="Toggle navigation menu"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden border-t border-[#1a1a4e]/40 bg-[#060612]/95 backdrop-blur-xl overflow-hidden"
          >
            <div className="px-4 py-4 space-y-2 max-h-[70vh] overflow-y-auto">
              {/* Grouped mobile items */}
              {navGroups.map((group) => (
                <div key={group.label}>
                  <div className="text-[10px] font-semibold text-gray-700 uppercase tracking-wider px-3 py-2">
                    {group.label}
                  </div>
                  {group.items.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                        location.pathname === item.to
                          ? 'text-indigo-300 bg-indigo-500/10'
                          : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/30'
                      }`}
                    >
                      <span>{item.icon}</span>
                      <span>{item.label}</span>
                    </Link>
                  ))}
                </div>
              ))}

              {/* Direct mobile links */}
              <div className="pt-2 border-t border-[#1a1a4e]/40">
                {rightLinks.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                      location.pathname === link.to
                        ? 'text-indigo-300 bg-indigo-500/10'
                        : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/30'
                    }`}
                  >
                    <span>{link.icon}</span>
                    <span>{link.label}</span>
                  </Link>
                ))}
              </div>

              {/* Mobile auth buttons */}
              <div className="flex items-center gap-3 pt-4 border-t border-[#1a1a4e]/40">
                <Link
                  to="/login"
                  className="flex-1 text-center px-4 py-2.5 rounded-lg text-sm font-medium text-gray-400 border border-gray-800/50 hover:text-gray-200 transition-all"
                >
                  Log In
                </Link>
                <Link
                  to="/signup"
                  className="flex-1 text-center px-4 py-2.5 rounded-lg text-sm font-semibold bg-gradient-to-r from-indigo-600 to-cyan-600 text-white transition-all"
                >
                  Sign Up
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
