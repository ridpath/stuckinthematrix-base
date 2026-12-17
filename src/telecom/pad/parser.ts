/**
 * X.25 PAD command parser.
 *
 * The parser is deliberately syntactic: it trims, splits the command word from
 * its argument, and returns one of the pinned `PadCommand` shapes. It never
 * touches session state and never decides whether a NUA exists; Task 3.3 owns
 * partial-address resolution.
 *
 * Notes on the pinned shapes:
 * - `set 2:1` is the write form; `set? 2` is the read form.
 * - `par? 2` parses to the same read shape as `set? 2` because the command
 *   union has no separate `par` kind.
 * - `set 2:` (empty value) is invalid rather than `value: ''`, so the executor
 *   never has to distinguish an empty write from a read.
 * - Empty or whitespace-only input is `{ kind: 'invalid', raw: '' }`.
 */
export type PadCommand =
  | { kind: 'set'; param: string; value?: string }
  | { kind: 'profile'; id: string }
  | { kind: 'stat' }
  | { kind: 'call'; nua: string }
  | { kind: 'clear' }
  | { kind: 'break' }
  | { kind: 'resume' }
  | { kind: 'help' }
  | { kind: 'invalid'; raw: string };

function invalid(raw: string): PadCommand {
  return { kind: 'invalid', raw };
}

/** Commands that take no argument; anything after them is invalid. */
function noArgument(kind: 'stat' | 'clear' | 'break' | 'resume' | 'help', args: string, raw: string): PadCommand {
  return args === '' ? { kind } : invalid(raw);
}

export function parsePadCommand(raw: string): PadCommand {
  const input = raw.trim();
  if (input === '') return invalid('');

  const separator = input.search(/\s/);
  const word = (separator === -1 ? input : input.slice(0, separator)).toLowerCase();
  const args = separator === -1 ? '' : input.slice(separator + 1).trim();

  switch (word) {
    case 'set': {
      const colon = args.indexOf(':');
      if (colon <= 0 || colon === args.length - 1) return invalid(input);

      const param = args.slice(0, colon);
      const value = args.slice(colon + 1);
      if (/\s/.test(param) || /\s/.test(value)) return invalid(input);

      return { kind: 'set', param, value };
    }

    case 'set?':
    case 'par?': {
      if (args === '' || /\s/.test(args) || args.includes(':')) return invalid(input);
      return { kind: 'set', param: args };
    }

    case 'prof': {
      if (args === '' || /\s/.test(args)) return invalid(input);
      return { kind: 'profile', id: args };
    }

    case 'stat':
      return noArgument('stat', args, input);

    case 'call': {
      if (args === '' || /\s/.test(args)) return invalid(input);
      return { kind: 'call', nua: args };
    }

    case 'clr':
      return noArgument('clear', args, input);

    case 'break':
      return noArgument('break', args, input);

    case 'resume':
      return noArgument('resume', args, input);

    case 'help':
      return noArgument('help', args, input);

    default:
      return invalid(input);
  }
}
