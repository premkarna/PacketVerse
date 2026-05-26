import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { searchTopics } from '../../services/educationApi';

/**
 * SearchBar — Global search for educational topics with auto-suggestions.
 * Shows search results as the user types with keyboard navigation support.
 */
export default function SearchBar({ onSelectTopic, placeholder = 'Search topics...' }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef(null);
  const resultsRef = useRef(null);
  const debounceRef = useRef(null);

  const handleSearch = useCallback(async (q) => {
    if (!q.trim()) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    setIsLoading(true);
    try {
      const data = await searchTopics(q);
      setResults(data.results || []);
      setIsOpen(true);
      setSelectedIndex(-1);
    } catch {
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleChange = (e) => {
    const value = e.target.value;
    setQuery(value);

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => handleSearch(value), 300);
  };

  const handleSelect = (result) => {
    setQuery('');
    setResults([]);
    setIsOpen(false);
    onSelectTopic?.(result.topic_id);
  };

  const handleKeyDown = (e) => {
    if (!isOpen) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex((prev) => Math.min(prev + 1, results.length - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex((prev) => Math.max(prev - 1, -1));
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && results[selectedIndex]) {
          handleSelect(results[selectedIndex]);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        inputRef.current?.blur();
        break;
    }
  };

  // Scroll selected result into view
  useEffect(() => {
    if (selectedIndex >= 0 && resultsRef.current) {
      const items = resultsRef.current.querySelectorAll('[data-result-index]');
      items[selectedIndex]?.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex]);

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (inputRef.current && !inputRef.current.parentElement.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const difficultyColors = {
    beginner: 'text-green-400',
    intermediate: 'text-amber-400',
    advanced: 'text-red-400',
  };

  return (
    <div className="relative w-full max-w-lg">
      {/* Search input */}
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600 text-sm">
          🔍
        </span>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onFocus={() => results.length > 0 && setIsOpen(true)}
          placeholder={placeholder}
          className="w-full pl-9 pr-10 py-2.5 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60
                     text-xs text-gray-300 placeholder:text-gray-700 font-mono
                     focus:outline-none focus:border-indigo-500/40 focus:shadow-[0_0_20px_rgba(99,102,241,0.08)]
                     transition-all duration-200"
        />
        {isLoading && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2">
            <motion.span
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="inline-block text-sm text-gray-600"
            >
              ⟳
            </motion.span>
          </span>
        )}
        {query && !isLoading && (
          <button
            onClick={() => {
              setQuery('');
              setResults([]);
              setIsOpen(false);
              inputRef.current?.focus();
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-700 hover:text-gray-500 transition-colors text-xs"
          >
            ✕
          </button>
        )}
      </div>

      {/* Results dropdown */}
      <AnimatePresence>
        {isOpen && results.length > 0 && (
          <motion.div
            ref={resultsRef}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full mt-2 left-0 right-0 z-50
                       max-h-80 overflow-y-auto rounded-xl
                       bg-[#0a0a1a] border border-[#1a1a4e]/60
                       shadow-2xl shadow-indigo-500/5"
          >
            {/* Results count */}
            <div className="sticky top-0 bg-[#0a0a1a] border-b border-[#1a1a4e]/40 px-4 py-2">
              <span className="text-[9px] font-mono text-gray-600">
                {results.length} result{results.length !== 1 ? 's' : ''}
              </span>
            </div>

            {results.map((result, i) => (
              <button
                key={`${result.topic_id}-${i}`}
                data-result-index={i}
                onClick={() => handleSelect(result)}
                className={`
                  w-full flex items-start gap-3 px-4 py-3 text-left
                  transition-all duration-150
                  ${selectedIndex === i
                    ? 'bg-indigo-600/10 border-l-2 border-indigo-500'
                    : 'hover:bg-gray-800/20 border-l-2 border-transparent'
                  }
                `}
              >
                <span className="text-base flex-shrink-0 mt-0.5">{result.icon || '📖'}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-medium text-gray-200 truncate">{result.topic_title}</span>
                    {result.difficulty && (
                      <span className={`text-[8px] font-mono ${difficultyColors[result.difficulty] || 'text-gray-600'}`}>
                        {result.difficulty}
                      </span>
                    )}
                  </div>
                  {result.section_title && (
                    <span className="text-[9px] text-gray-600 block mt-0.5">
                      in <span className="text-gray-500">{result.section_title}</span>
                    </span>
                  )}
                  {result.snippet && (
                    <p className="text-[9px] text-gray-600 mt-1 line-clamp-2 font-mono leading-relaxed">
                      {result.snippet}
                    </p>
                  )}
                </div>
                <span className="text-[9px] text-gray-700 font-mono flex-shrink-0 mt-1">
                  {result.relevance_score?.toFixed(1)}
                </span>
              </button>
            ))}
          </motion.div>
        )}

        {/* No results */}
        {isOpen && query && !isLoading && results.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute top-full mt-2 left-0 right-0 z-50
                       p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60"
          >
            <p className="text-xs text-gray-600 text-center font-mono">
              No topics found for "{query}"
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
