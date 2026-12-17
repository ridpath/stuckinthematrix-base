/**
 * Two minimal, deterministic door games for the BBS layer:
 *
 *   TRADE WARS  - the 1984 trading loop (Fuel Ore / Organics / Equipment).
 *   LORD        - the 1989 forest/Turgon/bank/dragon loop.
 *
 * Both games are pure state machines: `start`, `input`, `getState` and `end`
 * never mutate their argument and return fresh objects. There is no
 * random-number generator anywhere - monsters, fights and prices are fixed
 * tables and deterministic functions of the current state, so a test (or a
 * saved session) always replays identically.
 *
 * Daily turn resets are deliberately a caller responsibility: the game only
 * spends the turns it is handed. The UI/persistence layer owns the day boundary.
 */

export interface DoorGame<TState = unknown> {
  start(state?: Partial<TState>): TState;
  input(state: TState, cmd: string): TState;
  getState(state: TState): TState;
  end(state: TState): TState;
}

export type TradeWarsCommodity = 'fuelOre' | 'organics' | 'equipment';

export interface TradeWarsState {
  credits: number;
  turns: number;
  cargo: { fuelOre: number; organics: number; equipment: number };
  holds: number;
  sector: number;
}

export interface LordState {
  hp: number;
  gold: number;
  experience: number;
  level: number;
  turns: number;
  bank: number;
  weapon: number;
  armor: number;
}

/* -------------------------------------------------------------------------- */
/* Trade Wars                                                                  */
/* -------------------------------------------------------------------------- */

/** Starting planet, 300 credits (W2 dossier 5.1). Turns/holds are game design. */
const TRADE_WARS_DEFAULTS: TradeWarsState = {
  credits: 300,
  turns: 50,
  cargo: { fuelOre: 0, organics: 0, equipment: 0 },
  holds: 20,
  sector: 1,
};

/**
 * Fixed port price table. Every port quotes the same spread, so buying and
 * selling in any order cannot print credits: `sell < buy` for every commodity.
 * Keeping one table (rather than per-sector arbitrage) preserves the "a player
 * cannot exceed the starting credits through buy/sell alone" invariant.
 */
const PRICES: Record<TradeWarsCommodity, { buy: number; sell: number }> = {
  fuelOre: { buy: 10, sell: 7 },
  organics: { buy: 25, sell: 18 },
  equipment: { buy: 50, sell: 36 },
};

const TRADE_WARS_SECTORS = 60;

const COMMODITY_ALIASES: Record<string, TradeWarsCommodity> = {
  fuel: 'fuelOre',
  fuelore: 'fuelOre',
  ore: 'fuelOre',
  organics: 'organics',
  organic: 'organics',
  equipment: 'equipment',
  equip: 'equipment',
};

function copyTradeWars(state: TradeWarsState): TradeWarsState {
  return { ...state, cargo: { ...state.cargo } };
}

function cargoTotal(cargo: TradeWarsState['cargo']): number {
  return cargo.fuelOre + cargo.organics + cargo.equipment;
}

interface ParsedTrade {
  verb: 'buy' | 'sell';
  commodity: TradeWarsCommodity;
  quantity: number;
}

/**
 * Parses `buy 10`, `sell 4`, and the optional commodity form `buy ore 10`.
 * Returns null for anything else; malformed commands are no-ops, not errors.
 */
function parseTradeCommand(cmd: string): ParsedTrade | null {
  const parts = cmd.trim().toLowerCase().split(/\s+/);
  if (parts.length < 2 || parts.length > 3) return null;
  if (parts[0] !== 'buy' && parts[0] !== 'sell') return null;

  let commodity: TradeWarsCommodity = 'fuelOre';
  let quantityToken: string;

  if (parts.length === 2) {
    quantityToken = parts[1];
  } else {
    const alias = COMMODITY_ALIASES[parts[1]];
    if (!alias) return null;
    commodity = alias;
    quantityToken = parts[2];
  }

  if (!/^\d+$/.test(quantityToken)) return null;
  const quantity = Number.parseInt(quantityToken, 10);
  if (quantity <= 0) return null;

  return { verb: parts[0], commodity, quantity };
}

function tradeWarsInput(state: TradeWarsState, cmd: string): TradeWarsState {
  const command = cmd.trim().toLowerCase();

  if (command === 'port' || command === 'status' || command === 'end') {
    return copyTradeWars(state);
  }

  const trade = parseTradeCommand(command);
  if (trade) {
    if (state.turns <= 0) return copyTradeWars(state);

    const prices = PRICES[trade.commodity];
    const next = copyTradeWars(state);

    if (trade.verb === 'buy') {
      const freeHolds = Math.max(0, next.holds - cargoTotal(next.cargo));
      const affordable = Math.floor(next.credits / prices.buy);
      const bought = Math.min(trade.quantity, freeHolds, affordable);
      if (bought <= 0) return next;
      next.credits -= bought * prices.buy;
      next.cargo[trade.commodity] += bought;
      next.turns -= 1;
      return next;
    }

    const sold = Math.min(trade.quantity, next.cargo[trade.commodity]);
    if (sold <= 0) return next;
    next.cargo[trade.commodity] -= sold;
    next.credits += sold * prices.sell;
    next.turns -= 1;
    return next;
  }

  const warp = /^warp\s+(\d+)$/.exec(command);
  if (warp) {
    const sector = Number.parseInt(warp[1], 10);
    if (state.turns <= 0) return copyTradeWars(state);
    if (sector < 1 || sector > TRADE_WARS_SECTORS || sector === state.sector) {
      return copyTradeWars(state);
    }
    const next = copyTradeWars(state);
    next.sector = sector;
    next.turns -= 1;
    return next;
  }

  return copyTradeWars(state);
}

