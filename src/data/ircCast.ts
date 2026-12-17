/**
 * The old-school cast that keeps #underground populated between the game's
 * named regulars, plus the channel list the client answers /channels from.
 *
 * Everything here is presentation text. Nothing writes game state, so the
 * module is safe to import from components and from tests.
 */

/** The five old-school handles the owner asked to add to the main channel. */
export const IRC_EXTRA_CAST = ['SIGTERM', 'Shakes', 'Temujin', 'Oclet', 'Burrows'] as const;

export interface IrcChannel {
  name: string;
  users: number;
  topic: string;
  locked: boolean;
}

export const IRC_CHANNELS: IrcChannel[] = [
  { name: '#underground', users: 219, topic: 'The simulation is only as stable as your belief in it.', locked: false },
  { name: '#dps', users: 7, topic: "Dead People's Society - invite only.", locked: true },
];

export interface IrcIdentity {
  nick: string;
  realName: string;
  channels: string[];
  mode: 'op' | 'voice' | 'none';
}

export const IRC_IDENTITIES: Record<string, IrcIdentity> = {
  SIGTERM: { nick: 'SIGTERM', realName: 'SIGTERM', channels: ['#underground', '#dps'], mode: 'voice' },
  Shakes: { nick: 'Shakes', realName: 'Shakes', channels: ['#underground', '#dps'], mode: 'voice' },
  Temujin: { nick: 'Temujin', realName: 'Temujin', channels: ['#underground', '#dps'], mode: 'voice' },
  Oclet: { nick: 'Oclet', realName: 'Oclet', channels: ['#underground', '#dps'], mode: 'voice' },
  Burrows: { nick: 'Burrows', realName: 'Burrows', channels: ['#underground', '#dps'], mode: 'voice' },
  Overfien: { nick: 'Overfien', realName: 'Overfien', channels: ['#underground', '#dps'], mode: 'op' },
  Vulgar: { nick: 'Vulgar', realName: 'Vulgar', channels: ['#underground', '#dps'], mode: 'op' },
  jduck: { nick: 'jduck', realName: 'jduck', channels: ['#underground'], mode: 'voice' },
  elfmaster: { nick: 'elfmaster', realName: 'elfmaster', channels: ['#underground'], mode: 'voice' },
};

// Lookup by lowercased handle, so /whois sigterm and /whois SIGTERM agree.
const _IDENTITY_BY_LOWER_NICK: Record<string, IrcIdentity> = Object.fromEntries(
  Object.values(IRC_IDENTITIES).map(identity => [identity.nick.toLowerCase(), identity])
);

/** Case-insensitive lookup; returns null for a handle we do not know. */
export function whoisFor(nick: string): IrcIdentity | null {
  const key = nick.trim().toLowerCase();
  if (!key) return null;
  return _IDENTITY_BY_LOWER_NICK[key] ?? null;
}

/**
 * BitchX-style whois lines for a handle. Empty for an unknown nick; the UI is
 * responsible for the "No such nick" message.
 */
export function whoisLines(nick: string): string[] {
  const identity = whoisFor(nick);
  if (!identity) return [];

  const lines = [
    `${identity.nick} is ${identity.nick.toLowerCase()}@irc.underground.net * ${identity.realName}`,
    `${identity.nick} is on channels: ${identity.channels.join(' ')}`,
  ];

  if (identity.mode !== 'none') {
    const flag = identity.mode === 'op' ? '+o' : '+v';
    lines.push(`${identity.nick} is ${flag} on ${identity.channels[0]}`);
  }

  return lines;
}
