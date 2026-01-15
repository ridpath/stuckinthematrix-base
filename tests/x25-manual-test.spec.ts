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
    console.log('DIAL button found!');
    
    await dialButton.click();
    await page.waitForTimeout(2000);
    
    // Check that status changed from IDLE to something active
    const terminalText = await page.locator('text=/PHREAK_OS_TERMINAL/i').first().innerText();
    console.log('Terminal status:', terminalText);
    
    // Check for "Off-Hook" or "10V" (Active) text in logs
    const logsText = await page.locator('body').innerText();
    const hasOffHook = logsText.includes('Off-Hook') || logsText.includes('10V');
    console.log('Has Off-Hook or 10V:', hasOffHook);
    
    if (hasOffHook) {
      console.log('✓ PhreakingLab opened and DIAL button works!');
    } else {
      console.log('✗ DIAL button clicked but no log output detected');
      console.log('Full page text:', logsText.substring(0, 1000));
    }
  });
});
