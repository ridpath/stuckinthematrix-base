import { test, expect } from '@playwright/test';
import { NavigationHelper } from './helpers/navigation.helper';

test.describe('X.25 Manual Test', () => {
  let nav: NavigationHelper;

  test.beforeEach(async ({ page }) => {
    nav = new NavigationHelper(page);
    await page.goto('/');
    await nav.skipIntro();
    await nav.waitForLoad();
  });

  test('Open PhreakingLab via testSetGameState', async ({ page }) => {
    await page.waitForSelector('canvas', { timeout: 15000 });
    await page.waitForTimeout(1000);
    
    const result = await page.evaluate(() => {
      if (typeof (window as any).testSetGameState === 'function') {
        (window as any).testSetGameState({ phreakingActive: true });
        const gameState = (window as any).testGameState;
        return {
          success: true,
          phreakingActive: gameState?.phreakingActive,
          level: gameState?.level
        };
      }
      return { success: false };
    });
    
    console.log('Game state after setting:', result);
    await page.waitForTimeout(3000);
    
    const allText = await page.locator('body').innerText();
    console.log('Page text includes HOOK:', allText.includes('HOOK'));
    console.log('Page text first 500 chars:', allText.substring(0, 500));

    const dialButton = page.locator('button:has-text("DIAL")').first();
    await expect(dialButton).toBeVisible({ timeout: 5000 });
    
    await dialButton.click();
    await page.waitForTimeout(500);
    
    await expect(page.locator('text=/dial tone/i')).toBeVisible({ timeout: 3000 });
    console.log('PhreakingLab test passed!');
  });
});
