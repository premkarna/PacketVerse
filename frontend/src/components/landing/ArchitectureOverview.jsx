import { motion } from 'framer-motion';
import { AnimatedSection, StaggerContainer, StaggerItem } from '../../utils/animationEngine';

/**
 * ArchitectureOverview — Visual breakdown of PacketVerse's architecture
 * showing the frontend, backend, and simulation engine layers.
 */
const architectureLayers = [
  {
    title: 'Frontend Layer',
    subtitle: 'React + Vite + TailwindCSS',
    color: 'from-indigo-500 to-blue-500',
    borderColor: 'border-indigo-500/20',
    bgColor: 'bg-indigo-500/5',
    items: [
      { name: 'Landing & Showcase', desc: 'Professional presentation layer' },
      { name: '7 OSI Layer Dashboards', desc: 'Physical → Application' },
      { name: 'Interactive Network Lab', desc: 'Topology builder & simulation' },
      { name: 'AI Tutor Interface', desc: 'Chat, quizzes, interviews' },
      { name: 'Education Hub', desc: 'Structured curriculum' },
      { name: 'Animation Engine', desc: 'Framer Motion animations' },
    ],
  },
  {
    title: 'Backend Services',
    subtitle: 'FastAPI + Python',
    color: 'from-cyan-400 to-teal-400',
    borderColor: 'border-cyan-500/20',
    bgColor: 'bg-cyan-500/5',
    items: [
      { name: '16 API Route Modules', desc: 'All networking layers' },
      { name: 'DNS Resolution Engine', desc: 'Full recursive tracing' },
      { name: 'Traceroute Engine', desc: 'Multi-hop path discovery' },
      { name: 'Routing Simulator', desc: 'RIP, OSPF, BGP, Dijkstra' },
      { name: 'TLS/Encryption Service', desc: 'Handshake & cipher suites' },
      { name: 'Failure Simulator', desc: '7 failure categories' },
    ],
  },
  {
    title: 'AI & Education',
    subtitle: 'Intelligent Learning System',
    color: 'from-violet-400 to-purple-500',
    borderColor: 'border-violet-500/20',
    bgColor: 'bg-violet-500/5',
    items: [
      { name: 'AI Networking Tutor', desc: '5 learning levels' },
      { name: 'Adaptive Quiz Engine', desc: '16 topics, auto-difficulty' },
      { name: 'Interview Simulator', desc: '60+ questions, 10 categories' },
      { name: 'Troubleshooting Assistant', desc: 'Symptom → resolution' },
      { name: 'Learning Path Engine', desc: 'Personalized curriculum' },
      { name: 'Progress Analytics', desc: 'Track your growth' },
    ],
  },
];

const techStack = [
  { name: 'React 18', category: 'Frontend', color: 'text-cyan-400' },
  { name: 'Vite 5', category: 'Build', color: 'text-violet-400' },
  { name: 'TailwindCSS 3', category: 'Styling', color: 'text-indigo-400' },
  { name: 'Framer Motion', category: 'Animation', color: 'text-pink-400' },
  { name: 'FastAPI', category: 'Backend', color: 'text-green-400' },
  { name: 'Python 3', category: 'Backend', color: 'text-amber-400' },
  { name: 'Pydantic', category: 'Validation', color: 'text-rose-400' },
  { name: 'dnspython', category: 'DNS', color: 'text-cyan-400' },
];

export default function ArchitectureOverview() {
  return (
    <section className="relative py-20 sm:py-28 overflow-hidden">
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full bg-cyan-600/3 blur-[120px]" />

      <AnimatedSection>
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          {/* Section header */}
          <div className="text-center mb-14">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-3">
              Platform <span className="pv-heading-gradient">Architecture</span>
            </h2>
            <p className="text-sm sm:text-base text-gray-600 max-w-2xl mx-auto">
              A modern, modular architecture built for scale, education, and real-time simulation.
            </p>
          </div>

          {/* Architecture layers */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            {architectureLayers.map((layer, i) => (
              <motion.div
                key={layer.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15, duration: 0.5 }}
                className={`rounded-2xl border ${layer.borderColor} ${layer.bgColor} overflow-hidden`}
              >
                {/* Layer header */}
                <div className={`p-5 bg-gradient-to-r ${layer.color} bg-opacity-10`}>
                  <h3 className="text-base font-bold text-white mb-1">{layer.title}</h3>
                  <p className="text-xs text-gray-500 font-mono">{layer.subtitle}</p>
                </div>

                {/* Layer items */}
                <div className="p-5 space-y-3">
                  {layer.items.map((item) => (
                    <div key={item.name} className="flex items-start gap-3">
                      <div className={`w-1.5 h-1.5 rounded-full mt-1.5 bg-gradient-to-r ${layer.color}`} />
                      <div>
                        <div className="text-sm font-medium text-gray-200">{item.name}</div>
                        <div className="text-[11px] text-gray-600">{item.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Tech Stack */}
          <AnimatedSection>
            <div className="text-center mb-8">
              <h3 className="text-lg sm:text-xl font-bold text-white mb-2">Powered By</h3>
              <p className="text-xs text-gray-600 font-mono">Modern technology stack for modern networking education</p>
            </div>

            <StaggerContainer staggerDelay={0.05}>
              <div className="flex flex-wrap justify-center gap-3">
                {techStack.map((tech) => (
                  <StaggerItem key={tech.name}>
                    <div className="px-4 py-2 rounded-xl bg-gray-900/50 border border-gray-800/50 hover:border-indigo-500/20 transition-colors">
                      <span className={`text-sm font-semibold ${tech.color}`}>{tech.name}</span>
                      <span className="text-[10px] text-gray-700 ml-2 font-mono">{tech.category}</span>
                    </div>
                  </StaggerItem>
                ))}
              </div>
            </StaggerContainer>
          </AnimatedSection>

          {/* Architecture flow diagram */}
          <AnimatedSection direction="scale">
            <div className="mt-16 p-6 sm:p-8 rounded-2xl bg-gray-900/30 border border-gray-800/30">
              <div className="text-center mb-6">
                <h3 className="text-base font-bold text-white mb-1">Data Flow</h3>
                <p className="text-xs text-gray-600 font-mono">How a request travels through the PacketVerse system</p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 text-xs font-mono">
                {['Browser', 'Vite Dev Server', 'React Router', 'API Client', 'FastAPI Backend', 'Service Layer', 'Response'].map((step, i) => (
                  <div key={step} className="flex items-center gap-3">
                    <div className="px-3 py-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 whitespace-nowrap">
                      {step}
                    </div>
                    {i < 6 && (
                      <motion.div
                        className="text-cyan-400/50 hidden sm:block"
                        animate={{ x: [0, 3, 0] }}
                        transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                      >
                        →
                      </motion.div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </AnimatedSection>
        </div>
      </AnimatedSection>
    </section>
  );
}
