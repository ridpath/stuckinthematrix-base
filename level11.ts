
import { Level } from './types';

export const level11: Level = {
  id: 11,
  title: "Packet Filtering: Severing the Uplink",
  description: "A command-and-control server keeps a TCP session alive because the firewall permits it. The filter decision is stored in FIREWALL_STATUS (isAdmin, boolean, offset 0x300). Flip that permission bit so packets from the server are dropped, then reach the exit portal. Symbols: FIREWALL_STATUS (isAdmin, bool), packets.",
  requiredSkill: "Packet Filtering & Network Security",
  objective: (s) => s.isAdmin === true, // Reusing isAdmin as "firewall active"
  hint: "Packets are traffic, not the rule. Find the filter bit that decides whether the traffic is allowed and close the gate.",
  tutorPersona: "The Gatekeeper: A firewall is not a wall - it is a decision. For every packet, a choice: pass or drop. The connection flows because permission flows. Revoke permission. The link exists in memory as a boolean - FIREWALL_STATUS. While it is false, packets are welcomed. Set it true, and the gate closes. The server will scream into the void. Its packets will die at your threshold. This is how networks are partitioned, how malware is contained, how exfiltration is stopped. Change the bit. Change the boundary.",
  memoryLayout: [
    { key: 'isAdmin', label: 'FIREWALL_STATUS', type: 'bool', offset: 0x300 }
  ],
  initialState: { 
    isAdmin: false, 
    packets: [{id: 'p1', source: '192.168.1.50', destination: 'Local', type: 'TCP', isMalicious: true, progress: 0, lane: 0, payload: '0xC2 0x00 0xDE 0xAD'}]
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
