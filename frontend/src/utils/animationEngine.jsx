import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, useAnimation, useInView } from 'framer-motion';

// =============================================================================
// PacketVerse — Animation Engine
// Reusable animation configurations, hooks, and components for consistent motion.
// =============================================================================

// ─── Variant Presets ──────────────────────────────────────────────────────

export const variants = {
  fadeInUp: {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
  },
  fadeInDown: {
    hidden: { opacity: 0, y: -30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
  },
  fadeIn: {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.4 } },
  },
  scaleIn: {
    hidden: { opacity: 0, scale: 0.9 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.4, ease: 'easeOut' } },
  },
  slideInLeft: {
    hidden: { opacity: 0, x: -40 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.5, ease: 'easeOut' } },
  },
  slideInRight: {
    hidden: { opacity: 0, x: 40 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.5, ease: 'easeOut' } },
  },
  staggerContainer: {
    hidden: {},
    visible: {
      transition: { staggerChildren: 0.08, delayChildren: 0.1 },
    },
  },
  staggerItem: {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4, ease: 'easeOut' },
    },
  },
  pageTransition: {
    initial: { opacity: 0, y: 15 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
    exit: { opacity: 0, y: -15, transition: { duration: 0.2 } },
  },
  pulse: {
    animate: {
      scale: [1, 1.05, 1],
      transition: { duration: 2, repeat: Infinity, ease: 'easeInOut' },
    },
  },
};

// ─── Staggered Animation Hook ────────────────────────────────────────────

export function useStaggerAnimation(threshold = 0.1) {
  const ref = useRef(null);
  const controls = useAnimation();
  const inView = useInView(ref, { once: true, margin: '-50px', amount: threshold });

  useEffect(() => {
    if (inView) controls.start('visible');
  }, [inView, controls]);

  return { ref, controls, variants: variants.staggerContainer };
}

// ─── Scroll Reveal Hook ──────────────────────────────────────────────────

export function useScrollReveal(options = {}) {
  const { direction = 'up', threshold = 0.1, once = true } = options;
  const ref = useRef(null);
  const controls = useAnimation();
  const inView = useInView(ref, { once, margin: '-50px', amount: threshold });

  const variantMap = {
    up: variants.fadeInUp,
    down: variants.fadeInDown,
    left: variants.slideInLeft,
    right: variants.slideInRight,
    fade: variants.fadeIn,
    scale: variants.scaleIn,
  };

  useEffect(() => {
    if (inView) controls.start('visible');
  }, [inView, controls]);

  return { ref, controls, variants: variantMap[direction] || variants.fadeInUp };
}

// ─── Animated Section Component ──────────────────────────────────────────

export function AnimatedSection({ children, className = '', direction = 'up', delay = 0, threshold = 0.1 }) {
  const { ref, controls, variants: v } = useScrollReveal({ direction, threshold });

  return (
    <motion.section
      ref={ref}
      initial="hidden"
      animate={controls}
      variants={{
        hidden: v.hidden,
        visible: {
          ...v.visible,
          transition: { ...v.visible.transition, delay },
        },
      }}
      className={className}
    >
      {children}
    </motion.section>
  );
}

// ─── Staggered Children Container ────────────────────────────────────────

export function StaggerContainer({ children, className = '', delay = 0.1, staggerDelay = 0.08 }) {
  const { ref, controls } = useStaggerAnimation();

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={controls}
      variants={{
        hidden: {},
        visible: {
          transition: { staggerChildren: staggerDelay, delayChildren: delay },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className = '' }) {
  return (
    <motion.div variants={variants.staggerItem} className={className}>
      {children}
    </motion.div>
  );
}

// ─── Typewriter Text Effect ─────────────────────────────────────────────

export function TypewriterText({ text, className = '', speed = 40, delay = 0 }) {
  const [displayed, setDisplayed] = useState('');
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => setStarted(true), delay);
    return () => clearTimeout(timeout);
  }, [delay]);

  useEffect(() => {
    if (!started) return;
    let i = 0;
    const interval = setInterval(() => {
      setDisplayed(text.slice(0, i + 1));
      i++;
      if (i >= text.length) clearInterval(interval);
    }, speed);
    return () => clearInterval(interval);
  }, [text, speed, started]);

  return (
    <span className={className}>
      {displayed}
      {displayed.length < text.length && (
        <motion.span
          animate={{ opacity: [1, 0] }}
          transition={{ duration: 0.5, repeat: Infinity }}
          className="inline-block w-[2px] h-[1em] bg-cyan-400 ml-0.5 align-middle"
        />
      )}
    </span>
  );
}

