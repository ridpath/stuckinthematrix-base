import { Page } from '@playwright/test';

export class GameStateHelper {
  constructor(private page: Page) {}

  async getGameState(): Promise<any> {
    return await this.page.evaluate(() => {
      return (window as any).testGameState || null;
    });
  }

  async setGameStateValue(key: string, value: any) {
    await this.page.evaluate(({ key, value }) => {
      if ((window as any).testSetGameState) {
        (window as any).testSetGameState({ [key]: value });
      }
    }, { key, value });
    // Wait for React to process the state update and re-render
    await this.page.waitForTimeout(500);
  }

  async getValue(key: string): Promise<any> {
    return await this.page.evaluate((k) => {
      const state = (window as any).testGameState;
      return state ? state[k] : null;
    }, key);
  }

  async waitForObjective(timeout: number = 5000): Promise<boolean> {
    const startTime = Date.now();
    while (Date.now() - startTime < timeout) {
      const isComplete = await this.page.evaluate(() => {
        return (window as any).testObjectiveComplete || false;
      });
      
      if (isComplete) return true;
      await this.page.waitForTimeout(200);
    }
    return false;
  }

  async isObjectiveComplete(): Promise<boolean> {
    return await this.page.evaluate(() => {
      return (window as any).testObjectiveComplete || false;
    });
  }

  async getCurrentLevel(): Promise<number> {
    return await this.getValue('level');
  }
}
