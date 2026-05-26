import { useState } from 'react';
import { motion } from 'framer-motion';

/**
 * DeviceConfigPanel — Configuration sidebar for IP addressing, subnet masks,
 * routing tables, VLANs, and device settings.
 */
export default function DeviceConfigPanel({ device, onUpdate }) {
  const [configTab, setConfigTab] = useState('ip');

  if (!device) {
    return (
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <div className="flex flex-col items-center justify-center h-40 text-gray-600">
          <span className="text-3xl mb-2">🔍</span>
          <p className="text-xs font-mono">Select a device to configure</p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'ip', label: 'IP Config', icon: '🌐' },
    { id: 'routing', label: 'Routing', icon: '🗺️' },
    { id: 'interfaces', label: 'Interfaces', icon: '🔌' },
    { id: 'advanced', label: 'Advanced', icon: '⚙️' },
  ];

  return (
    <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
      {/* Device Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className={`w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-600 to-purple-800 flex items-center justify-center shadow-lg`}>
          <span className="text-lg">
            {device.type === 'pc' ? '🖥️' : device.type === 'router' ? '📡' : 
             device.type === 'switch' ? '🔗' : device.type === 'server' ? '🖥️' :
             device.type === 'firewall' ? '🛡️' : '📦'}
          </span>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-gray-200">{device.name}</h3>
          <p className="text-[10px] text-gray-500 font-mono capitalize">{device.type}</p>
        </div>
      </div>

      {/* Config Tabs */}
      <div className="flex gap-1 mb-4 p-0.5 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
        {tabs.map((tab) => (
          <button key={tab.id} onClick={() => setConfigTab(tab.id)}
            className={`flex-1 py-1.5 rounded-md text-[10px] font-mono transition-all ${
              configTab === tab.id ? 'bg-indigo-600/20 text-indigo-300' : 'text-gray-600 hover:text-gray-400'
            }`}>
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={configTab}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
          transition={{ duration: 0.15 }}
          className="space-y-3">

          {configTab === 'ip' && <IPConfigTab device={device} />}
          {configTab === 'routing' && <RoutingConfigTab device={device} />}
          {configTab === 'interfaces' && <InterfacesTab device={device} />}
          {configTab === 'advanced' && <AdvancedTab device={device} />}
        </motion.div>
      </AnimatePresence>

      {/* Apply Button */}
      <button onClick={() => onUpdate?.(device)}
        className="w-full mt-4 px-4 py-2 rounded-lg bg-gradient-to-r from-indigo-600 to-cyan-600 text-white text-xs font-semibold hover:shadow-lg hover:shadow-indigo-500/20 transition-all">
        Apply Configuration
      </button>
    </div>
  );
}

function IPConfigTab({ device }) {
  const [ip, setIp] = useState(device.ip || '');
  const [subnet, setSubnet] = useState(device.subnet || '255.255.255.0');
  const [gateway, setGateway] = useState(device.gateway || '');
  const [dns, setDns] = useState('');

  return (
    <div className="space-y-3">
      <div>
        <label className="text-[10px] text-gray-600 font-mono block mb-1">IP Address</label>
        <input value={ip} onChange={(e) => setIp(e.target.value)}
          placeholder="e.g. 192.168.1.10"
          className="w-full px-3 py-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/60 text-xs text-gray-300 font-mono placeholder:text-gray-700 focus:outline-none focus:border-indigo-500/60 transition-all" />
      </div>
      <div>
        <label className="text-[10px] text-gray-600 font-mono block mb-1">Subnet Mask</label>
        <input value={subnet} onChange={(e) => setSubnet(e.target.value)}
          placeholder="255.255.255.0"
          className="w-full px-3 py-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/60 text-xs text-gray-300 font-mono placeholder:text-gray-700 focus:outline-none focus:border-indigo-500/60 transition-all" />
      </div>
      <div>
        <label className="text-[10px] text-gray-600 font-mono block mb-1">Default Gateway</label>
        <input value={gateway} onChange={(e) => setGateway(e.target.value)}
          placeholder="e.g. 192.168.1.1"
          className="w-full px-3 py-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/60 text-xs text-gray-300 font-mono placeholder:text-gray-700 focus:outline-none focus:border-indigo-500/60 transition-all" />
      </div>
      <div>
        <label className="text-[10px] text-gray-600 font-mono block mb-1">DNS Server</label>
        <input value={dns} onChange={(e) => setDns(e.target.value)}
          placeholder="8.8.8.8"
          className="w-full px-3 py-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/60 text-xs text-gray-300 font-mono placeholder:text-gray-700 focus:outline-none focus:border-indigo-500/60 transition-all" />
      </div>
      <div className="p-3 rounded-lg bg-gray-900/30 border border-[#1a1a4e]/40">
        <p className="text-[10px] text-gray-600 font-mono">
          MAC: <span className="text-gray-400">{device.mac || 'N/A'}</span>
        </p>
      </div>
    </div>
  );
}

function RoutingConfigTab({ device }) {
  const [routes, setRoutes] = useState([
    { network: '0.0.0.0/0', nextHop: device.gateway || '', metric: 1, protocol: 'static' },
  ]);

  return (
    <div className="space-y-3">
      <p className="text-[10px] text-gray-600 font-mono">Routing Table</p>
      {routes.map((route, i) => (
        <div key={i} className="p-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] text-gray-400 font-mono">{route.network}</span>
            <span className="text-[8px] text-gray-600 font-mono bg-gray-900/50 px-1.5 py-0.5 rounded">
              {route.protocol}
            </span>
          </div>
          <p className="text-[9px] text-gray-600 font-mono">→ via {route.nextHop || '?'} (metric {route.metric})</p>
        </div>
      ))}
      {device.type === 'router' && (
        <button className="w-full py-1.5 rounded-lg text-[10px] text-indigo-400 hover:bg-indigo-500/10 font-mono transition-all border border-dashed border-[#1a1a4e]/40">
          + Add Static Route
        </button>
      )}
      {device.type !== 'router' && device.type !== 'switch' && (
        <div className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/20">
          <p className="text-[10px] text-amber-400 font-mono">
            💡 Routers need routing tables to forward packets between networks.
          </p>
        </div>
      )}
    </div>
  );
}

function InterfacesTab({ device }) {
  const interfaces = Array.from({ length: device.interfaces || 1 }, (_, i) => ({
    name: device.type === 'router' ? `Gig0/${i}` : `eth${i}`,
    ip: i === 0 ? device.ip : '',
    status: 'up',
    mac: Array.from({length: 6}, () => Math.floor(Math.random() * 256).toString(16).padStart(2, '0').toUpperCase()).join(':'),
  }));

  return (
    <div className="space-y-2">
      {interfaces.map((iface, i) => (
        <div key={i} className="p-2.5 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-mono text-gray-300">{iface.name}</span>
            <span className="flex items-center gap-1 text-[8px] text-green-400 font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
              {iface.status}
            </span>
          </div>
          <p className="text-[9px] text-gray-600 font-mono">{iface.ip || 'No IP'}</p>
          <p className="text-[8px] text-gray-700 font-mono">MAC: {iface.mac}</p>
        </div>
      ))}
    </div>
  );
}

function AdvancedTab({ device }) {
  return (
    <div className="space-y-3">
      <div className="p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
        <label className="text-[10px] text-gray-600 font-mono block mb-2">Hostname</label>
        <input defaultValue={device.name}
          className="w-full px-3 py-2 rounded-lg bg-gray-900/50 border border-[#1a1a4e]/60 text-xs text-gray-300 font-mono focus:outline-none focus:border-indigo-500/60" />
      </div>
      {device.type === 'switch' && (
        <div>
          <label className="text-[10px] text-gray-600 font-mono block mb-2">VLAN ID</label>
          <input defaultValue="1"
            className="w-full px-3 py-2 rounded-lg bg-gray-900/50 border border-[#1a1a4e]/60 text-xs text-gray-300 font-mono focus:outline-none focus:border-indigo-500/60" />
        </div>
      )}
      {device.type === 'router' && (
        <div>
          <label className="text-[10px] text-gray-600 font-mono block mb-2">Enable NAT</label>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-[10px] text-gray-400 font-mono">
              <input type="radio" name="nat" defaultChecked /> On
            </label>
            <label className="flex items-center gap-2 text-[10px] text-gray-400 font-mono">
              <input type="radio" name="nat" /> Off
            </label>
          </div>
        </div>
      )}
      {device.type === 'firewall' && (
        <div className="p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
          <p className="text-[10px] text-gray-600 font-mono mb-2">Default Policy</p>
          <div className="flex gap-2">
            {['Allow', 'Deny'].map((p) => (
              <label key={p} className="flex items-center gap-1.5 text-[10px] text-gray-400 font-mono">
                <input type="radio" name="fw-policy" defaultChecked={p === 'Deny'} /> {p}
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
