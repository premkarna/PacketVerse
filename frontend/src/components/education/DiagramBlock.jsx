import { motion } from 'framer-motion';

/**
 * DiagramBlock — Renders educational diagrams based on diagram_type.
 * Supports various networking diagram types with visual representations.
 */
export default function DiagramBlock({ block }) {
  const { diagram_type, title, content } = block;

  return (
    <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
      {title && (
        <h4 className="text-sm font-semibold text-gray-200 mb-3 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 flex-shrink-0" />
          {title}
        </h4>
      )}

      <div className="rounded-xl overflow-hidden border border-[#1a1a4e]/40 bg-[#060612]">
        {renderDiagram(diagram_type, content)}
      </div>

      {content && !diagram_type?.includes('comparison') && !diagram_type?.includes('structure') && (
        <p className="text-[10px] text-gray-600 mt-2 font-mono">{content}</p>
      )}
    </div>
  );
}

function renderDiagram(type, content) {
  switch (type) {
    case 'network-basic':
      return <BasicNetworkDiagram />;
    case 'topology-comparison':
      return <TopologyComparison />;
    case 'protocol-stack':
      return <ProtocolStack />;
    case 'cable-types':
      return <CableTypes />;
    case 'network-devices':
      return <NetworkDevices />;
    case 'ethernet-frame':
      return <EthernetFrame />;
    case 'arp-flow':
      return <ArpFlow />;
    case 'switch-forwarding':
      return <SwitchForwarding />;
    case 'ip-structure':
      return <IPStructure />;
    case 'subnet-example':
      return <SubnetExample />;
    case 'routing-path':
      return <RoutingPath />;
    case 'http-flow':
      return <HttpFlow />;
    case 'dns-hierarchy':
      return <DNSHierarchy />;
    case 'tls-handshake':
      return <TLSHandshake />;
    case 'dhcp-dora':
      return <DHCPDora />;
    case 'encryption-types':
      return <EncryptionTypes />;
    default:
      return <DefaultDiagram content={content} />;
  }
}

/* ─── Diagram Components ─── */

function BasicNetworkDiagram() {
  return (
    <div className="p-6 flex items-center justify-center gap-8">
      <NodeIcon label="Computer A" ip="192.168.1.10" color="indigo" />
      <ConnectionLine />
      <NodeIcon label="Switch" color="cyan" device />
      <ConnectionLine />
      <NodeIcon label="Computer B" ip="192.168.1.20" color="purple" />
    </div>
  );
}

