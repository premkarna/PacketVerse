import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';

/**
 * UrlInput — Animated URL/domain input with validation and submit.
 * Handles Enter key submission and shows validation feedback.
 */
export default function UrlInput({ onSubmit, isLoading }) {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const validateUrl = useCallback((value) => {
    const trimmed = value.trim();
    if (!trimmed) return 'Please enter a domain or URL';
    // Basic validation: must have at least a dot and TLD
    const domainRegex = /^([a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/;
    const urlRegex = /^(https?:\/\/)?([a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}/;
    if (!urlRegex.test(trimmed) && !domainRegex.test(trimmed)) {
      return 'Enter a valid domain (e.g., google.com)';
    }
    return '';
  }, []);

  const handleSubmit = useCallback((e) => {
    e?.preventDefault();
    const validationError = validateUrl(url);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    const trimmed = url.trim();
    // If no protocol, add https:// for display but send raw domain to API
    const formattedUrl = trimmed.startsWith('http://') || trimmed.startsWith('https://')
      ? trimmed
      : `https://${trimmed}`;
    onSubmit(formattedUrl, trimmed);
  }, [url, onSubmit, validateUrl]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter' && !isLoading) {
      handleSubmit();
    }
  }, [handleSubmit, isLoading]);

  return (
    <div className="w-full max-w-3xl mx-auto">
      <form onSubmit={handleSubmit} className="relative">
        {/* Glow effect behind input */}
        {isFocused && (
          <motion.div
            className="absolute -inset-1 rounded-2xl opacity-50 blur-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            style={{
              background: 'linear-gradient(135deg, #6366f1, #22d3ee, #8b5cf6)',
            }}
          />
        )}

        <div className="relative flex items-center">
          {/* Input */}
          <div
            className={`
              relative flex-1 flex items-center rounded-xl border transition-all duration-300
              ${isFocused
                ? 'border-indigo-500/60 bg-[#0a0a1a] shadow-[0_0_30px_rgba(99,102,241,0.15)]'
                : 'border-[#1a1a4e]/60 bg-[#0f0f2e]/80 hover:border-indigo-500/30'
              }
              ${error ? 'border-red-500/50' : ''}
            `}
          >
            {/* Protocol badge */}
            <div className="flex-shrink-0 pl-4 pr-2">
              <span className="protocol-tag text-[10px]">
                https://
              </span>
            </div>

            <input
              type="text"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (error) setError('');
              }}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              onKeyDown={handleKeyDown}
              placeholder="google.com"
              disabled={isLoading}
              className="
                flex-1 bg-transparent py-4 pr-4 text-sm sm:text-base
                text-gray-100 placeholder-gray-600
                font-mono outline-none
                disabled:opacity-50 disabled:cursor-not-allowed
              "
              autoComplete="off"
              spellCheck={false}
            />

            {/* Clear button */}
            {url && !isLoading && (
              <button
                type="button"
                onClick={() => { setUrl(''); setError(''); }}
                className="flex-shrink-0 p-2 mr-1 text-gray-600 hover:text-gray-300 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}

            {/* Submit button */}
            <motion.button
              type="submit"
              disabled={isLoading || !url.trim()}
              whileHover={!isLoading && url.trim() ? { scale: 1.02 } : {}}
              whileTap={!isLoading && url.trim() ? { scale: 0.98 } : {}}
              className={`
                flex-shrink-0 mr-2 px-4 py-2 rounded-lg text-sm font-medium
                transition-all duration-200
                ${isLoading || !url.trim()
                  ? 'bg-gray-800/50 text-gray-600 cursor-not-allowed'
                  : 'bg-gradient-to-r from-indigo-600 to-cyan-600 text-white shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/40'
                }
              `}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Resolving
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  Trace
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </span>
              )}
            </motion.button>
          </div>
        </div>

        {/* Error message */}
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-2 text-xs text-red-400 font-mono pl-2"
          >
            ⚠ {error}
          </motion.p>
        )}
      </form>

      {/* Quick example domains */}
      <div className="flex flex-wrap gap-2 mt-4">
        <span className="text-xs text-gray-600 mr-1 self-center">Try:</span>
        {['google.com', 'github.com', 'cloudflare.com', 'stackoverflow.com'].map((example) => (
          <button
            key={example}
            onClick={() => {
              setUrl(example);
              setError('');
            }}
            disabled={isLoading}
            className="px-2.5 py-1 rounded-md text-xs font-mono text-gray-500 bg-[#0f0f2e]/50 border border-[#1a1a4e]/40 hover:border-indigo-500/40 hover:text-indigo-400 transition-all disabled:opacity-30"
          >
            {example}
          </button>
        ))}
      </div>
    </div>
  );
}
