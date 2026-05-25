/**
 * PacketVerse — Framer Motion Animation Variants
 * Reusable animation configurations for consistent motion design.
 */

export const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};

export const fadeIn = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.4 } },
};

export const staggerContainer = {
  animate: {
    transition: { staggerChildren: 0.1, delayChildren: 0.1 },
  },
};

export const scaleIn = {
  initial: { opacity: 0, scale: 0.9 },
  animate: { opacity: 1, scale: 1, transition: { duration: 0.3, ease: 'easeOut' } },
};

export const slideInLeft = {
  initial: { opacity: 0, x: -30 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.4, ease: 'easeOut' } },
};

export const slideInRight = {
  initial: { opacity: 0, x: 30 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.4, ease: 'easeOut' } },
};

/**
 * Step card animation variant — each step animates in sequence.
 */
export const stepCard = (index) => ({
  initial: { opacity: 0, y: 40, scale: 0.95 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.4, delay: index * 0.15, ease: 'easeOut' },
  },
});

/**
 * Connector line animation — reveals from top to bottom.
 */
export const connectorLine = {
  initial: { scaleY: 0, opacity: 0 },
  animate: {
    scaleY: 1,
    opacity: 1,
    transition: { duration: 0.3, ease: 'easeOut' },
  },
};

/**
 * Packet dot animation — moves along the connector line.
 */
export const packetDot = {
  initial: { y: -10, opacity: 0 },
  animate: {
    y: 30,
    opacity: [0, 1, 1, 0],
    transition: { duration: 1.5, repeat: Infinity, ease: 'linear' },
  },
};

/**
 * Glow pulse animation for active elements.
 */
export const glowPulse = {
  animate: {
    boxShadow: [
      '0 0 20px rgba(99, 102, 241, 0.1)',
      '0 0 40px rgba(99, 102, 241, 0.3)',
      '0 0 20px rgba(99, 102, 241, 0.1)',
    ],
    transition: { duration: 2, repeat: Infinity, ease: 'easeInOut' },
  },
};

/**
 * Loading spinner rotation.
 */
export const spin = {
  animate: {
    rotate: 360,
    transition: { duration: 1, repeat: Infinity, ease: 'linear' },
  },
};

/**
 * Hover scale effect for interactive cards.
 */
export const hoverScale = {
  whileHover: { scale: 1.02, transition: { duration: 0.2 } },
  whileTap: { scale: 0.98 },
};

/**
 * Page transition wrapper.
 */
export const pageTransition = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
  exit: { opacity: 0, y: -20, transition: { duration: 0.2 } },
};
