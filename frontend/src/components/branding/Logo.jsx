import { motion } from 'framer-motion';

/**
 * PacketVerse — Logo Component
 * Professional logo with animated and static variants.
 * Supports different sizes and showTagline options.
 */
export default function Logo({ size = 'md', animated = false, showTagline = true, className = '' }) {
  const sizes = {
    sm: { icon: 'w-7 h-7', text: 'text-sm', tagline: 'text-[9px]', iconText: 'text-sm' },
    md: { icon: 'w-9 h-9', text: 'text-base', tagline: 'text-[10px]', iconText: 'text-lg' },
    lg: { icon: 'w-12 h-12', text: 'text-xl', tagline: 'text-xs', iconText: 'text-2xl' },
    xl: { icon: 'w-16 h-16', text: 'text-2xl', tagline: 'text-sm', iconText: 'text-3xl' },
  };

  const s = sizes[size] || sizes.md;

  const iconContent = (
    <div
      className={`${s.icon} rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-cyan-600 flex items-center justify-center shadow-lg shadow-indigo-500/25 ring-1 ring-white/10`}
    >
      <span className={s.iconText}>🌐</span>
    </div>
  );

  return (
    <div className={`flex items-center gap-3 group ${className}`}>
      {animated ? (
        <motion.div
          whileHover={{ scale: 1.05, rotate: [0, -3, 3, 0] }}
          transition={{ duration: 0.4 }}
        >
          {iconContent}
        </motion.div>
      ) : (
        iconContent
      )}

      <div className="flex flex-col">
        <h1 className={`${s.text} font-bold text-white tracking-tight leading-none`}>
          Packet<span className="text-cyan-400">Verse</span>
        </h1>
        {showTagline && (
          <p className={`${s.tagline} text-gray-600 font-mono -mt-0.5`}>
            Network Visualizer & Educational Platform
          </p>
        )}
      </div>
    </div>
  );
}
