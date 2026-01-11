
import { Level } from './types';

export const level8: Level = {
  id: 8,
  title: "Physics Engine: Velocity Hack",
  description: "SIGNED INTEGER CONCEPT: You stand on a conveyor belt moving LEFT (pushing you backwards). The belt velocity is stored in memory, labeled BELT_VELOCITY (note: the variable name is 'score' in code, but represents belt speed in this context). Current: 12.0 (pushing left with force). Objective: Reach X > 720 (far right). You cannot outrun the belt normally. Solution: Modify the velocity to 0 (stop belt) or NEGATIVE value (reverse direction, belt carries you forward).",
  requiredSkill: "Signed Integers & Negative Values",
  objective: (s) => s.playerX > 720,
  hint: "1. Open Memory Scanner. 2. Find BELT_VELOCITY at offset 0x90 (type: Float). 3. Current value: 12.0 (pushes you left/backwards). 4. Option A: Change to 0 (stop belt, walk normally). Option B: Change to -20 (reverse belt, get carried forward). Signed integers allow negative values: positive pushes left, negative pushes right. This is how game physics are controlled in memory.",
  tutorPersona: "Neo: The current flows against you. You see 'Velocity = 12' pushing you backwards. Others would try to run faster. But you understand: velocity is just a float in memory. Set it to zero, and the river stops. Set it to negative, and the river flows in reverse. The belt will carry you to the exit. Do not fight the system. Rewrite it.",
  memoryLayout: [
    { key: 'score', label: 'BELT_VELOCITY', type: 'float', offset: 0x90 }
  ],
  initialState: { score: 12 }, // Stronger push back
  platforms: [
    { id: 'c1', x: 100, y: 280, width: 600, height: 20, type: 'conveyor' }
  ],
  hazards: []
};
