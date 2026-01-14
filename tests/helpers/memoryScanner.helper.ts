import { Page, expect, Locator } from '@playwright/test';

export class MemoryScannerHelper {
  constructor(private page: Page) {}

  async scan(value: string, type: '4byte' | 'float' | 'bool' = '4byte', scanType: 'exact' | 'changed' | 'increased' | 'decreased' = 'exact') {
    const valueTypeSelect = this.page.locator('select[name="valueType"]');
    await valueTypeSelect.selectOption(type);

    const scanTypeSelect = this.page.locator('select[name="scanType"]');
    await scanTypeSelect.selectOption(scanType);

    if (scanType === 'exact') {
      const searchInput = this.page.locator('input[name="searchValue"]');
      await searchInput.fill(value);
    }

    const firstScanButton = this.page.locator('button:has-text("First Scan")');
    await firstScanButton.click();
    
    await this.page.waitForTimeout(500);
  }

  async nextScan() {
    const nextScanButton = this.page.locator('button:has-text("Next Scan")');
    await nextScanButton.click();
    await this.page.waitForTimeout(500);
  }

  async getResults(): Promise<number> {
    const resultsText = await this.page.locator('text=/Found: \\d+/').textContent();
    if (!resultsText) return 0;
    const match = resultsText.match(/Found: (\d+)/);
    return match ? parseInt(match[1]) : 0;
  }

  async watchFirstResult() {
    const watchButtons = this.page.locator('button:has-text("[Watch]")');
    const count = await watchButtons.count();
    if (count > 0) {
      await watchButtons.first().click();
      await this.page.waitForTimeout(300);
    }
  }

  async editFirstStoredAddress(value: string) {
    const editButton = this.page.locator('button:has-text("EDIT")').first();
    await editButton.click();
    await this.page.waitForTimeout(200);

    const input = this.page.locator('input[type="text"]').last();
    await input.fill(value);
    await input.press('Enter');
    await this.page.waitForTimeout(500);
  }

  async getStoredAddressValue(index: number = 0): Promise<string> {
    const valueLocators = this.page.locator('.text-green-400').filter({ hasText: /^[0-9]+$/ });
    const count = await valueLocators.count();
    if (count > index) {
      return (await valueLocators.nth(index).textContent()) || '0';
    }
    return '0';
  }
}
