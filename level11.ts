
import { Level } from './types';

export const level11: Level = {
  id: 11,
  title: "Traffic Analysis: The Kill Switch",
  description: "A Hunter-Killer drone is receiving targeting data from `192.168.1.50`. Locate the packet stream in the [Network] tab and activate the firewall rule to block the connection.",
  requiredSkill: "Packet Filtering",
  objective: (s) => s.isAdmin === true, // Reusing admin as "firewall active"
  hint: "1. Open System Monitor > Net_Sniff. 2. Identify the malicious IP. 3. Find the 'FIREWALL_STATUS' boolean and set to TRUE (1).",
  tutorPersona: "Link: The machine is talking to its master. Cut the line. Find the boolean flag that drops the packet.",
  memoryLayout: [
    { key: 'isAdmin', label: 'FIREWALL_STATUS', type: 'bool', offset: 0x300 }
  ],
  initialState: { packets: [{id: 'p1', source: '192.168.1.50', destination: 'Local', type: 'TCP', isMalicious: true, progress: 0, lane: 0}] },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
