
import { Level } from './types';

export const level15: Level = {
  id: 15,
  title: "Graph Reconstruction: The Navigator's Crucible",
  description: "The navigation graph has three broken edges. Reconnect PATH_NODE_1 (sortValue1), PATH_NODE_2 (sortValue2) and PATH_NODE_3 (sortValue3) to the waypoint IDs in route order: START, WAYPOINT_A, WAYPOINT_B, EXIT_PORTAL. Reconstruct the chain from the graph's IDs and reach the exit portal. Symbols: PATH_NODE_1, PATH_NODE_2, PATH_NODE_3 (int).",
  requiredSkill: "Graph Reconstruction & Multi-Node Pathfinding",
  objective: (s) => {
    const node1Valid = s.sortValue1 === 100; // PATH_NODE_1 → WAYPOINT_A
    const node2Valid = s.sortValue2 === 200; // PATH_NODE_2 → WAYPOINT_B
    const node3Valid = s.sortValue3 === 300; // PATH_NODE_3 → EXIT_PORTAL
    return node1Valid && node2Valid && node3Valid;
  },
  hint: "Three edges, one route. Read the order of nodes in the briefing and reconstruct the chain with the IDs the graph expects.",
  tutorPersona: "The Navigator: Pathfinding is graph traversal. Each node is a destination. Each edge is a connection. Without edges, the graph is islands. You must build the bridges. The path flows through three waypoints: WAYPOINT_A (100), WAYPOINT_B (200), EXIT_PORTAL (300). Set PATH_NODE_1=100, PATH_NODE_2=200, PATH_NODE_3=300. The validator checks atomically - all connections valid or path rejected. This is not a tree. This is a directed graph. The IDs are not arbitrary - they represent specific navigation points in the mesh. Modern engines pre-compute these during level compilation. You are runtime-reconstructing what the compiler destroyed. The algorithm is deterministic. The path is singular. Navigate.",
  memoryLayout: [
    { key: 'sortValue1', label: 'PATH_NODE_1', type: 'int', offset: 0xA0 },
    { key: 'sortValue2', label: 'PATH_NODE_2', type: 'int', offset: 0xA4 },
    { key: 'sortValue3', label: 'PATH_NODE_3', type: 'int', offset: 0xA8 }
  ],
  initialState: { 
    sortValue1: 0,  // Should be 100 (WAYPOINT_A)
    sortValue2: 0,  // Should be 200 (WAYPOINT_B)
    sortValue3: 0   // Should be 300 (EXIT_PORTAL)
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
