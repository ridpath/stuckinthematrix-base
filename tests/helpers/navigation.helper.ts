import { Page, expect } from '@playwright/test';

export class NavigationHelper {
  constructor(private page: Page) {}

  async skipIntro() {
    const ascendButton = this.page.locator('button:has-text("Ascend")');
    try {
      await ascendButton.waitFor({ state: 'visible', timeout: 15000 });
      await ascendButton.click();
      await this.page.waitForTimeout(2000);
    } catch (e) {
    }

    await this.page.waitForSelector('text=/I understand/i', { timeout: 10000 }).catch(() => {});
    const introButton = this.page.locator('button:has-text("I understand")');
    if (await introButton.isVisible().catch(() => false)) {
      await introButton.click();
      await this.page.waitForTimeout(1000);
    }

    const acceptButton = this.page.locator('button:has-text("Accept")');
    if (await acceptButton.isVisible().catch(() => false)) {
      await acceptButton.click();
      await this.page.waitForTimeout(1000);
    }

    const initiateHackButton = this.page.locator('button:has-text("INITIATE HACK")');
    if (await initiateHackButton.isVisible().catch(() => false)) {
      await initiateHackButton.click();
      await this.page.waitForTimeout(1500);
    }
  }

  async goToLevel(levelNumber: number) {
    await this.page.evaluate((level) => {
      (window as any).testJumpToLevel = level;
    }, levelNumber);
    
    await this.page.keyboard.press('Control+Shift+L');
    await this.page.waitForTimeout(500);
    
    const currentLevel = await this.page.evaluate(() => {
      const state = (window as any).gameState;
      return state ? state.level : null;
    });
    
    if (currentLevel !== levelNumber) {
      await this.page.evaluate((level) => {
        const event = new KeyboardEvent('keydown', { key: '/', ctrlKey: true, shiftKey: true });
        window.dispatchEvent(event);
        
        setTimeout(() => {
          if ((window as any).setGameState) {
            (window as any).setGameState((prev: any) => ({ ...prev, level }));
          }
        }, 100);
      }, levelNumber);
      
      await this.page.waitForTimeout(1000);
    }
  }

  async waitForLoad() {
    await this.page.waitForLoadState('networkidle');
    await this.page.waitForTimeout(500);
  }

  async openMemoryScanner() {
    await this.page.keyboard.press('Alt+1');
    await this.page.waitForTimeout(300);
    const scanner = this.page.locator('[data-window-id="memory-scanner"]');
    await expect(scanner).toBeVisible({ timeout: 5000 });
  }

  async openHexEditor() {
    await this.page.keyboard.press('Alt+2');
    await this.page.waitForTimeout(300);
    const editor = this.page.locator('[data-window-id="hex-editor"]');
    await expect(editor).toBeVisible({ timeout: 5000 });
  }

  async openExploitWorkshop() {
    await this.page.keyboard.press('Alt+4');
    await this.page.waitForTimeout(300);
  }
}
