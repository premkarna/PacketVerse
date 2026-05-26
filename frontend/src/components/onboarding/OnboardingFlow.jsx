import { motion, AnimatePresence } from 'framer-motion';

/**
 * OnboardingFlow — Full onboarding overlay system.
 * Renders tooltip cards that guide users through the platform.
 */
export default function OnboardingFlow({ onboarding, onRequestSkip }) {
  const {
    isActive,
    currentStepData,
    currentStep,
    steps,
    progress,
    tooltipStyle,
    next,
    prev,
    skip,
    completed,
  } = onboarding;

  // Don't render if completed
  if (completed) return null;

  return (
    <AnimatePresence>
      {isActive && (
        <>
          {/* Backdrop overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[400] bg-black/60 backdrop-blur-sm"
            onClick={skip}
          />

          {/* Tooltip card */}
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -10 }}
            transition={{ duration: 0.2 }}
            className="fixed z-[500] w-80"
            style={tooltipStyle}
          >
            <div className="pv-glass-intense rounded-xl p-5 shadow-2xl shadow-black/50">
              {/* Step indicator */}
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-mono text-gray-600">
                  Step {currentStep + 1} of {steps.length}
                </span>
                <button
                  onClick={skip}
                  className="text-gray-600 hover:text-gray-400 transition-colors"
                  aria-label="Skip tour"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Progress bar */}
              <div className="w-full h-1 rounded-full bg-gray-800 mb-4">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>

              {/* Content */}
              <h3 className="text-sm font-bold text-white mb-2">
                {currentStepData.title}
              </h3>
              <p className="text-xs text-gray-500 leading-relaxed mb-5">
                {currentStepData.content}
              </p>

              {/* Navigation buttons */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {currentStep > 0 && (
                    <button
                      onClick={prev}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium text-gray-400 hover:text-gray-200 hover:bg-gray-800/30 transition-all"
                    >
                      Back
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={skip}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium text-gray-600 hover:text-gray-400 transition-all"
                  >
                    Skip
                  </button>

                  {currentStep < steps.length - 1 ? (
                    <button
                      onClick={next}
                      className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-indigo-600 to-cyan-600 text-white shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30 transition-all"
                    >
                      Next
                    </button>
                  ) : (
                    <button
                      onClick={skip}
                      className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg shadow-green-500/20 hover:shadow-green-500/30 transition-all"
                    >
                      Get Started!
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
