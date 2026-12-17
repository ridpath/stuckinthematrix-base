/**
 * Runtime guard for ROP chain state.
 *
 * `activeROPChain` is typed as string[] but the Script Terminal / hex editor
 * can hand the game state a plain string; a string has a `.length`, so the
 * old length checks passed and a text payload satisfied the chain condition
 * (liveplay F12). Always read the chain through this guard.
 */
export function asRopChain(value: unknown): string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
    ? (value as string[])
    : [];
}
