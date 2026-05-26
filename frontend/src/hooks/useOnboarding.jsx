import { useState, useCallback, useEffect, useRef } from 'react';

/**
 * useOnboarding — Manages product tour state, steps, and progress.
 * Provides a complete onboarding flow for first-time users.
 */

const defaultSteps = [
  {
    id: 'welcome',
    title: 'Welcome to PacketVerse 🚀',
    content: 'Your interactive guide to understanding the internet. Let\'s take a quick tour of what you can do!',
    target: null,
    position: 'center',
  },
  {
    id: 'visualizers',
    title: 'Network Visualizers',
    content: 'Explore how the internet works with interactive DNS, TCP, TLS, and traceroute visualizations. Enter any URL and watch the data flow.',
    target: '[data-tour="visualizers"]',
    position: 'bottom',
  },
  {
    id: 'layers',
    title: 'OSI Layer Dashboards',
    content: 'Dive deep into each of the 7 OSI layers — from physical signals to application protocols. Each layer has its own interactive dashboard.',
    target: '[data-tour="layers"]',
    position: 'bottom',
  },
  {
    id: 'labs',
    title: 'Network Lab',
    content: 'Build your own network topologies with routers, switches, PCs, and firewalls. Run simulations and inspect packets in real-time.',
    target: '[data-tour="labs"]',
    position: 'bottom',
  },
  {
    id: 'ai-tutor',
    title: 'AI Tutor',
    content: 'Get smart explanations at any level — from beginner to interview prep. Take adaptive quizzes, practice interviews, and troubleshoot scenarios.',
    target: '[data-tour="ai"]',
    position: 'bottom',
  },
  {
    id: 'learn',
    title: 'Education Hub',
    content: 'Follow a structured curriculum covering all networking fundamentals. Track your progress and build your knowledge layer by layer.',
    target: '[data-tour="learn"]',
    position: 'bottom',
  },
  {
    id: 'complete',
    title: 'You\'re Ready! 🎉',
    content: 'Start by entering a URL in the Network Visualizer, or explore any of the dashboards above. The entire internet is yours to explore!',
    target: null,
    position: 'center',
  },
];

export function useOnboarding(customSteps = null) {
  const steps = customSteps || defaultSteps;
  const [isActive, setIsActive] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [completed, setCompleted] = useState(() => {
    return localStorage.getItem('pv-onboarding-completed') === 'true';
  });
  const [tooltipStyle, setTooltipStyle] = useState({});
  const targetRef = useRef(null);

  const start = useCallback(() => {
    setCurrentStep(0);
    setIsActive(true);
    setCompleted(false);
  }, []);

  const end = useCallback(() => {
    setIsActive(false);
    setCompleted(true);
    localStorage.setItem('pv-onboarding-completed', 'true');
  }, []);

  const next = useCallback(() => {
    if (currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      end();
    }
  }, [currentStep, steps.length, end]);

  const prev = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  }, [currentStep]);

  const goTo = useCallback((stepIndex) => {
    if (stepIndex >= 0 && stepIndex < steps.length) {
      setCurrentStep(stepIndex);
    }
  }, [steps.length]);

  const reset = useCallback(() => {
    setIsActive(false);
    setCurrentStep(0);
    setCompleted(false);
    localStorage.removeItem('pv-onboarding-completed');
  }, []);

  const skip = useCallback(() => {
    end();
  }, [end]);

  // Calculate tooltip position
  useEffect(() => {
    if (!isActive) return;

    const step = steps[currentStep];
    if (!step || !step.target) {
      setTooltipStyle({
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
      });
      return;
    }

    const timer = setTimeout(() => {
      const target = document.querySelector(step.target);
      if (target) {
        const rect = target.getBoundingClientRect();
        targetRef.current = target;

        switch (step.position) {
          case 'top':
            setTooltipStyle({
              position: 'fixed',
              bottom: `${window.innerHeight - rect.top + 12}px`,
              left: `${rect.left + rect.width / 2}px`,
              transform: 'translateX(-50%)',
            });
            break;
          case 'bottom':
            setTooltipStyle({
              position: 'fixed',
              top: `${rect.bottom + 12}px`,
              left: `${rect.left + rect.width / 2}px`,
              transform: 'translateX(-50%)',
            });
            break;
          case 'left':
            setTooltipStyle({
              position: 'fixed',
              top: `${rect.top + rect.height / 2}px`,
              right: `${window.innerWidth - rect.left + 12}px`,
              transform: 'translateY(-50%)',
            });
            break;
          case 'right':
            setTooltipStyle({
              position: 'fixed',
              top: `${rect.top + rect.height / 2}px`,
              left: `${rect.right + 12}px`,
              transform: 'translateY(-50%)',
            });
            break;
          default:
            setTooltipStyle({
              position: 'fixed',
              top: `${rect.bottom + 12}px`,
              left: `${rect.left + rect.width / 2}px`,
              transform: 'translateX(-50%)',
            });
        }
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [isActive, currentStep, steps]);

  return {
    steps,
    isActive,
    currentStep,
    completed,
    tooltipStyle,
    currentStepData: steps[currentStep],
    progress: ((currentStep + 1) / steps.length) * 100,
    start,
    end,
    next,
    prev,
    goTo,
    reset,
    skip,
  };
}

// ─── Onboarding Provider Context ─────────────────────────────────────────

import { createContext, useContext } from 'react';

const OnboardingContext = createContext(null);

export function OnboardingProvider({ children, value }) {
  return (
    <OnboardingContext.Provider value={value}>
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboardingContext() {
  const context = useContext(OnboardingContext);
  if (!context) {
    throw new Error('useOnboardingContext must be used within OnboardingProvider');
  }
  return context;
}
