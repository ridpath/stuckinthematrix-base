/**
 * Mutating `window.test*` hooks are a console cheat if shipped to players: they
 * can rewrite lore, levels, attention and save state. They are therefore only
 * installed for `?dev=1` sessions and automated browsers (Playwright sets
 * `navigator.webdriver`). Read-only diagnostics are never gated.
 */
export function shouldInstallTestHooks(isDevMode: boolean, isWebDriver: boolean): boolean {
  return isDevMode || isWebDriver;
}
