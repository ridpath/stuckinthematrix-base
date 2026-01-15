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

  test('Open PhreakingLab and dial Telenet PAD', async ({ page }) => {
    await page.waitForSelector('canvas', { timeout: 15000 });
    await page.waitForTimeout(1000);
    
    await page.evaluate(() => {
      (window as any).testSetGameState({ phreakingActive: true });
    });
    await page.waitForTimeout(2000);

    const dialButton = page.locator('button:has-text("DIAL")').first();
    await expect(dialButton).toBeVisible({ timeout: 10000 });
    console.log('✓ DIAL button found');
    
    await dialButton.click();
    await page.waitForTimeout(1000);
    console.log('✓ Phone picked up');
    
    // Dial Telenet PAD: 8003360437
    const digits = '8003360437';
    for (const digit of digits) {
      const digitButton = page.locator(`button:has-text("${digit}")`).first();
      await digitButton.click();
      await page.waitForTimeout(100);
    }
    console.log('✓ Dialed 8003360437');
    
    // Wait for carrier detection
    await page.waitForTimeout(3000);
    
    const bodyText = await page.locator('body').innerText();
    const hasCarrier = bodyText.includes('CARRIER DETECTED');
    const hasTelenet = bodyText.includes('TELENET');
    
    console.log('Has CARRIER DETECTED:', hasCarrier);
    console.log('Has TELENET:', hasTelenet);
    
    if (hasCarrier && hasTelenet) {
      console.log('✓✓✓ X.25 PAD connection successful!');
    } else {
      console.log('✗ X.25 connection failed');
      console.log('Log output:', bodyText.substring(bodyText.indexOf('PHREAK_OS'), bodyText.indexOf('PHREAK_OS') + 1000));
    }
    
    expect(hasCarrier).toBe(true);
    expect(hasTelenet).toBe(true);
  });
});
