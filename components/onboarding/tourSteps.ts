// Core tour stops. All copy lives here so it can be edited without touching the
// engine. The plain sentence (body) is primary; the operator line is optional
// in-fiction flavour shown under it.

export interface TourStep {
  id: string;
  /** CSS selectors; the spotlight is the union of every match that is on screen.
   *  A step with no visible target is skipped, unless centerIfMissing is set. */
  targets: string[];
  title: string;
  body: string;
  operator?: string;
  /** Shown on "try it" steps; the step advances when a target is clicked
   *  (mouse or keyboard), and Next always works too. */
  tryIt?: string;
  advanceOnClick?: boolean;
  centerIfMissing?: boolean;
}

const TOOL = (id: string) => `[data-testid="tool-${id}"]`;

export const TOUR_STEPS: TourStep[] = [
  {
    id: 'game-view',
    targets: ['[data-tour="game-view"]'],
    title: 'THE SIMULATION',
    body: 'This is the running program. You don\u2019t beat it by playing fair: you win by changing the values it runs on.',
    operator: 'Everything in there is just memory. Remember that.',
  },
  {
    id: 'vitals',
    targets: ['[data-tour="vitals"]'],
    title: 'VALUES IN MEMORY',
    body: 'HP, AMMO and your X position are numbers stored in the program\u2019s memory. Change the number and the game changes with it.',
    operator: 'Fire with Space and watch AMMO drop. That number lives somewhere. Find it.',
  },
  {
    id: 'toolkit',
    targets: ['scanner', 'hex', 'monitor', 'asm', 'scripting', 'tutor', 'fuzzer'].map(TOOL),
    title: 'YOUR TOOLKIT',
    body: 'Each tab opens a different technique in the panel below. The lit tab is the tool you\u2019re using now. When a mission expects a different tool, that tab pulses and gets a green dot.',
  },
  {
    id: 'scanner',
    targets: [TOOL('scanner')],
    title: 'MEMORY SCANNER',
    body: 'Scan for a value you can see, like AMMO. Change it in the game, then scan again for the new value to narrow the list down. Edit the address that\u2019s left to patch it.',
    operator: 'This is where your first hack lives.',
    tryIt: 'Click SCANNER, or press Next, to continue.',
    advanceOnClick: true,
  },
  {
    id: 'inspect',
    targets: [TOOL('hex'), TOOL('monitor'), TOOL('asm')],
    title: 'INSPECT & PATCH',
    body: 'HEX edits raw bytes. MONITOR shows what the program is doing: its memory map, structs, handles and watchdog. DEBUG/ASM shows the stack and the disassembly where exploits are built.',
  },
  {
    id: 'automate',
    targets: [TOOL('scripting'), TOOL('fuzzer')],
    title: 'AUTOMATE',
    body: 'SCRIPTING runs commands such as scan(), write() and freeze() to patch values by name. FUZZER throws mutated input at the program to hunt for crashes.',
  },
  {
    id: 'tutor',
    targets: [TOOL('tutor')],
    title: 'THE TUTOR',
    body: 'Stuck? Ask for a hint: each one you request is more direct than the last. After a level, the debrief explains why the hack worked and the real history behind it.',
  },
  {
    id: 'archives',
    targets: ['[data-tour="archives"]'],
    title: 'THE ARCHIVES',
    body: 'Old binaries to crack, plus a library of real articles and zines. Briefings, the tutor and IRC all link here.',
    operator: 'Don\u2019t linger. Over a minute in the Archive and a trace locks on and the Agents come for you. Closing it lets the trace cool.',
  },
  {
    id: 'irc',
    targets: ['[data-irc-window]'],
    title: 'IRC',
    body: 'Other hackers talk here. Tips, contacts and document links (which open in the Archive) turn up in the channels. Drag, resize or minimise the window as you like.',
  },
  {
    id: 'finish',
    targets: ['[data-testid="field-manual-open"]'],
    title: 'YOU\u2019RE ON THE WIRE',
    body: 'Replay this tour or look up any tool, system or term from the ? button. New systems explain themselves the first time you meet them.',
    centerIfMissing: true,
  },
];
