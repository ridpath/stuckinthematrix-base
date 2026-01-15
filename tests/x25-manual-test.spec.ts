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

  test('Open PhreakingLab via emergency phone button', async ({ page }) => {
    await page.waitForTimeout(2000);
    
    const phoneButton = page.locator('button[title="EMERGENCY ANALOG LINE"]');
    await expect(phoneButton).toBeVisible({ timeout: 10000 });
    
    await phoneButton.click();
    await page.waitForTimeout(1500);

    const hookButton = page.locator('button:has-text("HOOK")').first();
    await expect(hookButton).toBeVisible({ timeout: 5000 });
  });
});
