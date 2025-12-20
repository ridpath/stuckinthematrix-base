
import { Level } from './types';

export const level11: Level = {
  id: 11,
  title: "Network Interception",
  description: "GOAL: A malicious packet is coming from 192.168.1.50. Block it by setting the firewall filter to 1.",
  requiredSkill: "Packet Filtering",
  objective: (s) => s.isAdmin === true, // Reusing admin as "firewall active"
  hint: "Inspect packets in [Monitor]. Find the source. Set the firewall variable to 1.",
  tutorPersona: "Observer: Data is flowing through the pipes. Analyst: One of these packets carries a payload that doesn't belong. Find the source address.",
  memoryLayout: [
    { key: 'isAdmin', label: 'FIREWALL_STATUS', type: 'bool', offset: 0x300 }
  ],
  // Fix: Added missing 'progress' and 'lane' properties to the Packet object to satisfy the Packet interface
  initialState: { packets: [{id: 'p1', source: '192.168.1.50', destination: 'Local', type: 'TCP', isMalicious: true, progress: 0, lane: 0}] },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
