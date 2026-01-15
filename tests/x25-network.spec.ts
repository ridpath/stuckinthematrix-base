import { test, expect } from '@playwright/test';
import { NavigationHelper } from './helpers/navigation.helper';

test.describe('X.25 Packet-Switching Network', () => {
  let nav: NavigationHelper;

  test.beforeEach(async ({ page }) => {
    nav = new NavigationHelper(page);
    await page.goto('/');
    await nav.skipIntro();
    await nav.waitForLoad();
  });

  test('Telenet PAD: Connect to NASA Goddard (NUA 30122)', async ({ page }) => {
    // Wait for main game to load
    await page.waitForSelector('canvas', { timeout: 15000 });
    await page.waitForTimeout(1000);
    
    // Open PhreakingLab
    await page.evaluate(() => {
      (window as any).testSetGameState({ phreakingActive: true });
    });
    await page.waitForTimeout(2000);

    // Pick up phone
    const dialButton = page.locator('button:has-text("DIAL")').first();
    await expect(dialButton).toBeVisible({ timeout: 10000 });
    await dialButton.click();
    await page.waitForTimeout(1000);

    // Dial Telenet PAD number: 8003360437
    const digits = '8003360437';
    for (const digit of digits) {
      const digitButton = page.locator(`button:has-text("${digit}")`).first();
      await digitButton.click();
      await page.waitForTimeout(100);
    }

    // Wait for connection
    await page.waitForTimeout(3000);

    // Verify carrier detected
    await expect(page.locator('text=/CARRIER DETECTED/i')).toBeVisible({ timeout: 5000 });

    // Verify Telenet PAD prompt appears
    await expect(page.locator('text=/TELENET PAD/i')).toBeVisible({ timeout: 3000 });
    await expect(page.locator('text=/Press ENTER twice/i')).toBeVisible({ timeout: 3000 });

    // Find X.25 command input and press Enter twice for Telenet handshake
    const x25Input = page.locator('input[placeholder*="Press ENTER"]');
    await expect(x25Input).toBeVisible({ timeout: 3000 });
    
    await x25Input.press('Enter');
    await page.waitForTimeout(300);
    await x25Input.press('Enter');
    await page.waitForTimeout(500);

    // Verify @ prompt appears
    await expect(page.locator('text=/@/i')).toBeVisible({ timeout: 3000 });

    // Connect to NASA Goddard NUA
    await x25Input.fill('c 30122');
    await x25Input.press('Enter');
    await page.waitForTimeout(2000);

    // Verify connection to NASA Goddard
    await expect(page.locator('text=/NASA GODDARD/i')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('text=/VAX\/VMS/i')).toBeVisible({ timeout: 3000 });

    // Verify heat freeze message
    await expect(page.locator('text=/WATCHDOG HEAT FROZEN/i')).toBeVisible({ timeout: 3000 });

    // Verify X.25 tutorial trigger
    await expect(page.locator('text=/MORPHEUS.*backbone of the network/i')).toBeVisible({ timeout: 3000 });
  });

  test('Tymnet PAD: Connect to NASA Science Network (NUA nsn)', async ({ page }) => {
    await page.waitForSelector('canvas', { timeout: 15000 });
    await page.waitForTimeout(1000);
    
    await page.evaluate(() => {
      (window as any).testSetGameState({ phreakingActive: true });
    });
    await page.waitForTimeout(2000);

    const dialButton = page.locator('button:has-text("DIAL")').first();
    await expect(dialButton).toBeVisible({ timeout: 10000 });
    await dialButton.click();
    await page.waitForTimeout(1000);

    // Dial Tymnet PAD: 8003360149
    const digits = '8003360149';
    for (const digit of digits) {
      const digitButton = page.locator(`button:has-text("${digit}")`).first();
      await digitButton.click();
      await page.waitForTimeout(100);
    }

    await page.waitForTimeout(3000);
    await expect(page.locator('text=/CARRIER DETECTED/i')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('text=/TYMNET/i')).toBeVisible({ timeout: 3000 });

    // Tymnet handshake: type 'a' at terminal identifier prompt
    const x25Input = page.locator('input[placeholder*="Terminal ID"]');
    await expect(x25Input).toBeVisible({ timeout: 3000 });
    
    await x25Input.fill('a');
    await x25Input.press('Enter');
    await page.waitForTimeout(500);

    // Verify login prompt
    await expect(page.locator('text=/please log in/i')).toBeVisible({ timeout: 3000 });

    // Connect to NSN
    await x25Input.fill('c nsn');
    await x25Input.press('Enter');
    await page.waitForTimeout(2000);

    // Verify connection
    await expect(page.locator('text=/NASA SCIENCE NETWORK/i')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('text=/SPAN/i')).toBeVisible({ timeout: 3000 });
  });

  test('SprintNet PAD: Connect to Citibank (NUA 21255)', async ({ page }) => {
    await page.waitForSelector('canvas', { timeout: 15000 });
    await page.waitForTimeout(1000);
    
    await page.evaluate(() => {
      (window as any).testSetGameState({ phreakingActive: true });
    });
    await page.waitForTimeout(2000);

    const dialButton = page.locator('button:has-text("DIAL")').first();
    await expect(dialButton).toBeVisible({ timeout: 10000 });
    await dialButton.click();
    await page.waitForTimeout(1000);

    // Dial SprintNet PAD: 8008214559
    const digits = '8008214559';
    for (const digit of digits) {
      const digitButton = page.locator(`button:has-text("${digit}")`).first();
      await digitButton.click();
      await page.waitForTimeout(100);
    }

    await page.waitForTimeout(3000);
    await expect(page.locator('text=/CARRIER DETECTED/i')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('text=/SPRINTNET/i')).toBeVisible({ timeout: 3000 });

    // SprintNet handshake: enter any terminal type
    const x25Input = page.locator('input[placeholder*="Terminal"]');
    await expect(x25Input).toBeVisible({ timeout: 3000 });
    
    await x25Input.fill('VT100');
    await x25Input.press('Enter');
    await page.waitForTimeout(500);

    // Verify @ prompt
    await expect(page.locator('text=/@/i')).toBeVisible({ timeout: 3000 });

    // Connect to Citibank
    await x25Input.fill('c 21255');
    await x25Input.press('Enter');
    await page.waitForTimeout(2000);

    // Verify connection
    await expect(page.locator('text=/CITIBANK/i')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('text=/IBM.*MVS/i')).toBeVisible({ timeout: 3000 });
  });

  test('X.25 Help Command: List available NUAs', async ({ page }) => {
    await page.waitForSelector('canvas', { timeout: 15000 });
    await page.waitForTimeout(1000);
    
    await page.evaluate(() => {
      (window as any).testSetGameState({ phreakingActive: true });
    });
    await page.waitForTimeout(2000);

    const dialButton = page.locator('button:has-text("DIAL")').first();
    await expect(dialButton).toBeVisible({ timeout: 10000 });
    await dialButton.click();
    await page.waitForTimeout(1000);

    // Dial Telenet
    const digits = '8003360437';
    for (const digit of digits) {
      const digitButton = page.locator(`button:has-text("${digit}")`).first();
      await digitButton.click();
      await page.waitForTimeout(100);
    }

    await page.waitForTimeout(3000);

    const x25Input = page.locator('input[placeholder*="Press ENTER"]');
    await expect(x25Input).toBeVisible({ timeout: 3000 });
    
    // Complete handshake
    await x25Input.press('Enter');
    await page.waitForTimeout(300);
    await x25Input.press('Enter');
    await page.waitForTimeout(500);

    // Type help command
    await x25Input.fill('help');
    await x25Input.press('Enter');
    await page.waitForTimeout(500);

    // Verify NUAs are listed
    await expect(page.locator('text=/AVAILABLE NUAs/i')).toBeVisible({ timeout: 3000 });
    await expect(page.locator('text=/30122.*NASA Goddard/i')).toBeVisible({ timeout: 2000 });
    await expect(page.locator('text=/41548.*Lawrence Berkeley/i')).toBeVisible({ timeout: 2000 });
  });

  test('X.25 Disconnect Command', async ({ page }) => {
    await page.waitForSelector('canvas', { timeout: 15000 });
    await page.waitForTimeout(1000);
    
    await page.evaluate(() => {
      (window as any).testSetGameState({ phreakingActive: true });
    });
    await page.waitForTimeout(2000);

    const dialButton = page.locator('button:has-text("DIAL")').first();
    await expect(dialButton).toBeVisible({ timeout: 10000 });
    await dialButton.click();
    await page.waitForTimeout(1000);

    // Dial and connect
    const digits = '8003360437';
    for (const digit of digits) {
      const digitButton = page.locator(`button:has-text("${digit}")`).first();
      await digitButton.click();
      await page.waitForTimeout(100);
    }

    await page.waitForTimeout(3000);

    const x25Input = page.locator('input[placeholder*="Press ENTER"]');
    await x25Input.press('Enter');
    await page.waitForTimeout(300);
    await x25Input.press('Enter');
    await page.waitForTimeout(500);

    // Disconnect
    await x25Input.fill('disconnect');
    await x25Input.press('Enter');
    await page.waitForTimeout(500);

    // Verify disconnection
    await expect(page.locator('text=/DISCONNECTED/i')).toBeVisible({ timeout: 3000 });
  });

  test('X.25 Invalid NUA: Error handling', async ({ page }) => {
    await page.waitForSelector('canvas', { timeout: 15000 });
    await page.waitForTimeout(1000);
    
    await page.evaluate(() => {
      (window as any).testSetGameState({ phreakingActive: true });
    });
    await page.waitForTimeout(2000);

    const dialButton = page.locator('button:has-text("DIAL")').first();
    await expect(dialButton).toBeVisible({ timeout: 10000 });
    await dialButton.click();
    await page.waitForTimeout(1000);

    // Dial Telenet
    const digits = '8003360437';
    for (const digit of digits) {
      const digitButton = page.locator(`button:has-text("${digit}")`).first();
      await digitButton.click();
      await page.waitForTimeout(100);
    }

    await page.waitForTimeout(3000);

    const x25Input = page.locator('input[placeholder*="Press ENTER"]');
    await x25Input.press('Enter');
    await page.waitForTimeout(300);
    await x25Input.press('Enter');
    await page.waitForTimeout(500);

    // Try invalid NUA
    await x25Input.fill('c 99999');
    await x25Input.press('Enter');
    await page.waitForTimeout(1000);

    // Verify error message
    await expect(page.locator('text=/NETWORK ERROR.*NOT REACHABLE/i')).toBeVisible({ timeout: 3000 });
  });
});
