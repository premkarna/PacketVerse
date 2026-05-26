import { motion } from 'framer-motion';
import { ScrollProgress } from '../utils/animationEngine';
import HeroSection from '../components/landing/HeroSection';
import FeaturesShowcase from '../components/landing/FeaturesShowcase';
import ArchitectureOverview from '../components/landing/ArchitectureOverview';
import Footer from '../components/landing/Footer';

/**
 * Home — Professional Landing Page
 *
 * A world-class entry point for PacketVerse that showcases:
 * - Animated hero with networking visualization
 * - Feature highlights across all platform capabilities
 * - Architecture overview and tech stack
 * - Professional footer with links and branding
 */
export default function Home() {
  return (
    <main>
      {/* Scroll progress bar */}
      <ScrollProgress />

      {/* Hero Section */}
      <HeroSection />

      {/* Divider */}
      <motion.div
        className="max-w-6xl mx-auto px-4 sm:px-6"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
      >
        <div className="h-px bg-gradient-to-r from-transparent via-indigo-500/15 to-transparent" />
      </motion.div>

      {/* Features Showcase */}
      <FeaturesShowcase />

      {/* Divider */}
      <motion.div
        className="max-w-6xl mx-auto px-4 sm:px-6"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
      >
        <div className="h-px bg-gradient-to-r from-transparent via-cyan-500/15 to-transparent" />
      </motion.div>

      {/* Architecture Overview */}
      <ArchitectureOverview />

      {/* Footer */}
      <Footer />
    </main>
  );
}
