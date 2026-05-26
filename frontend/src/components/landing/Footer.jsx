import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Logo from '../branding/Logo';

/**
 * Footer — Professional landing page footer with links, social, and branding.
 */
const footerLinks = {
  platform: [
    { label: 'Network Analysis', to: '/analysis' },
    { label: 'Interactive Lab', to: '/lab' },
    { label: 'AI Tutor', to: '/ai-tutor' },
    { label: 'Education Hub', to: '/learn' },
    { label: 'Physical Layer', to: '/physical-layer' },
    { label: 'Data Link Layer', to: '/datalink-layer' },
    { label: 'Network Layer', to: '/network-layer' },
    { label: 'Routing Protocols', to: '/routing-layer' },
    { label: 'Transport Layer', to: '/transport-layer' },
    { label: 'Application Layer', to: '/app-layer' },
  ],
  resources: [
    { label: 'About PacketVerse', to: '/about' },
    { label: 'Documentation', to: '/about' },
    { label: 'API Reference', to: '/about' },
    { label: 'Release Notes', to: '/about' },
    { label: 'GitHub Repository', to: '#', external: true },
  ],
  account: [
    { label: 'Log In', to: '/login' },
    { label: 'Sign Up', to: '/signup' },
    { label: 'Dashboard', to: '/dashboard' },
    { label: 'Progress Tracker', to: '/progress' },
    { label: 'Settings', to: '/settings' },
  ],
};

export default function Footer() {
  return (
    <footer className="relative border-t border-[#1a1a4e]/40 bg-[#060612]/80">
      {/* Subtle top gradient */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        {/* Main footer grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
          {/* Brand column */}
          <div className="lg:col-span-1">
            <Logo size="md" animated showTagline />
            <p className="text-xs text-gray-600 leading-relaxed mt-4 max-w-xs">
              An interactive network visualizer and educational simulation platform. 
              Understand how the internet works — visually.
            </p>
            <div className="flex items-center gap-3 mt-6">
              {['GitHub', 'Twitter', 'LinkedIn'].map((platform) => (
                <Link
                  key={platform}
                  to="#"
                  className="w-8 h-8 rounded-lg bg-gray-900/50 border border-gray-800/50 flex items-center justify-center text-xs text-gray-600 hover:text-gray-300 hover:border-indigo-500/30 transition-all"
                  aria-label={platform}
                >
                  {platform[0]}
                </Link>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">
                {category}
              </h4>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-xs text-gray-600 hover:text-gray-300 transition-colors"
                      target={link.external ? '_blank' : undefined}
                      rel={link.external ? 'noopener noreferrer' : undefined}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-[#1a1a4e]/40 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[11px] text-gray-700 font-mono">
            © {new Date().getFullYear()} PacketVerse. Open-source under MIT License.
          </p>
          <div className="flex items-center gap-4 text-[11px] text-gray-700 font-mono">
            <Link to="/about" className="hover:text-gray-500 transition-colors">Privacy</Link>
            <span className="w-1 h-1 rounded-full bg-gray-800" />
            <Link to="/about" className="hover:text-gray-500 transition-colors">Terms</Link>
            <span className="w-1 h-1 rounded-full bg-gray-800" />
            <span>
              v1.0.0
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
