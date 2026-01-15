import { test, expect } from '@playwright/test';

const BASE_URL = 'http://localhost:3001';

test.describe('PhreakingLab - Comprehensive Special Numbers Test', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
    await page.waitForSelector('canvas', { timeout: 15000 });
    await page.waitForTimeout(1000);
    
    await page.evaluate(() => {
      (window as any).testSetGameState({ phreakingActive: true });
    });
    await page.waitForTimeout(2000);
    
    const dialButton = page.locator('button:has-text("DIAL")').first();
    await dialButton.waitFor({ state: 'visible', timeout: 10000 });
    await dialButton.click();
    await page.waitForTimeout(1000);
  });

  test.describe('Jukebox Easter Eggs', () => {
    const jukeboxNumbers = [
      { number: '8675309', title: 'Jenny (867-5309)', buff: 'SOC_ENG_UNLOCKED' },
      { number: '6345789', title: '634-5789', buff: 'INVULNERABILITY' },
      { number: '7779311', title: '777-9311', buff: 'PTR_HIGHLIGHT' },
      { number: '2813308004', title: '281-330-8004 (Mike Jones)', buff: 'HEAT_RESET' },
      { number: '18002665232', title: 'Hotline Bling', buff: 'TRACE_IMMUNITY' }
    ];

    jukeboxNumbers.forEach(({ number, title, buff }) => {
      test(`should play ${title} when dialing ${number}`, async ({ page }) => {
        for (const digit of number) {
          const digitButton = page.locator(`button:has-text("${digit}")`).first();
          await digitButton.click();
          await page.waitForTimeout(100);
        }
        
        await page.waitForTimeout(3000);
        
        await expect(page.locator('text=/JUKEBOX|TRACK|PLAYING/i')).toBeVisible({ timeout: 5000 });
      });
    });
  });

  test.describe('Emergency Services', () => {
    test('should connect to 911 emergency dispatcher', async ({ page }) => {
      const digitButton9 = page.locator('button:has-text("9")').first();
      const digitButton1 = page.locator('button:has-text("1")').first();
      
      await digitButton9.click();
      await page.waitForTimeout(100);
      await digitButton1.click();
      await page.waitForTimeout(100);
      await digitButton1.click();
      await page.waitForTimeout(3000);
      
      await expect(page.locator('text=/EMERGENCY|911|DISPATCHER/i')).toBeVisible({ timeout: 5000 });
    });

    test('should connect to operator when dialing 0', async ({ page }) => {
      const digitButton0 = page.locator('button:has-text("0")').first();
      await digitButton0.click();
      await page.waitForTimeout(3000);
      
      await expect(page.locator('text=/OPERATOR/i')).toBeVisible({ timeout: 5000 });
    });
  });

  test.describe('HVT Government Directory', () => {
    const hvtNumbers = [
      { number: '2024561414', agency: 'White House', title: 'POTUS Switchboard' },
      { number: '7194742111', agency: 'NORAD', title: 'Cheyenne Mountain' },
      { number: '6326681', agency: 'NORAD (Legacy)', title: 'Red Phone 1955' },
      { number: '3016886311', agency: 'NSA', title: 'Fort Meade' },
      { number: '2023243000', agency: 'FBI', title: 'J. Edgar Hoover Bldg' },
      { number: '8004249090', agency: 'Secret Service', title: 'Historical Trace Line' }
    ];

    hvtNumbers.forEach(({ number, agency, title }) => {
      test(`should connect to ${agency} - ${title}`, async ({ page }) => {
        for (const digit of number) {
          const digitButton = page.locator(`button:has-text("${digit}")`).first();
          await digitButton.click();
          await page.waitForTimeout(100);
        }
        
        await page.waitForTimeout(3000);
        
        await expect(page.locator(`text=/${agency.toUpperCase()}/i`)).toBeVisible({ timeout: 5000 });
      });
    });
  });

  test.describe('Historical Phone Bridges', () => {
    const bridgeNumbers = [
      { number: '9166899123', location: 'Sacramento', title: '916 Bridge' },
      { number: '2136214321', location: 'Los Angeles', title: 'LA Loop' },
      { number: '6046862111', location: 'Vancouver', title: 'Vancouver Bridge' },
      { number: '6020924952', location: 'Phoenix', title: 'WarGames IMSAI' }
    ];

    bridgeNumbers.forEach(({ number, location, title }) => {
      test(`should connect to ${title} in ${location}`, async ({ page }) => {
        for (const digit of number) {
          const digitButton = page.locator(`button:has-text("${digit}")`).first();
          await digitButton.click();
          await page.waitForTimeout(100);
        }
        
        await page.waitForTimeout(3000);
        
        await expect(page.locator('text=/BRIDGE|LOOP|CONFERENCE/i')).toBeVisible({ timeout: 5000 });
      });
    });
  });

  test.describe('X.25 Packet Switching Networks', () => {
    const x25Networks = [
      { number: '8003360437', network: 'Telenet PAD', handshake: 'double_enter' },
      { number: '8003360149', network: 'Tymnet PAD', handshake: 'terminal_identifier' },
      { number: '8008214559', network: 'SprintNet PAD', handshake: 'terminal_type' }
    ];

    x25Networks.forEach(({ number, network, handshake }) => {
      test(`should connect to ${network}`, async ({ page }) => {
        for (const digit of number) {
          const digitButton = page.locator(`button:has-text("${digit}")`).first();
          await digitButton.click();
          await page.waitForTimeout(100);
        }
        
        await page.waitForTimeout(3000);
        
        await expect(page.locator('text=/CARRIER DETECTED/i')).toBeVisible({ timeout: 5000 });
        await expect(page.locator('text=/TELENET|TYMNET|SPRINTNET|PAD/i')).toBeVisible({ timeout: 3000 });
      });
    });

    test('should access NASA Goddard via Telenet NUA 30122', async ({ page }) => {
      await page.fill('input[type="text"]', '8003360437');
      await page.click('button:has-text("DIAL")');
      await page.waitForTimeout(2000);
      
      await page.keyboard.press('Enter');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(1000);
      
      await page.keyboard.type('c 30122');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(2000);
      
      const consoleText = await page.locator('.console-output').textContent();
      expect(consoleText).toMatch(/GODDARD|NASA|VAX/);
    });
  });

  test.describe('BBS (Bulletin Board Systems)', () => {
    const bbsNumbers = [
      { number: '5169386722', name: 'Plovernet', sysop: 'Ward Christensen', baud: '300' },
      { number: '4154943716', name: '8BBS', sysop: 'The Woz', baud: '300' },
      { number: '2128611224', name: "The Plague's Board", baud: '2400' }
    ];

    bbsNumbers.forEach(({ number, name, sysop, baud }) => {
      test(`should connect to ${name} BBS (${baud} baud)`, async ({ page }) => {
        for (const digit of number) {
          const digitButton = page.locator(`button:has-text("${digit}")`).first();
          await digitButton.click();
          await page.waitForTimeout(100);
        }
        
        await page.waitForTimeout(3000);
        
        await expect(page.locator('text=/CARRIER DETECTED/i')).toBeVisible({ timeout: 5000 });
        await expect(page.locator(`text=/${name}/i`)).toBeVisible({ timeout: 3000 });
      });
    });
  });

  test.describe('Wardialing Functionality', () => {
    test('should scan area code 516 and find BBS systems', async ({ page }) => {
      const areaCode = '516';
      
      await page.click('button:has-text("Blue Box")');
      await page.waitForTimeout(500);
      
      const wardialButton = page.locator('button:has-text("Wardial")');
      if (await wardialButton.isVisible()) {
        await wardialButton.click();
        await page.waitForTimeout(500);
        
        await page.fill('input[placeholder*="area code" i]', areaCode);
        await page.click('button:has-text("START SCAN")');
        
        await page.waitForTimeout(10000);
        
        const consoleText = await page.locator('.console-output').textContent();
        expect(consoleText).toMatch(/WARDIALER|CARRIER DETECTED|HIT/);
        expect(consoleText).toContain(areaCode);
      }
    });

    test('should scan area code 415 and discover HP and Woz BBS', async ({ page }) => {
      const areaCode = '415';
      
      const wardialButton = page.locator('button:has-text("Wardial")');
      if (await wardialButton.isVisible()) {
        await wardialButton.click();
        await page.waitForTimeout(500);
        
        await page.fill('input[placeholder*="area code" i]', areaCode);
        await page.click('button:has-text("START SCAN")');
        
        await page.waitForTimeout(10000);
        
        const consoleText = await page.locator('.console-output').textContent();
        expect(consoleText).toMatch(/8BBS|Hewlett-Packard|415857|4154943716/);
      }
    });

    test('should scan area code 213 and find JPL modem pool', async ({ page }) => {
      const areaCode = '213';
      
      const wardialButton = page.locator('button:has-text("Wardial")');
      if (await wardialButton.isVisible()) {
        await wardialButton.click();
        await page.waitForTimeout(500);
        
        await page.fill('input[placeholder*="area code" i]', areaCode);
        await page.click('button:has-text("START SCAN")');
        
        await page.waitForTimeout(10000);
        
        const consoleText = await page.locator('.console-output').textContent();
        expect(consoleText).toMatch(/JPL|Jet Propulsion|213620/);
      }
    });
  });

  test.describe('Phone Box Functionality', () => {
    test('should generate Blue Box 2600Hz tone', async ({ page }) => {
      await page.click('button:has-text("Blue Box")');
      await page.waitForTimeout(500);
      
      const blueBoxButton = page.locator('button:has-text("2600")');
      if (await blueBoxButton.isVisible()) {
        await blueBoxButton.click();
        await page.waitForTimeout(2000);
        
        const consoleText = await page.locator('.console-output').textContent();
        expect(consoleText).toMatch(/2600|SEIZED|TRUNK/i);
      }
    });

    test('should generate Red Box coin tones', async ({ page }) => {
      await page.click('button:has-text("Red Box")');
      await page.waitForTimeout(500);
      
      const quarterButton = page.locator('button:has-text("Quarter")');
      if (await quarterButton.isVisible()) {
        await quarterButton.click();
        await page.waitForTimeout(1000);
        
        const consoleText = await page.locator('.console-output').textContent();
        expect(consoleText).toMatch(/quarter|coin|deposit/i);
      }
    });

    test('should send MF tones with Blue Box', async ({ page }) => {
      await page.click('button:has-text("Blue Box")');
      await page.waitForTimeout(500);
      
      const kpButton = page.locator('button:has-text("KP")');
      if (await kpButton.isVisible()) {
        await kpButton.click();
        await page.waitForTimeout(300);
        
        await page.click('button:has-text("2")');
        await page.waitForTimeout(300);
        
        const stButton = page.locator('button:has-text("ST")');
        await stButton.click();
        await page.waitForTimeout(500);
        
        const consoleText = await page.locator('.console-output').textContent();
        expect(consoleText).toMatch(/KP|ST|MF/i);
      }
    });
  });

  test.describe('X.25 Wardialer Targets', () => {
    const wardialTargets = [
      { prefix: '213620', entity: 'Jet Propulsion Laboratory', type: 'modem_pool' },
      { prefix: '415857', entity: 'Hewlett-Packard Corp', type: 'modem_pool' },
      { prefix: '301921', entity: 'NIST Time/Frequency', type: 'modem_pool' },
      { prefix: '212394', entity: 'NY Tandem Switch (MOD)', type: 'modem_pool' }
    ];

    test('should display wardialer target information', async ({ page }) => {
      for (const target of wardialTargets) {
        const areaCode = target.prefix.substring(0, 3);
        
        const wardialButton = page.locator('button:has-text("Wardial")');
        if (await wardialButton.isVisible()) {
          await wardialButton.click();
          await page.waitForTimeout(500);
          
          await page.fill('input[placeholder*="area code" i]', areaCode);
          await page.click('button:has-text("START SCAN")');
          await page.waitForTimeout(5000);
          
          const stopButton = page.locator('button:has-text("STOP")');
          if (await stopButton.isVisible()) {
            await stopButton.click();
          }
          
          const consoleText = await page.locator('.console-output').textContent();
          console.log(`Testing ${target.entity}: ${consoleText?.substring(0, 200)}`);
        }
      }
    });
  });
});

