import type { X25Host, X25Network } from '../../types/telecom';
import type { PadCommand } from './parser';
import {
  ADDRESS_INCOMPLETE,
  FACILITY_NOT_AVAILABLE,
  INVALID_COMMAND,
  PARAMETER_NOT_RECOGNIZED,
  REMOTE_HOST_CLEARED,
} from './errors';

/**
 * Session state carried between PAD commands.
 *
 * `commandMode` is an optional extension to the five-field SPEC shape: X.25
 * PADs switch between command mode (`break`) and data mode (`resume`), and the
 * flag has to live somewhere. It is optional so fixtures written against the
 * five pinned fields remain valid. Every executor call returns a fresh object.
 */
export interface PadSessionState {
  network: X25Network;
  profile: number;
  params: Record<string, string>;
  connectedNua: string | null;
  occupancy: number;
  commandMode?: boolean;
}

export interface PadCommandResult {
  lines: string[];
  state: PadSessionState;
  connectedHostId?: string;
  disconnected?: boolean;
}

export interface PadExecuteContext {
  hosts: X25Host[];
  /** Reserved for Task 3.3 occupancy/congestion; exact calls here never use it. */
  rng: () => number;
}

const HELP_LINES = [
  'PAD COMMANDS:',
  '  set <param>:<value>  SET A PARAMETER',
  '  set? <param>         READ A PARAMETER',
  '  par? <param>         READ A PARAMETER',
  '  prof <id>            SELECT PROFILE',
  '  stat                 SESSION STATUS',
  '  call <nua>           CONNECT TO A HOST',
  '  clr                  CLEAR THE CONNECTION',
  '  break                ENTER COMMAND MODE',
  '  resume               RETURN TO DATA MODE',
  '  help                 SHOW THIS LIST',
];

/** State and params are always cloned; callers keep ownership of their state. */
function cloneState(state: PadSessionState): PadSessionState {
  return { ...state, params: { ...state.params } };
}

function executeCall(nua: string, state: PadSessionState, ctx: PadExecuteContext): PadCommandResult {
  // Calling while a host is already connected is a facility conflict in this
  // task. Task 3.3 can add network refusal/congestion on top without changing
  // the shape of this result.
  if (state.connectedNua !== null) {
    return { lines: [FACILITY_NOT_AVAILABLE], state };
  }

  const wanted = nua.toLowerCase();
  const host = ctx.hosts.find((candidate) => candidate.nua.toLowerCase() === wanted);

  if (!host) {
    return { lines: [ADDRESS_INCOMPLETE], state };
  }

  state.connectedNua = host.nua;

  // Task 3.3 adds the stable `id` field to X25Host. Until then the NUA is the
  // stable identifier, so this is forward-compatible without pre-empting it.
  const hostId = (host as X25Host & { id?: string }).id ?? host.nua;
  return { lines: [...host.welcomeMsg], state, connectedHostId: hostId };
}

/**
 * Executes one parsed PAD command against a snapshot of the session.
 *
 * The executor is pure: the caller's state, its `params` map and `ctx.hosts`
 * are never mutated. `ctx.rng` is intentionally unused for the exact-match
 * `call` in Task 3.2; Task 3.3 owns occupancy/congestion randomness.
 */
export function executePadCommand(
  command: PadCommand,
  state: PadSessionState,
  ctx: PadExecuteContext,
): PadCommandResult {
  const next = cloneState(state);

  switch (command.kind) {
    case 'set': {
      if (command.value !== undefined) {
        next.params[command.param] = command.value;
        return {
          lines: [`PARAMETER SET: ${command.param} = ${command.value}`],
          state: next,
        };
      }

      const isSet = Object.prototype.hasOwnProperty.call(next.params, command.param);
      return {
        lines: [`PARAMETER ${command.param}: ${isSet ? next.params[command.param] : 'UNSET'}`],
        state: next,
      };
    }

    case 'profile': {
      const id = Number(command.id);
      if (!Number.isFinite(id)) {
        return { lines: [PARAMETER_NOT_RECOGNIZED], state: next };
      }

      next.profile = id;
      return { lines: [`PROFILE SET: ${command.id}`], state: next };
    }

    case 'stat':
      return {
        lines: [
          `PROFILE: ${next.profile}`,
          `OCCUPANCY: ${next.occupancy}`,
          `CONNECTED NUA: ${next.connectedNua ?? 'NONE'}`,
        ],
        state: next,
      };

    case 'call':
      return executeCall(command.nua, next, ctx);

    case 'clear':
      next.connectedNua = null;
      return { lines: [REMOTE_HOST_CLEARED], state: next, disconnected: true };

    case 'break':
      next.commandMode = true;
      return { lines: ['COMMAND MODE'], state: next };

    case 'resume':
      next.commandMode = false;
      return { lines: ['DATA MODE'], state: next };

    case 'help':
      return { lines: [...HELP_LINES], state: next };

    case 'invalid':
      return { lines: [INVALID_COMMAND], state: next };
  }
}
