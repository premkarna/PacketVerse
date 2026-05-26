import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';

/**
 * Sidebar — Professional educational sidebar with collapsible categorized navigation.
 * Displays topic categories and topics within each category.
 */
export default function Sidebar({
  categories,
  activeCategory,
  activeTopic,
  onSelectCategory,
  onSelectTopic,
  isOpen,
  onToggle,
}) {
  const [expandedCategories, setExpandedCategories] = useState({});

  const toggleCategory = (catId) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [catId]: !prev[catId],
    }));
  };

  const handleCategoryClick = (cat) => {
    onSelectCategory(cat.id);
    toggleCategory(cat.id);
  };

  const categoryIcons = {
    introduction: '🚀',
    'physical-layer': '⚡',
    'data-link-layer': '🔗',
    'network-layer': '🌐',
    'transport-layer': '📦',
    'application-layer': '💻',
    routing: '🗺️',
    security: '🔒',
    troubleshooting: '🔧',
    labs: '🧪',
    quizzes: '📝',
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onToggle}
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{
          x: isOpen ? 0 : -320,
          opacity: isOpen ? 1 : 0,
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className={`
          fixed lg:sticky top-16 lg:top-24 left-0 z-50 lg:z-10
          w-72 h-[calc(100vh-4rem)] lg:h-[calc(100vh-6rem)]
          overflow-y-auto
          bg-[#060612]/95 backdrop-blur-xl
          border-r border-[#1a1a4e]/60
          ${isOpen ? 'shadow-2xl shadow-indigo-500/5' : ''}
        `}
      >
        {/* Header */}
        <div className="sticky top-0 bg-[#060612]/95 backdrop-blur-xl z-10 p-4 border-b border-[#1a1a4e]/40">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-cyan-600 flex items-center justify-center">
              <span className="text-sm">📚</span>
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">Learn</h2>
              <p className="text-[10px] text-gray-600 font-mono">Networking Curriculum</p>
            </div>
          </div>
        </div>

        {/* Categories */}
        <nav className="p-2 space-y-0.5">
          {categories.map((cat) => {
            const isActive = activeCategory === cat.id;
            const isExpanded = expandedCategories[cat.id];
            const icon = categoryIcons[cat.id] || cat.icon || '📚';

            return (
              <div key={cat.id}>
                {/* Category header */}
                <button
                  onClick={() => handleCategoryClick(cat)}
                  className={`
                    w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left
                    transition-all duration-200 group
                    ${isActive
                      ? 'bg-indigo-600/15 text-indigo-300 border border-indigo-500/20'
                      : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800/20 border border-transparent'
                    }
                  `}
                >
                  <span className="text-base flex-shrink-0">{icon}</span>
                  <div className="flex-1 min-w-0">
                    <span className="text-xs font-medium block truncate">{cat.title}</span>
                    {cat.description && (
                      <span className="text-[9px] text-gray-600 block truncate mt-0.5">
                        {cat.description}
                      </span>
                    )}
                  </div>
                  <span className={`text-[9px] text-gray-600 font-mono transition-transform ${isExpanded ? 'rotate-90' : ''}`}>
                    ▸
                  </span>
                </button>

                {/* Topics within category */}
                <AnimatePresence>
                  {isExpanded && cat.topic_ids && cat.topic_ids.length > 0 && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="ml-4 pl-3 border-l border-[#1a1a4e]/40 space-y-0.5 my-1">
                        {cat.topic_ids.map((topicId) => {
                          const isTopicActive = activeTopic === topicId;
                          return (
                            <button
                              key={topicId}
                              onClick={() => onSelectTopic(topicId)}
                              className={`
                                w-full flex items-center gap-2 px-3 py-1.5 rounded-md text-left
                                transition-all duration-200 text-[11px]
                                ${isTopicActive
                                  ? 'bg-indigo-600/10 text-indigo-400 font-medium'
                                  : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800/10'
                                }
                              `}
                            >
                              <span className="w-1 h-1 rounded-full bg-current flex-shrink-0" />
                              <span className="truncate">{topicId.replace(/-/g, ' ')}</span>
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-[#1a1a4e]/40 mt-2">
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-gray-700 font-mono">
              {categories.length} categories
            </span>
            <span className="text-gray-800">·</span>
            <span className="text-[10px] text-gray-700 font-mono">
              {categories.reduce((acc, c) => acc + (c.topic_ids?.length || 0), 0)} topics
            </span>
          </div>
        </div>
      </motion.aside>
    </>
  );
}