test.describe('PhreakingLab - Audio and Tone Generation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
    await page.waitForSelector('canvas', { timeout: 15000 });
    await page.waitForTimeout(1000);
    
    await page.evaluate(() => {
      (window as any).testSetGameState({ phreakingActive: true });
    });
    await page.waitForTimeout(2000);
    
    const dialButton = page.locator('button:has-text("DIAL")').first();
    await dialButton.waitFor({ state: 'visible', timeout: 10000 });
    await dialButton.click();
    await page.waitForTimeout(1000);
  });

  test('should generate DTMF tones when pressing number buttons', async ({ page }) => {
    for (let i = 0; i <= 9; i++) {
      await page.click(`button:has-text("${i}")`);
      await page.waitForTimeout(200);
    }
    
    const displayedNumber = await page.locator('.phone-display').textContent();
    expect(displayedNumber).toContain('0123456789');
  });

  test('should clear phone number buffer', async ({ page }) => {
    await page.click('button:has-text("1")');
    await page.click('button:has-text("2")');
    await page.click('button:has-text("3")');
    
    const clearButton = page.locator('button:has-text("CLR")');
    if (await clearButton.isVisible()) {
      await clearButton.click();
      
      const displayedNumber = await page.locator('.phone-display').textContent();
      expect(displayedNumber?.trim()).toBe('');
    }
  });
});
