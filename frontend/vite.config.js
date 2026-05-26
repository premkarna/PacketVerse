import { defineConfig, splitVendorChunkPlugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * PacketVerse — Vite Configuration
 * Optimized for both development and production builds.
 *
 * Production features:
 * - Manual vendor chunk splitting (react, framer-motion, etc.)
 * - CSS code splitting
 * - JavaScript minification with esbuild
 * - Source maps (hidden in production, full in dev)
 * - Chunk size warnings at 500KB
 * - Preload strategy for critical assets
 */
export default defineConfig(({ mode }) => ({
  plugins: [
    react({
      // Fast Refresh in development only
      fastRefresh: mode !== 'production',
    }),
    // Auto vendor chunk splitting
    splitVendorChunkPlugin(),
  ],

  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/ws': {
        target: 'ws://127.0.0.1:8000',
        ws: true,
      },
    },
  },

  build: {
    // Production output directory
    outDir: 'dist',
    // Clean before build
    emptyOutDir: true,
    // Generate source maps (hidden for production, full for dev)
    sourcemap: mode === 'production' ? 'hidden' : true,
    // Target modern browsers
    target: 'es2020',
    // Minification
    minify: 'esbuild',
    // CSS handling
    cssCodeSplit: true,
    // Chunk size warnings
    chunkSizeWarningLimit: 500,
    // Rollup-specific options
    rollupOptions: {
      output: {
        // Manual chunk splitting for optimal caching
        manualChunks: {
          // Core React vendor chunk
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          // Animation library (large)
          'vendor-animation': ['framer-motion'],
          // HTTP client
          'vendor-http': ['axios'],
          // Group all dashboard components together (lazy loaded)
          'dashboard-physical': [
            './src/components/physical/PhysicalLayerDashboard.jsx',
            './src/components/physical/SignalVisualizer.jsx',
            './src/components/physical/WaveAnimation.jsx',
            './src/components/physical/LatencyVisualizer.jsx',
            './src/components/physical/BandwidthSimulator.jsx',
            './src/components/physical/ImpairmentSimulator.jsx',
            './src/components/physical/TransmissionMediaViewer.jsx',
            './src/components/physical/CircuitVsPacketSwitching.jsx',
            './src/components/physical/SignalComparison.jsx',
          ],
          'dashboard-datalink': [
            './src/components/datalink/DataLinkLayerDashboard.jsx',
            './src/components/datalink/EthernetFrameVisualizer.jsx',
            './src/components/datalink/MACAddressViewer.jsx',
            './src/components/datalink/SwitchSimulation.jsx',
            './src/components/datalink/CollisionSimulation.jsx',
            './src/components/datalink/CRCVisualizer.jsx',
            './src/components/datalink/ChannelizationViewer.jsx',
            './src/components/datalink/FrameAnimation.jsx',
          ],
          'dashboard-network': [
            './src/components/network/NetworkLayerDashboard.jsx',
            './src/components/network/IPv4Visualizer.jsx',
            './src/components/network/IPv6Visualizer.jsx',
            './src/components/network/ARPVisualizer.jsx',
            './src/components/network/DHCPFlow.jsx',
            './src/components/network/NATVisualizer.jsx',
            './src/components/network/ICMPVisualizer.jsx',
            './src/components/network/SubnettingLab.jsx',
            './src/components/network/PacketForwardingAnimation.jsx',
            './src/components/network/RoutingTableViewer.jsx',
          ],
          'dashboard-routing': [
            './src/components/routing/RoutingProtocolsDashboard.jsx',
            './src/components/routing/DijkstraVisualizer.jsx',
            './src/components/routing/RIPSimulation.jsx',
            './src/components/routing/OSPFSimulation.jsx',
            './src/components/routing/BGPSimulation.jsx',
            './src/components/routing/AutonomousSystemMap.jsx',
            './src/components/routing/RoutingTableVisualizer.jsx',
            './src/components/routing/RoutePropagationAnimation.jsx',
            './src/components/routing/FailoverVisualizer.jsx',
            './src/components/routing/BackboneMap.jsx',
          ],
          'dashboard-transport': [
            './src/components/transport/TransportLayerDashboard.jsx',
            './src/components/transport/TCPVisualizer.jsx',
            './src/components/transport/UDPVisualizer.jsx',
            './src/components/transport/SlidingWindowSimulation.jsx',
            './src/components/transport/CongestionControlVisualizer.jsx',
            './src/components/transport/FlowControlAnimation.jsx',
            './src/components/transport/RetransmissionSimulation.jsx',
            './src/components/transport/PortCommunicationViewer.jsx',
            './src/components/transport/SocketVisualizer.jsx',
            './src/components/transport/TCPvsUDPComparison.jsx',
          ],
          'dashboard-app': [
            './src/components/app-layer/AppLayerDashboard.jsx',
            './src/components/app-layer/HTTPVisualizer.jsx',
            './src/components/app-layer/HTTPSFlow.jsx',
            './src/components/app-layer/DNSDeepDive.jsx',
            './src/components/app-layer/EmailProtocolViewer.jsx',
            './src/components/app-layer/FTPVisualizer.jsx',
            './src/components/app-layer/CDNVisualizer.jsx',
            './src/components/app-layer/APICommunicationViewer.jsx',
            './src/components/app-layer/WebSocketSimulation.jsx',
            './src/components/app-layer/SessionCookieViewer.jsx',
          ],
          'lab': [
            './src/components/lab/NetworkLab.jsx',
            './src/components/lab/TopologyBuilder.jsx',
            './src/components/lab/PacketFlowEngine.jsx',
            './src/components/lab/PacketInspector.jsx',
            './src/components/lab/DeviceConfigPanel.jsx',
            './src/components/lab/SimulationControls.jsx',
            './src/components/lab/GuidedLabs.jsx',
            './src/components/lab/RoutingLab.jsx',
            './src/components/lab/SwitchLab.jsx',
          ],
          'ai': [
            './src/components/ai/AITutor.jsx',
            './src/components/ai/QuizEngine.jsx',
            './src/components/ai/AdaptiveQuiz.jsx',
            './src/components/ai/AIChatPanel.jsx',
            './src/components/ai/InterviewSimulator.jsx',
            './src/components/ai/TroubleshootingAssistant.jsx',
            './src/components/ai/GuidedExplanationOverlay.jsx',
            './src/components/ai/LearningPathDashboard.jsx',
            './src/components/ai/ProgressAnalytics.jsx',
          ],
          'education': [
            './src/pages/Education.jsx',
            './src/components/education/LearningDashboard.jsx',
            './src/components/education/TopicCard.jsx',
            './src/components/education/TopicViewer.jsx',
            './src/components/education/TheorySection.jsx',
            './src/components/education/AnimationBlock.jsx',
            './src/components/education/DiagramBlock.jsx',
            './src/components/education/Sidebar.jsx',
            './src/components/education/SearchBar.jsx',
          ],
        },
      },
    },
  },

  // Optimize dependencies for faster dev server
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-router-dom',
      'framer-motion',
      'axios',
    ],
  },
}));