function TopologyComparison() {
  return (
    <div className="p-6 grid grid-cols-2 gap-4">
      <div className="p-3 rounded-lg bg-[#0a0a1a] border border-[#1a1a4e]/40">
        <p className="text-[10px] font-mono text-gray-500 mb-2">Star (🌟 most common)</p>
        <div className="flex justify-center">
          <div className="relative w-28 h-28">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center">
              <span className="text-[8px] text-cyan-400">S</span>
            </div>
            {[
              { x: 0, y: 0 }, { x: 28, y: 0 }, { x: 56, y: 0 },
              { x: 14, y: 24 }, { x: 42, y: 24 },
            ].map((pos, i) => (
              <div
                key={i}
                className="absolute w-3 h-3 rounded-full bg-indigo-500/30 border border-indigo-500/50"
                style={{ left: `${pos.x}%`, top: `${pos.y + 10}%` }}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="p-3 rounded-lg bg-[#0a0a1a] border border-[#1a1a4e]/40">
        <p className="text-[10px] font-mono text-gray-500 mb-2">Mesh (🔁 most reliable)</p>
        <div className="flex justify-center">
          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="w-4 h-4 rounded-full bg-purple-500/30 border border-purple-500/50" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ProtocolStack() {
  const layers = [
    { name: 'Application', icon: '💻', color: 'from-indigo-500 to-purple-500', examples: 'HTTP, DNS, TLS' },
    { name: 'Transport', icon: '📦', color: 'from-green-400 to-emerald-500', examples: 'TCP, UDP' },
    { name: 'Internet', icon: '🌐', color: 'from-amber-400 to-orange-500', examples: 'IP, ICMP' },
    { name: 'Network Access', icon: '🔗', color: 'from-cyan-400 to-teal-400', examples: 'Ethernet, Wi-Fi' },
  ];

  return (
    <div className="p-4 space-y-1">
      {layers.map((layer, i) => (
        <motion.div
          key={layer.name}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.1 }}
          className={`flex items-center gap-3 p-2 rounded-lg bg-gradient-to-r ${layer.color} bg-opacity-10 border border-white/10`}
          style={{ background: `linear-gradient(135deg, rgba(99,102,241,0.08), transparent)` }}
        >
          <span className="text-lg">{layer.icon}</span>
          <div className="flex-1">
            <span className="text-xs font-semibold text-gray-200">{layer.name}</span>
            <span className="text-[9px] text-gray-600 ml-2 font-mono">{layer.examples}</span>
          </div>
          <span className="text-[9px] text-gray-700 font-mono">Layer {4 - i}</span>
        </motion.div>
      ))}
    </div>
  );
}

function CableTypes() {
  return (
    <div className="p-4 grid grid-cols-3 gap-3">
      {[
        { name: 'Twisted Pair', speed: '10Gbps', range: '100m', color: 'indigo' },
        { name: 'Fiber Optic', speed: '400Gbps', range: '40km+', color: 'cyan' },
        { name: 'Coaxial', speed: '1Gbps', range: '500m', color: 'amber' },
      ].map((cable) => (
        <div key={cable.name} className="p-3 rounded-lg bg-[#0a0a1a] border border-[#1a1a4e]/40 text-center">
          <span className="text-xl block mb-1">🔌</span>
          <p className="text-[10px] font-semibold text-gray-300">{cable.name}</p>
          <p className="text-[8px] text-gray-600 font-mono">{cable.speed} · {cable.range}</p>
        </div>
      ))}
    </div>
  );
}

function NetworkDevices() {
  const devices = [
    { name: 'Hub', layer: 'L1', icon: '🔌', desc: 'Broadcasts to all' },
    { name: 'Switch', layer: 'L2', icon: '🔀', desc: 'Forwards by MAC' },
    { name: 'Router', layer: 'L3', icon: '🗺️', desc: 'Routes by IP' },
    { name: 'Modem', layer: '—', icon: '📡', desc: 'Signal conversion' },
  ];
  return (
    <div className="p-4 grid grid-cols-4 gap-2">
      {devices.map((d) => (
        <div key={d.name} className="p-2 rounded-lg bg-[#0a0a1a] border border-[#1a1a4e]/40 text-center">
          <span className="text-xl block mb-1">{d.icon}</span>
          <p className="text-[9px] font-semibold text-gray-300">{d.name}</p>
          <p className="text-[7px] text-gray-600 font-mono">{d.layer} · {d.desc}</p>
        </div>
      ))}
    </div>
  );
}

function EthernetFrame() {
  const fields = [
    { label: 'Preamble', size: '7B', color: 'bg-gray-700/30' },
    { label: 'SFD', size: '1B', color: 'bg-gray-700/30' },
    { label: 'Dest MAC', size: '6B', color: 'bg-indigo-500/20' },
    { label: 'Src MAC', size: '6B', color: 'bg-cyan-500/20' },
    { label: 'EtherType', size: '2B', color: 'bg-amber-500/20' },
    { label: 'Payload', size: '46-1500B', color: 'bg-green-500/20' },
    { label: 'FCS', size: '4B', color: 'bg-red-500/20' },
  ];
  return (
    <div className="p-4 overflow-x-auto">
      <div className="flex gap-0.5 min-w-max">
        {fields.map((f) => (
          <div key={f.label} className={`px-2 py-3 rounded ${f.color} border border-white/5 text-center min-w-[60px]`}>
            <p className="text-[7px] font-mono text-gray-400">{f.label}</p>
            <p className="text-[6px] font-mono text-gray-600 mt-0.5">{f.size}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function ArpFlow() {
  return (
    <div className="p-6 flex items-center justify-center gap-6">
      <div className="text-center">
        <div className="w-12 h-12 rounded-full bg-indigo-500/20 border-2 border-indigo-500/40 flex items-center justify-center mx-auto mb-2">
          <span className="text-lg">💻</span>
        </div>
        <p className="text-[9px] font-mono text-gray-500">Host A</p>
        <p className="text-[7px] font-mono text-gray-700">192.168.1.10</p>
      </div>
      <div className="text-center">
        <motion.div
          animate={{ x: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-cyan-400 text-xs mb-2"
        >
          ← ARP Request →
        </motion.div>
        <div className="w-16 h-0.5 bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />
      </div>
      <div className="text-center">
        <div className="w-12 h-12 rounded-full bg-purple-500/20 border-2 border-purple-500/40 flex items-center justify-center mx-auto mb-2">
          <span className="text-lg">🖥️</span>
        </div>
        <p className="text-[9px] font-mono text-gray-500">Host B</p>
        <p className="text-[7px] font-mono text-gray-700">192.168.1.20</p>
      </div>
    </div>
  );
}

function SwitchForwarding() {
  return (
    <div className="p-6 flex items-center justify-center gap-6">
      {['Port 1', 'Port 2', 'Port 3'].map((port, i) => (
        <div key={port} className="text-center">
          <div className={`w-10 h-10 rounded-lg border-2 flex items-center justify-center mx-auto mb-1 ${
            i === 1 ? 'border-cyan-500/40 bg-cyan-500/10' : 'border-[#1a1a4e]/60'
          }`}>
            <span className="text-sm">🔀</span>
          </div>
          <p className="text-[8px] font-mono text-gray-600">{port}</p>
          <p className="text-[7px] font-mono text-gray-700">MAC: AA:BB:CC:{i}:{i}:{i}</p>
        </div>
      ))}
    </div>
  );
}

function IPStructure() {
  return (
    <div className="p-4">
      <div className="flex items-center justify-center gap-0.5 mb-3">
        {['192', '.', '168', '.', '1', '.', '1'].map((part, i) => (
          <span key={i} className={`text-xs font-mono ${i % 2 === 0 ? 'text-cyan-400' : 'text-gray-700'}`}>
            {part}
          </span>
        ))}
        <span className="text-[9px] font-mono text-gray-600 ml-2">/24</span>
      </div>
      <div className="flex justify-center gap-4 text-[9px] font-mono">
        <div className="px-2 py-1 rounded bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
          Network: 192.168.1.0
        </div>
        <div className="px-2 py-1 rounded bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
          Host: 0.0.0.1
        </div>
      </div>
    </div>
  );
}

function SubnetExample() {
  return (
    <div className="p-4 grid grid-cols-2 gap-2">
      {['192.168.1.0/24', '192.168.2.0/24', '192.168.3.0/24', '192.168.4.0/24'].map((subnet, i) => (
        <div key={subnet} className={`p-2 rounded-lg border text-center ${
          i === 0 ? 'border-indigo-500/40 bg-indigo-500/10' : 'border-[#1a1a4e]/40'
        }`}>
          <p className="text-[9px] font-mono text-gray-300">{subnet}</p>
          <p className="text-[7px] text-gray-600">254 usable hosts</p>
        </div>
      ))}
    </div>
  );
}

function RoutingPath() {
  return (
    <div className="p-6 flex items-center justify-center gap-2">
      {['Client', 'Router A', 'Router B', 'Router C', 'Server'].map((hop, i) => (
        <div key={hop} className="flex items-center gap-2">
          <div className={`px-2 py-1 rounded text-[8px] font-mono ${i === 0 || i === 4 ? 'bg-green-500/10 border border-green-500/30 text-green-400' : 'bg-indigo-500/10 border border-indigo-500/30 text-indigo-400'}`}>
            {hop}
          </div>
          {i < 4 && <span className="text-gray-700 text-[8px]">→</span>}
        </div>
      ))}
    </div>
  );
}

function HttpFlow() {
  return (
    <div className="p-6 flex items-center justify-center gap-6">
      <div className="text-center">
        <div className="w-14 h-14 rounded-xl bg-indigo-500/20 border-2 border-indigo-500/40 flex items-center justify-center mx-auto mb-2">
          <span className="text-xl">🌐</span>
        </div>
        <p className="text-[9px] font-mono text-gray-500">Browser</p>
      </div>
      <div className="flex flex-col items-center gap-1">
        <motion.div
          animate={{ y: [0, -3, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-[8px] text-cyan-400 font-mono"
        >
          GET /index.html
        </motion.div>
        <div className="w-12 h-0.5 bg-gradient-to-r from-indigo-500 to-cyan-500" />
        <motion.div
          animate={{ y: [0, 3, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-[8px] text-green-400 font-mono"
        >
          200 OK
        </motion.div>
      </div>
      <div className="text-center">
        <div className="w-14 h-14 rounded-xl bg-purple-500/20 border-2 border-purple-500/40 flex items-center justify-center mx-auto mb-2">
          <span className="text-xl">🖥️</span>
        </div>
        <p className="text-[9px] font-mono text-gray-500">Server</p>
      </div>
    </div>
  );
}

function DNSHierarchy() {
  const levels = [
    { name: 'Root Server', icon: '🌳', detail: '13 root servers' },
    { name: 'TLD Server (.com)', icon: '🏛️', detail: 'Manages .com domains' },
    { name: 'Authoritative', icon: '✅', detail: 'google.com records' },
  ];
  return (
    <div className="p-4 flex flex-col items-center gap-2">
      {levels.map((level, i) => (
        <div key={level.name} className="flex items-center gap-3">
          <div className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-indigo-500/10 to-cyan-500/10 border border-[#1a1a4e]/60">
            <span className="text-sm mr-1">{level.icon}</span>
            <span className="text-[9px] font-mono text-gray-300">{level.name}</span>
            <span className="text-[7px] text-gray-600 ml-2">{level.detail}</span>
          </div>
          {i < levels.length - 1 && <span className="text-gray-800 text-[8px]">↓</span>}
        </div>
      ))}
    </div>
  );
}

function TLSHandshake() {
  const steps = [
    { who: 'Client', action: 'ClientHello', icon: '🟢' },
    { who: 'Server', action: 'ServerHello + Cert', icon: '🟡' },
    { who: 'Client', action: 'Key Exchange', icon: '🔐' },
    { who: 'Server', action: 'Finished', icon: '✅' },
  ];
  return (
    <div className="p-4 flex items-center justify-center gap-4">
      <div className="text-center">
        <div className="w-10 h-10 rounded-full bg-indigo-500/20 border-2 border-indigo-500/40 flex items-center justify-center mx-auto mb-2">
          <span className="text-lg">💻</span>
        </div>
        <p className="text-[8px] font-mono text-gray-500">Client</p>
      </div>
      <div className="flex flex-col gap-1">
        {steps.map((s, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.15 }}
            className="flex items-center gap-2"
          >
            <span className="text-[9px]">{s.icon}</span>
            <span className={`text-[7px] font-mono ${s.who === 'Client' ? 'text-indigo-400' : 'text-cyan-400'}`}>
              {s.who}: {s.action}
            </span>
          </motion.div>
        ))}
      </div>
      <div className="text-center">
        <div className="w-10 h-10 rounded-full bg-purple-500/20 border-2 border-purple-500/40 flex items-center justify-center mx-auto mb-2">
          <span className="text-lg">🖥️</span>
        </div>
        <p className="text-[8px] font-mono text-gray-500">Server</p>
      </div>
    </div>
  );
}

function DHCPDora() {
  const steps = [
    { step: 'D', label: 'Discover', color: 'text-indigo-400' },
    { step: 'O', label: 'Offer', color: 'text-cyan-400' },
    { step: 'R', label: 'Request', color: 'text-amber-400' },
    { step: 'A', label: 'Ack', color: 'text-green-400' },
  ];
  return (
    <div className="p-4 flex items-center justify-center gap-3">
      {steps.map((s, i) => (
        <div key={s.step} className="flex items-center gap-2">
          <div className={`px-2 py-1 rounded-lg border ${s.color.replace('text', 'border')}/30 bg-[#0a0a1a]`}>
            <span className={`text-xs font-bold font-mono ${s.color}`}>{s.step}</span>
          </div>
          <span className="text-[7px] font-mono text-gray-600">{s.label}</span>
          {i < steps.length - 1 && <span className="text-gray-800 text-[8px]">→</span>}
        </div>
      ))}
    </div>
  );
}

function EncryptionTypes() {
  return (
    <div className="p-4 grid grid-cols-2 gap-3">
      <div className="p-3 rounded-lg bg-[#0a0a1a] border border-cyan-500/30">
        <p className="text-[9px] font-semibold text-cyan-400 mb-1">🔑 Symmetric</p>
        <p className="text-[8px] font-mono text-gray-500">Same key 🔐 same key</p>
        <p className="text-[7px] text-gray-700 mt-1">Fast · AES, ChaCha20</p>
      </div>
      <div className="p-3 rounded-lg bg-[#0a0a1a] border border-purple-500/30">
        <p className="text-[9px] font-semibold text-purple-400 mb-1">🔐 Asymmetric</p>
        <p className="text-[8px] font-mono text-gray-500">Public ≠ Private</p>
        <p className="text-[7px] text-gray-700 mt-1">Secure · RSA, ECDSA</p>
      </div>
    </div>
  );
}

function DefaultDiagram({ content }) {
  return (
    <div className="p-8 flex items-center justify-center">
      <div className="text-center">
        <span className="text-3xl block mb-2">📊</span>
        <p className="text-[10px] font-mono text-gray-500">{content || 'Diagram'}</p>
      </div>
    </div>
  );
}

/* ─── Helpers ─── */

function NodeIcon({ label, ip, color, device }) {
  const colorMap = {
    indigo: { bg: 'bg-indigo-500/20', border: 'border-indigo-500/40', text: 'text-indigo-400' },
    cyan: { bg: 'bg-cyan-500/20', border: 'border-cyan-500/40', text: 'text-cyan-400' },
    purple: { bg: 'bg-purple-500/20', border: 'border-purple-500/40', text: 'text-purple-400' },
  };
  const c = colorMap[color] || colorMap.indigo;

  return (
    <div className="text-center">
      <div className={`w-14 h-14 rounded-xl ${c.bg} border-2 ${c.border} flex items-center justify-center mx-auto mb-1`}>
        <span className="text-xl">{device ? '🔀' : '💻'}</span>
      </div>
      <p className={`text-[9px] font-mono ${c.text}`}>{label}</p>
      {ip && <p className="text-[7px] font-mono text-gray-700">{ip}</p>}
    </div>
  );
}

function ConnectionLine() {
  return (
    <div className="flex flex-col items-center">
      <motion.div
        animate={{ opacity: [0.3, 1, 0.3] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="w-8 h-0.5 bg-gradient-to-r from-indigo-500/50 to-cyan-500/50 rounded-full"
      />
    </div>
  );
}