export const TRADE_WARS: DoorGame<TradeWarsState> = {
  start: (overrides: Partial<TradeWarsState> = {}) => ({
    ...TRADE_WARS_DEFAULTS,
    ...overrides,
    cargo: { ...TRADE_WARS_DEFAULTS.cargo, ...(overrides.cargo ?? {}) },
  }),

  input: (state, cmd) => tradeWarsInput(state, cmd),

  getState: (state) => copyTradeWars(state),

  // The caller persists the returned state; turns are never reset here.
  end: (state) => copyTradeWars(state),
};

/* -------------------------------------------------------------------------- */
/* Legend of the Red Dragon                                                    */
/* -------------------------------------------------------------------------- */

const LORD_DEFAULTS: LordState = {
  hp: 20,
  gold: 100,
  experience: 0,
  level: 1,
  turns: 20,
  bank: 0,
  weapon: 1,
  armor: 1,
};

const MAX_LEVEL = 12;
const INN_COST = 10;
const TRAIN_EXPERIENCE_PER_LEVEL = 50;
const DRAGON_GOLD = 5000;
const DRAGON_EXPERIENCE = 10000;
const DEATH_EXPERIENCE_KEPT = 0.75;

/**
 * Fixed monster table. `power` is compared against the player's combat power;
 * `damage` is dealt on a loss, and a win grants gold/experience. Selection is a
 * deterministic index into this table, never a random roll.
 */
const MONSTERS = [
  { name: 'a giant rat', power: 1, damage: 2, gold: 5, experience: 10 },
  { name: 'a wild boar', power: 2, damage: 4, gold: 10, experience: 18 },
  { name: 'a cave troll', power: 3, damage: 6, gold: 20, experience: 30 },
] as const;

function copyLord(state: LordState): LordState {
  return { ...state };
}

function maxHp(level: number): number {
  return 20 + (level - 1) * 5;
}

/** Level, gear and a slow experience bonus decide every fight. */
function combatPower(state: LordState): number {
  return state.level + state.weapon + state.armor + Math.floor(state.experience / 100);
}

/** Deterministic fight resolution shared by `forest` and `attack`. */
function fight(state: LordState, monsterIndex: number): LordState {
  const next = copyLord(state);
  next.turns -= 1;

  const monster = MONSTERS[monsterIndex % MONSTERS.length];
  if (combatPower(next) >= monster.power + 2) {
    next.gold += monster.gold;
    next.experience += monster.experience;
    return next;
  }

  next.hp -= monster.damage;
  if (next.hp <= 0) {
    // Death: carried gold is lost, a quarter of experience is lost, the bank
    // (and any gold already deposited) is untouched.
    next.gold = 0;
    next.experience = Math.floor(next.experience * DEATH_EXPERIENCE_KEPT);
    next.hp = 1;
  }
  return next;
}

function lordInput(state: LordState, cmd: string): LordState {
  const command = cmd.trim().toLowerCase();

  if (command === 'status' || command === 'look' || command === 'end') {
    return copyLord(state);
  }

  // The pinned state has no pending-encounter field, so `forest` and `attack`
  // each resolve one deterministic encounter; `look` is flavour and `run`
  // spends the turn without fighting.
  if (command === 'forest') {
    if (state.turns <= 0) return copyLord(state);
    return fight(state, (state.turns + state.level) % MONSTERS.length);
  }

  if (command === 'attack') {
    if (state.turns <= 0) return copyLord(state);
    return fight(state, (state.turns + state.experience) % MONSTERS.length);
  }

  if (command === 'run') {
    if (state.turns <= 0) return copyLord(state);
    const next = copyLord(state);
    next.turns -= 1;
    return next;
  }

  if (command === 'train') {
    if (state.turns <= 0 || state.level >= MAX_LEVEL) return copyLord(state);
    const next = copyLord(state);
    next.turns -= 1;

    const threshold = state.level * TRAIN_EXPERIENCE_PER_LEVEL;
    if (next.experience >= threshold) {
      next.experience -= threshold;
      next.level += 1;
      next.hp = Math.min(next.hp + 5, maxHp(next.level));
      if (next.level % 2 === 0) next.weapon += 1;
      else next.armor += 1;
    }
    return next;
  }

  if (command === 'inn') {
    const next = copyLord(state);
    if (next.gold >= INN_COST && next.hp < maxHp(next.level)) {
      next.gold -= INN_COST;
      next.hp = maxHp(next.level);
    }
    return next;
  }

  if (command === 'dragon') {
    // The dragon is the win condition and is gated on the final level.
    if (state.level < MAX_LEVEL || state.turns <= 0) return copyLord(state);
    const next = copyLord(state);
    next.turns -= 1;
    next.gold += DRAGON_GOLD;
    next.experience += DRAGON_EXPERIENCE;
    next.hp = maxHp(next.level);
    return next;
  }

  const bank = /^bank\s+(deposit|withdraw)\s+(\d+)$/.exec(command);
  if (bank) {
    const amount = Number.parseInt(bank[2], 10);
    if (amount <= 0) return copyLord(state);
    const next = copyLord(state);
    if (bank[1] === 'deposit') {
      const moved = Math.min(amount, next.gold);
      next.gold -= moved;
      next.bank += moved;
    } else {
      const moved = Math.min(amount, next.bank);
      next.bank -= moved;
      next.gold += moved;
    }
    return next;
  }

  return copyLord(state);
}

export const LORD: DoorGame<LordState> = {
  start: (overrides: Partial<LordState> = {}) => ({
    ...LORD_DEFAULTS,
    ...overrides,
  }),

  input: (state, cmd) => lordInput(state, cmd),

  getState: (state) => copyLord(state),

  // The caller persists the returned state; turns are never reset here.
  end: (state) => copyLord(state),
};
