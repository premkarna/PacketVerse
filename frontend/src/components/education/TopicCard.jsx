import { motion } from 'framer-motion';

/**
 * TopicCard — A reusable card component for displaying educational topic summaries.
 * Shows difficulty level, estimated read time, and category icon.
 */
export default function TopicCard({ topic, onSelect, index = 0 }) {
  const difficultyColors = {
    beginner: { text: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/30', label: 'Beginner' },
    intermediate: { text: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/30', label: 'Intermediate' },
    advanced: { text: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/30', label: 'Advanced' },
  };

  const diff = difficultyColors[topic.difficulty] || difficultyColors.beginner;

  return (
    <motion.button
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03, duration: 0.3 }}
      whileHover={{ y: -2, transition: { duration: 0.15 } }}
      onClick={() => onSelect?.(topic.id)}
      className="w-full text-left group"
    >
      <div className="relative p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60 hover:border-indigo-500/30 transition-all duration-300 overflow-hidden">
        {/* Hover accent */}
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        <div className="relative flex items-start gap-3">
          {/* Icon */}
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600/20 to-cyan-600/20 border border-indigo-500/20 flex items-center justify-center text-lg flex-shrink-0">
            {topic.icon || '📖'}
          </div>

          <div className="flex-1 min-w-0">
            {/* Title & tags */}
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <h3 className="text-sm font-semibold text-gray-200 group-hover:text-white transition-colors truncate">
                {topic.title}
              </h3>
              <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-medium ${diff.bg} ${diff.text} ${diff.border} border`}>
                {diff.label}
              </span>
            </div>

            {/* Subtitle */}
            {topic.subtitle && (
              <p className="text-[11px] text-gray-500 line-clamp-2 mb-2">
                {topic.subtitle}
              </p>
            )}

            {/* Meta info */}
            <div className="flex items-center gap-3 text-[10px] text-gray-600 font-mono">
              <span className="flex items-center gap-1">
                <span>⏱️</span>
                <span>{topic.estimated_read_time_minutes} min</span>
              </span>
              {topic.tags && topic.tags.length > 0 && (
                <div className="flex items-center gap-1 flex-wrap">
                  {topic.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="px-1.5 py-0.5 rounded bg-[#1a1a4e]/30 text-[8px] text-gray-600 font-mono"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Arrow */}
          <span className="text-gray-700 group-hover:text-indigo-400 transition-colors text-sm flex-shrink-0 mt-2">
            →
          </span>
        </div>
      </div>
    </motion.button>
  );
}