// ─── Counter Animation Hook ──────────────────────────────────────────────

export function useCountUp(end, duration = 2000, start = 0) {
  const [count, setCount] = useState(start);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const started = useRef(false);

  useEffect(() => {
    if (!inView || started.current) return;
    started.current = true;
    const range = end - start;
    const stepTime = Math.max(Math.floor(duration / range), 10);
    let current = start;
    const increment = Math.max(1, Math.floor(range / (duration / stepTime)));

    const timer = setInterval(() => {
      current += increment;
      if (current >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(current);
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [inView, end, start, duration]);

  return { count, ref };
}

// ─── Number Ticker Component ─────────────────────────────────────────────

export function NumberTicker({ end, suffix = '', prefix = '', duration = 2000, className = '' }) {
  const { count, ref } = useCountUp(end, duration);

  return (
    <span ref={ref} className={className}>
      {prefix}{count}{suffix}
    </span>
  );
}

// ─── Packet Flow Animation ───────────────────────────────────────────────

export function PacketFlowAnimation({ className = '', color = '#22d3ee', count = 4 }) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-transparent" />
      {Array.from({ length: count }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute top-1/2 -translate-y-1/2 w-2 h-2 rounded-full"
          style={{ background: color, boxShadow: `0 0 8px ${color}` }}
          animate={{
            left: ['-10%', '110%'],
            opacity: [0, 1, 1, 0],
          }}
          transition={{
            duration: 2 + i * 0.3,
            repeat: Infinity,
            delay: i * 0.6,
            ease: 'linear',
          }}
        />
      ))}
    </div>
  );
}

// ─── Network Grid Background ─────────────────────────────────────────────

export function NetworkGridBackground({ className = '' }) {
  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(rgba(99, 102, 241, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(99, 102, 241, 0.03) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }}
      />
      {/* Animated connection nodes */}
      {[
        { top: '15%', left: '10%', delay: 0 },
        { top: '25%', left: '60%', delay: 1 },
        { top: '50%', left: '30%', delay: 2 },
        { top: '70%', left: '70%', delay: 0.5 },
        { top: '85%', left: '20%', delay: 1.5 },
        { top: '40%', left: '80%', delay: 2.5 },
        { top: '10%', left: '85%', delay: 0.8 },
        { top: '65%', left: '45%', delay: 1.8 },
      ].map((node, i) => (
        <motion.div
          key={i}
          className="absolute w-1.5 h-1.5 rounded-full"
          style={{
            top: node.top,
            left: node.left,
            background: '#6366f1',
            boxShadow: '0 0 10px rgba(99, 102, 241, 0.6)',
          }}
          animate={{
            opacity: [0.3, 1, 0.3],
            scale: [1, 1.5, 1],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            delay: node.delay,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}

// ─── Animated Packet Path ────────────────────────────────────────────────

export function PacketPath({ className = '' }) {
  return (
    <div className={`relative ${className}`}>
      <svg className="w-full h-full" viewBox="0 0 400 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="pathGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#6366f1" stopOpacity="0.1" />
            <stop offset="50%" stopColor="#22d3ee" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#6366f1" stopOpacity="0.1" />
          </linearGradient>
        </defs>
        <path
          d="M10 50 Q100 10, 200 50 T390 50"
          stroke="url(#pathGrad)"
          strokeWidth="1.5"
          fill="none"
        />
        {[0, 1, 2, 3, 4].map((i) => (
          <motion.circle
            key={i}
            r="3"
            fill="#22d3ee"
            filter="url(#glow)"
            animate={{
              offsetDistance: ['0%', '100%'],
              opacity: [0, 1, 1, 0],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              delay: i * 0.5,
              ease: 'linear',
            }}
            style={{ offsetPath: 'path(M 10 50 Q 100 10, 200 50 T 390 50)' }}
          />
        ))}
      </svg>
    </div>
  );
}

// ─── Skeleton Loader ─────────────────────────────────────────────────────

export function Skeleton({ className = '', variant = 'text' }) {
  const variants = {
    text: 'h-4 w-full rounded',
    title: 'h-6 w-3/4 rounded',
    avatar: 'h-12 w-12 rounded-full',
    card: 'h-32 w-full rounded-xl',
    button: 'h-10 w-24 rounded-lg',
    chip: 'h-6 w-16 rounded-full',
  };

  return (
    <div
      className={`bg-gray-800/50 animate-pulse ${variants[variant] || variants.text} ${className}`}
      aria-hidden="true"
    />
  );
}

export function CardSkeleton({ lines = 3 }) {
  return (
    <div className="pv-card p-5 space-y-3" aria-hidden="true">
      <Skeleton variant="title" />
      <div className="space-y-2">
        {Array.from({ length: lines }).map((_, i) => (
          <Skeleton key={i} variant="text" className="opacity-70" />
        ))}
      </div>
      <Skeleton variant="button" className="mt-2" />
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-6" aria-hidden="true">
      <Skeleton variant="title" className="h-10" />
      <Skeleton variant="text" className="w-2/3" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
        {Array.from({ length: 6 }).map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

// ─── Scroll Progress Indicator ──────────────────────────────────────────

export function ScrollProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? (scrollTop / docHeight) * 100 : 0);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <motion.div
      className="fixed top-0 left-0 right-0 h-[2px] z-[999] bg-gradient-to-r from-indigo-500 via-cyan-400 to-violet-500"
      style={{ width: `${progress}%`, transformOrigin: '0% 50%' }}
    />
  );
}

// ─── Particle Background ─────────────────────────────────────────────────

export function ParticleBackground({ count = 30, className = '' }) {
  const particles = useRef([]);

  if (particles.current.length === 0) {
    particles.current = Array.from({ length: count }, () => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 3 + 1,
      duration: Math.random() * 10 + 10,
      delay: Math.random() * 5,
    }));
  }

  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      {particles.current.map((p, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full bg-indigo-500/20"
          style={{
            width: p.size,
            height: p.size,
            left: `${p.x}%`,
            top: `${p.y}%`,
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [0.2, 0.6, 0.2],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            delay: p.delay,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}

// ─── Floating Icon Set ───────────────────────────────────────────────────

export function FloatingIcons({ className = '' }) {
  const icons = [
    { icon: '🌐', top: '10%', left: '5%', delay: 0 },
    { icon: '🔒', top: '20%', right: '10%', delay: 1 },
    { icon: '📦', top: '60%', left: '8%', delay: 2 },
    { icon: '🛡️', top: '75%', right: '5%', delay: 0.5 },
    { icon: '⚡', top: '40%', left: '3%', delay: 1.5 },
    { icon: '🤝', top: '30%', right: '5%', delay: 2.5 },
    { icon: '🗺️', top: '85%', left: '15%', delay: 0.8 },
    { icon: '🔍', top: '50%', right: '8%', delay: 1.8 },
  ];

  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      {icons.map((item, i) => (
        <motion.div
          key={i}
          className="absolute text-xl sm:text-2xl opacity-20"
          style={{ top: item.top, left: item.left, right: item.right }}
          animate={{
            y: [0, -15, 0],
            opacity: [0.1, 0.3, 0.1],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            delay: item.delay,
            ease: 'easeInOut',
          }}
        >
          {item.icon}
        </motion.div>
      ))}
    </div>
  );
}
