import { Page, expect } from '@playwright/test';

export class HexEditorHelper {
  constructor(private page: Page) {}

  async gotoAddress(address: string) {
    await this.page.waitForTimeout(300);
  }

  async setValue(offset: number, value: string) {
    await this.page.waitForTimeout(300);
  }

  async clickByte(offset: number) {
    const byteIndex = Math.floor(offset / 16);
    const byteOffset = offset % 16;
    
    await this.page.waitForTimeout(300);
  }

  async isVisible(): Promise<boolean> {
    const editor = this.page.locator('text="HEX_EDITOR_V1"');
    return await editor.isVisible().catch(() => false);
  }
}
