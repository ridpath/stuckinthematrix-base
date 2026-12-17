/**
 * LENA151 EXECUTABLE FACTORY
 * 
 * Creates pre-configured LenaExecutable objects for each tutorial.
 * Each factory function builds a complete PE structure with:
 * - Accurate section layout
 * - Import tables
 * - String references
 * - Crack points specific to that tutorial
 */

import { LenaExecutable, PEHeader, PESection, PEImport, PEString, CrackPoint } from './lenaExecutableLoader';

/**
 * Helper to create a basic PE header (common across most tutorials)
 */
function createBasicPEHeader(): PEHeader {
  return {
    imageBase: '0x00400000',
    entryPoint: '0x00401000',
    sizeOfImage: 0x8000,        // 32KB typical for small apps
    fileAlignment: 0x200,        // 512 bytes
    sectionAlignment: 0x1000,    // 4KB
    subsystem: 'WINDOWS_GUI',
    characteristics: ['EXECUTABLE_IMAGE', '32BIT_MACHINE']
  };
}

/**
 * Helper to create .text section (code)
 */
function createTextSection(code: string): PESection {
  return {
    name: '.text',
    virtualAddress: '0x00001000',
    virtualSize: 0x2000,
    rawSize: 0x2000,
    characteristics: ['CODE', 'EXECUTE', 'READ'],
    rawData: hexToBytes(code)
  };
}

/**
 * Helper to create .data section (initialized data)
 */
function createDataSection(data: string): PESection {
  return {
    name: '.data',
    virtualAddress: '0x00003000',
    virtualSize: 0x1000,
    rawSize: 0x1000,
    characteristics: ['INITIALIZED_DATA', 'READ', 'WRITE'],
    rawData: hexToBytes(data)
  };
}

/**
 * Helper to create .rsrc section (resources)
 */
function createResourceSection(): PESection {
  return {
    name: '.rsrc',
    virtualAddress: '0x00004000',
    virtualSize: 0x1000,
    rawSize: 0x1000,
    characteristics: ['INITIALIZED_DATA', 'READ'],
    rawData: new Uint8Array(0x1000) // Placeholder
  };
}

/**
 * Common imports for Windows GUI apps
 */
function createCommonImports(): PEImport[] {
  return [
    {
      dll: 'KERNEL32.dll',
      functions: [
        { name: 'ExitProcess', address: '0x00402000' },
        { name: 'GetModuleHandleA', address: '0x00402004' },
        { name: 'GetProcAddress', address: '0x00402008' },
        { name: 'LoadLibraryA', address: '0x0040200C' }
      ]
    },
    {
      dll: 'USER32.dll',
      functions: [
        { name: 'MessageBoxA', address: '0x00402010' },
        { name: 'DialogBoxParamA', address: '0x00402014' },
        { name: 'EndDialog', address: '0x00402018' },
        { name: 'GetDlgItemTextA', address: '0x0040201C' }
      ]
    }
  ];
}

/**
 * Convert hex string to Uint8Array (internal helper)
 */
function hexToBytes(hex: string): Uint8Array {
  const clean = hex.replace(/\s/g, '');
  const bytes = new Uint8Array(clean.length / 2);
  for (let i = 0; i < clean.length; i += 2) {
    bytes[i / 2] = parseInt(clean.substr(i, 2), 16);
  }
  return bytes;
}

/**
 * TUTORIAL 1: Basic Conditional Jump Patch (reverseMe.exe)
 * 
 * The classic "JE → JMP" or "JE → NOP NOP" patch.
 * The nag screen check is a simple conditional jump.
 */
export function createTutorial1(): LenaExecutable {
  // Simplified code section with the critical jump
  const codeHex = 
    // ... prologue code ...
    '55 8B EC 83 EC 10 ' +                    // Function prologue
    '68 00 30 40 00 ' +                        // PUSH offset "Enter Password"
    'E8 50 00 00 00 ' +                        // CALL GetDlgItemTextA
    '68 10 30 40 00 ' +                        // PUSH offset "CRACKED"
    '68 20 30 40 00 ' +                        // PUSH offset user_input
    'E8 40 00 00 00 ' +                        // CALL lstrcmpA
    '85 C0 ' +                                 // TEST EAX, EAX (compare result)
    '74 0A ' +                                 // JE SHORT +10 (0x0040101C) <- CRACK POINT!
    '68 30 30 40 00 ' +                        // PUSH offset "Wrong!"
    'E8 30 00 00 00 ' +                        // CALL MessageBoxA
    'EB 08 ' +                                 // JMP SHORT +8 (skip success message)
    '68 40 30 40 00 ' +                        // PUSH offset "Correct!"
    'E8 20 00 00 00 ' +                        // CALL MessageBoxA
    'C9 C3';                                   // LEAVE; RET
  
  // Pad to section size
  const codeBytes = hexToBytes(codeHex);
  const paddedCode = new Uint8Array(0x2000);
  paddedCode.set(codeBytes, 0);
  
  // Data section with strings
  const dataHex =
    // Offset 0x00 (0x00403000)
    '45 6E 74 65 72 20 50 61 73 73 77 6F 72 64 00 ' + // "Enter Password"
    // Offset 0x10 (0x00403010)
    '43 52 41 43 4B 45 44 00 ' +                      // "CRACKED"
    // Offset 0x20 (0x00403020) - user input buffer
    '00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 ' +
    // Offset 0x30 (0x00403030)
    '57 72 6F 6E 67 21 00 ' +                         // "Wrong!"
    // Offset 0x40 (0x00403040)
    '43 6F 72 72 65 63 74 21 00';                     // "Correct!"
  
  const dataBytes = hexToBytes(dataHex);
  const paddedData = new Uint8Array(0x1000);
  paddedData.set(dataBytes, 0);
  
  return {
    pe: createBasicPEHeader(),
    sections: [
      {
        name: '.text',
        virtualAddress: '0x00001000',
        virtualSize: 0x2000,
        rawSize: 0x2000,
        characteristics: ['CODE', 'EXECUTE', 'READ'],
        rawData: paddedCode
      },
      {
        name: '.data',
        virtualAddress: '0x00003000',
        virtualSize: 0x1000,
        rawSize: 0x1000,
        characteristics: ['INITIALIZED_DATA', 'READ', 'WRITE'],
        rawData: paddedData
      },
      createResourceSection()
    ],
    imports: createCommonImports(),
    strings: [
      { offset: '0x00403000', value: 'Enter Password', section: '.data', encoding: 'ASCII' },
      { offset: '0x00403010', value: 'CRACKED', section: '.data', encoding: 'ASCII' },
      { offset: '0x00403030', value: 'Wrong!', section: '.data', encoding: 'ASCII' },
      { offset: '0x00403040', value: 'Correct!', section: '.data', encoding: 'ASCII' }
    ],
    crackPoints: [
      {
        id: 'tut1_jmp_patch',
        type: 'jmp',
        address: '0x00401012',  // Location of the JE instruction
        section: '.text',
        originalBytes: '74 0A',
        patchBytes: 'EB 0A',    // Change JE to JMP (always take the "correct" path)
        instruction: 'JE SHORT +10',
        description: 'Nag screen conditional jump - bypasses password check',
        hints: [
          'The password check uses lstrcmpA to compare strings.',
          'After the comparison, TEST EAX, EAX checks if they match (0 = match).',
          'JE (Jump if Equal/Zero) will jump if the password is CORRECT.',
          'To always show "Correct!", change JE to JMP (unconditional jump).',
          'In hex: 74 becomes EB (both are short jumps, same displacement).'
        ]
      },
      {
        id: 'tut1_nop_patch',
        type: 'patch',
        address: '0x00401012',  // Same location, alternative solution
        section: '.text',
        originalBytes: '74 0A',
        patchBytes: '90 90',    // NOP out the jump entirely
        instruction: 'JE SHORT +10',
        description: 'Alternative: NOP the conditional jump',
        hints: [
          'Instead of changing the jump type, you can NOP it out.',
          'Two NOP instructions (0x90) will replace the 2-byte JE.',
          'This makes the code fall through to the "Wrong!" message, then JMP over it.',
          'Wait, that won\'t work! You need to patch the NEXT JMP instead.',
          'Actually, changing JE→JMP is the cleaner solution here.'
        ]
      }
    ],
    lena: {
      tutorialNumber: 1,
      title: 'Olly + assembler + basic reverseme',
      difficulty: 1,
      techniques: ['Conditional Jump Patching', 'String Comparison Analysis', 'JE to JMP'],
      solutionHints: [
        'Open MemoryScanner and scan the .text section.',
        'Look for the pattern "74 0A" (JE SHORT).',
        'This jump decides whether to show "Wrong!" or "Correct!".',
        'Change 74 to EB to make it always jump (unconditional).',
        'Or find the actual password string and modify it in memory!'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 2: Key Check (keyfiling.exe)
 * 
 * Serial key validation using string comparison.
 * Multiple approaches: patch the comparison, or modify the hardcoded key.
 */
export function createTutorial2(): LenaExecutable {
  const codeHex =
    '55 8B EC 83 EC 10 ' +                    // Function prologue
    '68 00 30 40 00 ' +                        // PUSH offset "Enter Serial"
    'E8 50 00 00 00 ' +                        // CALL GetDlgItemTextA
    '68 10 30 40 00 ' +                        // PUSH offset "12345-ABCDE-67890"
    '68 20 30 40 00 ' +                        // PUSH offset user_serial
    'E8 40 00 00 00 ' +                        // CALL lstrcmpA
    '85 C0 ' +                                 // TEST EAX, EAX
    '75 0A ' +                                 // JNZ SHORT +10 (skip success if NOT zero)
    '68 40 30 40 00 ' +                        // PUSH offset "Registered!"
    'E8 30 00 00 00 ' +                        // CALL MessageBoxA
    'EB 08 ' +                                 // JMP SHORT +8
    '68 50 30 40 00 ' +                        // PUSH offset "Invalid Serial"
    'E8 20 00 00 00 ' +                        // CALL MessageBoxA
    'C9 C3';
  
  const dataHex =
    '45 6E 74 65 72 20 53 65 72 69 61 6C 00 ' +                                      // "Enter Serial"
    '31 32 33 34 35 2D 41 42 43 44 45 2D 36 37 38 39 30 00 ' +                       // "12345-ABCDE-67890"
    '00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 ' +                 // user_serial buffer
    '52 65 67 69 73 74 65 72 65 64 21 00 ' +                                        // "Registered!"
    '49 6E 76 61 6C 69 64 20 53 65 72 69 61 6C 00';                                 // "Invalid Serial"
  
  const codeBytes = hexToBytes(codeHex);
  const paddedCode = new Uint8Array(0x2000);
  paddedCode.set(codeBytes, 0);
  
  const dataBytes = hexToBytes(dataHex);
  const paddedData = new Uint8Array(0x1000);
  paddedData.set(dataBytes, 0);
  
  return {
    pe: createBasicPEHeader(),
    sections: [
      {
        name: '.text',
        virtualAddress: '0x00001000',
        virtualSize: 0x2000,
        rawSize: 0x2000,
        characteristics: ['CODE', 'EXECUTE', 'READ'],
        rawData: paddedCode
      },
      {
        name: '.data',
        virtualAddress: '0x00003000',
        virtualSize: 0x1000,
        rawSize: 0x1000,
        characteristics: ['INITIALIZED_DATA', 'READ', 'WRITE'],
        rawData: paddedData
      }
    ],
    imports: createCommonImports(),
    strings: [
      { offset: '0x00403000', value: 'Enter Serial', section: '.data', encoding: 'ASCII' },
      { offset: '0x00403010', value: '12345-ABCDE-67890', section: '.data', encoding: 'ASCII' },
      { offset: '0x00403040', value: 'Registered!', section: '.data', encoding: 'ASCII' },
      { offset: '0x00403050', value: 'Invalid Serial', section: '.data', encoding: 'ASCII' }
    ],
    crackPoints: [
      {
        id: 'tut2_jnz_patch',
        type: 'jmp',
        address: '0x00401012',
        section: '.text',
        originalBytes: '75 0A',
        patchBytes: '90 90',    // NOP the JNZ so it always shows "Registered!"
        instruction: 'JNZ SHORT +10',
        description: 'Key validation conditional - NOPs out the "fail" jump',
        hints: [
          'After lstrcmpA, the result is in EAX (0 if strings match).',
          'JNZ jumps if NOT zero (i.e., if passwords DON\'T match).',
          'NOPing this jump makes it fall through to "Registered!" always.',
          'Alternative: Change JNZ (75) to JMP (EB) to invert the logic.'
        ]
      },
      {
        id: 'tut2_serial_modify',
        type: 'key',
        address: '0x00403010',
        section: '.data',
        originalBytes: '31 32 33 34 35 2D 41 42 43 44 45 2D 36 37 38 39 30',
        patchBytes: '41 41 41 41 41 2D 41 41 41 41 41 2D 41 41 41 41 41', // "AAAAA-AAAAA-AAAAA"
        instruction: 'DB "12345-ABCDE-67890"',
        description: 'Modify the hardcoded serial to match your input',
        hints: [
          'Instead of patching code, you can modify the stored serial key.',
          'Find the string "12345-ABCDE-67890" in the .data section.',
          'Replace it with your own input (e.g., "AAAAA-AAAAA-AAAAA").',
          'Now when you enter "AAAAA-AAAAA-AAAAA", it will match!',
          'This is "keyfiling" - you create the key by modifying the check.'
        ]
      }
    ],
    lena: {
      tutorialNumber: 2,
      title: 'Keyfiling + assembler',
      difficulty: 1,
      techniques: ['Serial Key Validation', 'String Patching', 'JNZ to NOP'],
      solutionHints: [
        'Search for the string "12345-ABCDE-67890" in memory.',
        'You can either patch the jump (JNZ → NOP NOP) or modify the key itself.',
        'Patching the key is more elegant - it teaches you about data modification.',
        'Use HexEditor to change the bytes at 0x00403010.'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 3: Time Trial (trial.exe)
 * 
 * Time-based restrictions. Need to patch the timer check or modify the stored time value.
 */
export function createTutorial3(): LenaExecutable {
  const codeHex =
    '55 8B EC 83 EC 10 ' +                    // Function prologue
    'A1 00 30 40 00 ' +                        // MOV EAX, [timer_value] (0x00403000)
    '83 F8 00 ' +                              // CMP EAX, 0
    '7F 0A ' +                                 // JG SHORT +10 (if time > 0, continue)
    '68 10 30 40 00 ' +                        // PUSH offset "Trial Expired!"
    'E8 40 00 00 00 ' +                        // CALL MessageBoxA
    'E8 50 00 00 00 ' +                        // CALL ExitProcess
    'FF 0D 00 30 40 00 ' +                     // DEC [timer_value] (decrease time)
    'C9 C3';                                   // LEAVE; RET
  
  const dataHex =
    '1E 00 00 00 ' +                           // Timer value (30 uses remaining)
    '54 72 69 61 6C 20 45 78 70 69 72 65 64 21 00'; // "Trial Expired!"
  
  const codeBytes = hexToBytes(codeHex);
  const paddedCode = new Uint8Array(0x2000);
  paddedCode.set(codeBytes, 0);
  
  const dataBytes = hexToBytes(dataHex);
  const paddedData = new Uint8Array(0x1000);
  paddedData.set(dataBytes, 0);
  
  return {
    pe: createBasicPEHeader(),
    sections: [
      {
        name: '.text',
        virtualAddress: '0x00001000',
        virtualSize: 0x2000,
        rawSize: 0x2000,
        characteristics: ['CODE', 'EXECUTE', 'READ'],
        rawData: paddedCode
      },
      {
        name: '.data',
        virtualAddress: '0x00003000',
        virtualSize: 0x1000,
        rawSize: 0x1000,
        characteristics: ['INITIALIZED_DATA', 'READ', 'WRITE'],
        rawData: paddedData
      }
    ],
    imports: createCommonImports(),
    strings: [
      { offset: '0x00403010', value: 'Trial Expired!', section: '.data', encoding: 'ASCII' }
    ],
    crackPoints: [
      {
        id: 'tut3_time_patch',
        type: 'cmp',
        address: '0x00401008',
        section: '.text',
        originalBytes: '7F 0A',
        patchBytes: '90 90',    // NOP the JG so it never shows expiration
        instruction: 'JG SHORT +10',
        description: 'Time expiration check - bypasses trial limitation',
        hints: [
          'The timer value is loaded from memory and compared to 0.',
          'JG (Jump if Greater) exits the app if time runs out.',
          'NOP this jump to disable the expiration check.',
          'Alternative: Modify the timer value in memory to a large number.',
          'Or NOP the DEC instruction so time never decreases!'
        ]
      },
      {
        id: 'tut3_timer_freeze',
        type: 'patch',
        address: '0x00401012',
        section: '.text',
        originalBytes: 'FF 0D 00 30 40 00',
        patchBytes: '90 90 90 90 90 90', // NOP the DEC [timer_value]
        instruction: 'DEC [0x00403000]',
        description: 'Freeze timer by NOPing the decrement instruction',
        hints: [
          'This instruction decreases the timer value each time the function runs.',
          'By NOPing it, the timer never decreases - infinite trial!',
          'This is 6 bytes, so you need 6 NOPs (90 90 90 90 90 90).'
        ]
      },
      {
        id: 'tut3_timer_value',
        type: 'time',
        address: '0x00403000',
        section: '.data',
        originalBytes: '1E 00 00 00',
        patchBytes: 'FF FF FF 7F', // Change 30 to 2147483647 (max int32)
        instruction: 'DD 30',
        description: 'Set timer to maximum value',
        hints: [
          'The timer is stored as a 4-byte integer at 0x00403000.',
          'Current value is 0x0000001E (30 in decimal).',
          'Change it to 0x7FFFFFFF (2,147,483,647) for a very long trial!'
        ]
      }
    ],
    lena: {
      tutorialNumber: 3,
      title: 'Basic nag removal + header problems',
      difficulty: 1,
      techniques: ['Time Trial Bypass', 'Value Freezing', 'Memory Modification'],
      solutionHints: [
        'Scan for the value 30 (0x1E) in the .data section.',
        'Three approaches: NOP the expiry check, NOP the decrement, or modify the value.',
        'The cleanest crack is to NOP the DEC instruction - timer never moves.',
        'Use MemoryScanner in "Exact Value" mode to find the timer.'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 4: Disabled Menu Items (aesthetic.exe)
 * 
 * Menu items are disabled based on boolean flags.
 * Enable them by setting the flags to true in memory.
 */
export function createTutorial4(): LenaExecutable {
  const codeHex =
    '55 8B EC 83 EC 10 ' +                    // Function prologue
    '80 3D 00 30 40 00 00 ' +                 // CMP [enableSave], 0
    '74 05 ' +                                // JE SHORT +5 (skip enabling Save menu)
    'C6 05 10 30 40 00 01 ' +                 // MOV [saveMenuEnabled], 1
    '80 3D 01 30 40 00 00 ' +                 // CMP [enablePrint], 0
    '74 05 ' +                                // JE SHORT +5 (skip enabling Print menu)
    'C6 05 11 30 40 00 01 ' +                 // MOV [printMenuEnabled], 1
    'C9 C3';                                  // LEAVE; RET
  
  const dataHex =
    '00 ' +                                   // enableSave flag (offset 0x00)
    '00 ' +                                   // enablePrint flag (offset 0x01)
    '00 00 00 00 00 00 00 00 00 00 00 00 00 00 ' + // padding
    '00 ' +                                   // saveMenuEnabled (offset 0x10)
    '00 ' +                                   // printMenuEnabled (offset 0x11)
    '53 61 76 65 00 ' +                       // "Save"
    '50 72 69 6E 74 00';                      // "Print"
  
  const codeBytes = hexToBytes(codeHex);
  const paddedCode = new Uint8Array(0x2000);
  paddedCode.set(codeBytes, 0);
  
  const dataBytes = hexToBytes(dataHex);
  const paddedData = new Uint8Array(0x1000);
  paddedData.set(dataBytes, 0);
  
  return {
    pe: createBasicPEHeader(),
    sections: [
      {
        name: '.text',
        virtualAddress: '0x00001000',
        virtualSize: 0x2000,
        rawSize: 0x2000,
        characteristics: ['CODE', 'EXECUTE', 'READ'],
        rawData: paddedCode
      },
      {
        name: '.data',
        virtualAddress: '0x00003000',
        virtualSize: 0x1000,
        rawSize: 0x1000,
        characteristics: ['INITIALIZED_DATA', 'READ', 'WRITE'],
        rawData: paddedData
      }
    ],
    imports: createCommonImports(),
    strings: [
      { offset: '0x00403012', value: 'Save', section: '.data', encoding: 'ASCII' },
      { offset: '0x00403017', value: 'Print', section: '.data', encoding: 'ASCII' }
    ],
    crackPoints: [
      {
        id: 'tut4_enable_save',
        type: 'patch',
        address: '0x00403000',
        section: '.data',
        originalBytes: '00',
        patchBytes: '01',
        instruction: 'DB 0',
        description: 'Enable Save menu by setting flag to 1',
        hints: [
          'The enableSave flag is at 0x00403000.',
          'It\'s currently 0 (disabled).',
          'Change it to 1 to enable the Save menu.',
          'Use MemoryScanner to find the byte value 0 in the .data section.'
        ]
      },
      {
        id: 'tut4_enable_print',
        type: 'patch',
        address: '0x00403001',
        section: '.data',
        originalBytes: '00',
        patchBytes: '01',
        instruction: 'DB 0',
        description: 'Enable Print menu by setting flag to 1',
        hints: [
          'The enablePrint flag is at 0x00403001 (right after Save flag).',
          'It\'s also currently 0 (disabled).',
          'Change it to 1 to enable the Print menu.',
          'You need to modify both flags to fully crack this.'
        ]
      },
      {
        id: 'tut4_patch_jumps',
        type: 'jmp',
        address: '0x00401007',
        section: '.text',
        originalBytes: '74 05',
        patchBytes: '90 90',
        instruction: 'JE SHORT +5',
        description: 'Alternative: NOP the conditional jump (always enable Save)',
        hints: [
          'Instead of changing data, you can patch the code logic.',
          'NOP the JE instruction at 0x00401007 to always enable Save.',
          'Do the same for the second JE at 0x00401012 for Print.'
        ]
      }
    ],
    lena: {
      tutorialNumber: 4,
      title: 'Basic + aesthetic patching',
      difficulty: 1,
      techniques: ['Boolean Flag Manipulation', 'Menu Enabling', 'Multi-Flag Patching'],
      solutionHints: [
        'Scan for boolean values (0 or 1) in memory.',
        'Two approaches: modify the flags directly, or patch the checks.',
        'The cleaner solution is to set both flags to 1.',
        'Use HexEditor to change bytes at 0x00403000 and 0x00403001.'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 5: CD-ROM Check (cdcheck.exe)
 * 
 * Application checks for CD-ROM presence using FindFile API.
 * Bypass by patching the return value check or modifying the flag.
 */
export function createTutorial5(): LenaExecutable {
  const codeHex =
    '55 8B EC 83 EC 10 ' +                    // Function prologue
    '68 00 30 40 00 ' +                        // PUSH offset "D:\SETUP.EXE"
    'E8 50 00 00 00 ' +                        // CALL FindFirstFileA
    '83 F8 FF ' +                              // CMP EAX, -1 (INVALID_HANDLE_VALUE)
    '75 0A ' +                                 // JNE SHORT +10 (if CD found, continue)
    '68 20 30 40 00 ' +                        // PUSH offset "Insert CD!"
    'E8 40 00 00 00 ' +                        // CALL MessageBoxA
    'E8 50 00 00 00 ' +                        // CALL ExitProcess
    'C6 05 50 30 40 00 01 ' +                 // MOV [cdFound], 1
    'C9 C3';                                  // LEAVE; RET
  
  const dataHex =
    '44 3A 5C 53 45 54 55 50 2E 45 58 45 00 ' + // "D:\SETUP.EXE"
    '00 00 00 ' +                               // padding
    '49 6E 73 65 72 74 20 43 44 21 00 ' +      // "Insert CD!"
    '00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 ' +
    '00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 ' +
    '00';                                      // cdFound flag (offset 0x50)
  
  const codeBytes = hexToBytes(codeHex);
  const paddedCode = new Uint8Array(0x2000);
  paddedCode.set(codeBytes, 0);
  
  const dataBytes = hexToBytes(dataHex);
  const paddedData = new Uint8Array(0x1000);
  paddedData.set(dataBytes, 0);
  
  return {
    pe: createBasicPEHeader(),
    sections: [
      {
        name: '.text',
        virtualAddress: '0x00001000',
        virtualSize: 0x2000,
        rawSize: 0x2000,
        characteristics: ['CODE', 'EXECUTE', 'READ'],
        rawData: paddedCode
      },
      {
        name: '.data',
        virtualAddress: '0x00003000',
        virtualSize: 0x1000,
        rawSize: 0x1000,
        characteristics: ['INITIALIZED_DATA', 'READ', 'WRITE'],
        rawData: paddedData
      }
    ],
    imports: [
      {
        dll: 'KERNEL32.dll',
        functions: [
          { name: 'FindFirstFileA', address: '0x00402000' },
          { name: 'ExitProcess', address: '0x00402004' }
        ]
      },
      {
        dll: 'USER32.dll',
        functions: [
          { name: 'MessageBoxA', address: '0x00402010' }
        ]
      }
    ],
    strings: [
      { offset: '0x00403000', value: 'D:\\SETUP.EXE', section: '.data', encoding: 'ASCII' },
      { offset: '0x00403020', value: 'Insert CD!', section: '.data', encoding: 'ASCII' }
    ],
    crackPoints: [
      {
        id: 'tut5_jne_patch',
        type: 'jmp',
        address: '0x0040100D',
        section: '.text',
        originalBytes: '75 0A',
        patchBytes: 'EB 0A',
        instruction: 'JNE SHORT +10',
        description: 'CD check bypass - change JNE to JMP (always assume CD found)',
        hints: [
          'After FindFirstFileA, EAX is checked against -1 (no file found).',
          'JNE jumps if CD is found (EAX != -1).',
          'Change JNE (0x75) to JMP (0xEB) to always jump.',
          'This makes the program think the CD is always present.'
        ]
      },
      {
        id: 'tut5_nop_exit',
        type: 'patch',
        address: '0x00401013',
        section: '.text',
        originalBytes: 'E8 50 00 00 00',
        patchBytes: '90 90 90 90 90',
        instruction: 'CALL ExitProcess',
        description: 'Alternative: NOP the ExitProcess call to prevent exit',
        hints: [
          'If the CD is not found, the program calls ExitProcess.',
          'NOP this call (5 bytes: 0x90 × 5) to prevent exit.',
          'The program will continue even without the CD.',
          'This is less elegant than patching the jump, but it works!'
        ]
      },
      {
        id: 'tut5_flag_set',
        type: 'patch',
        address: '0x00403050',
        section: '.data',
        originalBytes: '00',
        patchBytes: '01',
        instruction: 'DB 0',
        description: 'Directly set cdFound flag to 1',
        hints: [
          'The cdFound flag is at 0x00403050.',
          'It gets set to 1 only if the CD is found.',
          'You can directly modify this flag in memory to bypass the check.',
          'This is a data-level crack instead of a code-level crack.'
        ]
      }
    ],
    lena: {
      tutorialNumber: 5,
      title: 'Conditional jumps, animate over/in, breakpoints',
      difficulty: 1,
      techniques: ['API Call Bypass', 'Return Value Patching', 'File Check Bypass'],
      solutionHints: [
        'Find the FindFirstFileA call and examine the return value check.',
        'Three approaches: patch JNE to JMP, NOP ExitProcess, or set the flag.',
        'The cleanest crack is to change JNE to JMP at 0x0040100D.',
        'Use MemoryScanner to search for the pattern "75 0A" (JNE SHORT).'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 6: Text String Search - Inspired by pcsurgeon.exe
 * Original: lena151/Lena151/Tutorial 06/files/pcsurgeon.exe
 * 
 * Educational simulation teaching text string search and aesthetic patching.
 * Multiple hardcoded strings that need to be found and modified.
 * Teaches text search techniques and multiple patching.
 */
export function createTutorial6(): LenaExecutable {
  const codeHex =
    '55 8B EC 83 EC 10 ' +                    // Function prologue
    '68 00 30 40 00 ' +                        // PUSH offset "Trial Version"
    'E8 50 00 00 00 ' +                        // CALL SetWindowTextA
    '68 20 30 40 00 ' +                        // PUSH offset "Unregistered"
    'E8 48 00 00 00 ' +                        // CALL MessageBoxA
    '68 40 30 40 00 ' +                        // PUSH offset "Please Register!"
    'E8 40 00 00 00 ' +                        // CALL MessageBoxA
    'C9 C3';                                   // LEAVE; RET
  
  const dataHex =
    '54 72 69 61 6C 20 56 65 72 73 69 6F 6E 00 ' + // "Trial Version"
    '00 00 ' +
    '55 6E 72 65 67 69 73 74 65 72 65 64 00 ' +    // "Unregistered"
    '00 00 ' +
    '50 6C 65 61 73 65 20 52 65 67 69 73 74 65 72 21 00'; // "Please Register!"
  
  const codeBytes = hexToBytes(codeHex);
  const paddedCode = new Uint8Array(0x2000);
  paddedCode.set(codeBytes, 0);
  
  const dataBytes = hexToBytes(dataHex);
  const paddedData = new Uint8Array(0x1000);
  paddedData.set(dataBytes, 0);
  
  return {
    pe: createBasicPEHeader(),
    sections: [
      {
        name: '.text',
        virtualAddress: '0x00001000',
        virtualSize: 0x2000,
        rawSize: 0x2000,
        characteristics: ['CODE', 'EXECUTE', 'READ'],
        rawData: paddedCode
      },
      {
        name: '.data',
        virtualAddress: '0x00003000',
        virtualSize: 0x1000,
        rawSize: 0x1000,
        characteristics: ['INITIALIZED_DATA', 'READ', 'WRITE'],
        rawData: paddedData
      }
    ],
    imports: [
      {
        dll: 'USER32.dll',
        functions: [
          { name: 'SetWindowTextA', address: '0x00402000' },
          { name: 'MessageBoxA', address: '0x00402004' }
        ]
      }
    ],
    strings: [
      { offset: '0x00403000', value: 'Trial Version', section: '.data', encoding: 'ASCII' },
      { offset: '0x00403020', value: 'Unregistered', section: '.data', encoding: 'ASCII' },
      { offset: '0x00403040', value: 'Please Register!', section: '.data', encoding: 'ASCII' }
    ],
    crackPoints: [
      {
        id: 'tut6_patch_trial',
        type: 'patch',
        address: '0x00403000',
        section: '.data',
        originalBytes: '54 72 69 61 6C 20 56 65 72 73 69 6F 6E',
        patchBytes: '46 75 6C 6C 20 56 65 72 73 69 6F 6E 00', // "Full Version"
        instruction: 'DB "Trial Version"',
        description: 'Change window title from "Trial Version" to "Full Version"',
        hints: [
          'Use string search to find "Trial Version" in memory.',
          'Replace it with "Full Version" (same length or shorter).',
          'Remember to keep the null terminator (0x00) at the end!',
          'HexEditor is perfect for this - convert ASCII to hex.'
        ]
      },
      {
        id: 'tut6_patch_unreg',
        type: 'patch',
        address: '0x00403020',
        section: '.data',
        originalBytes: '55 6E 72 65 67 69 73 74 65 72 65 64',
        patchBytes: '52 65 67 69 73 74 65 72 65 64 00 00 00', // "Registered"
        instruction: 'DB "Unregistered"',
        description: 'Change "Unregistered" to "Registered"',
        hints: [
          'Find "Unregistered" using string search.',
          'Replace first 10 bytes with "Registered" (52 65 67 69 73 74 65 72 65 64).',
          'Pad the remaining bytes with nulls.',
          'This is "aesthetic patching" - makes it look cracked!'
        ]
      },
      {
        id: 'tut6_nop_nag',
        type: 'patch',
        address: '0x0040100F',
        section: '.text',
        originalBytes: 'E8 40 00 00 00',
        patchBytes: '90 90 90 90 90',
        instruction: 'CALL MessageBoxA',
        description: 'NOP the "Please Register!" message box call',
        hints: [
          'Find the second MessageBoxA call (there are two).',
          'NOP it out (5 bytes: 0x90 × 5) to remove the nag.',
          'This prevents the annoying popup while keeping the window title change.'
        ]
      }
    ],
    lena: {
      tutorialNumber: 6,
      title: 'Plain stupid patching, text string search',
      difficulty: 2,
      techniques: ['String Search', 'Text Replacement', 'Aesthetic Patching', 'Multi-String Modification'],
      solutionHints: [
        'Use MemoryScanner string search mode to find all three strings.',
        'Patch all three for a complete crack: title, status, and nag removal.',
        'Remember: string length matters! Shorter replacements need null padding.',
        'This tutorial teaches you to make cracks look professional.',
        'Combine data patches (strings) with code patches (NOP the MessageBox).'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 7: Intermediate Patching with Packer Detection - Inspired by MrBills.exe
 * Original: lena151/Lena151/Tutorial 07/files/MrBills.exe
 * 
 * Educational simulation teaching packer detection (PEiD) and OEP finding.
 * Introduces packer detection (simulated PEiD) and multi-stage patching.
 */
export function createTutorial7(): LenaExecutable {
  const codeHex =
    '60 ' +                                    // PUSHAD (packer signature)
    'BE 00 30 40 00 ' +                        // MOV ESI, 0x00403000 (compressed data)
    'BF 00 10 40 00 ' +                        // MOV EDI, 0x00401000 (decompression target)
    'B9 00 02 00 00 ' +                        // MOV ECX, 0x200 (size)
    'F3 A4 ' +                                 // REP MOVSB (decompress)
    '61 ' +                                    // POPAD
    'E9 10 00 00 00 ' +                        // JMP to_real_oep
    // Real entry point (offset +0x15)
    '55 8B EC ' +                              // Function prologue
    'A1 00 32 40 00 ' +                        // MOV EAX, [regFlag]
    '85 C0 ' +                                 // TEST EAX, EAX
    '75 0A ' +                                 // JNZ SHORT +10 (skip nag if registered)
    '68 10 32 40 00 ' +                        // PUSH offset "Register!"
    'E8 30 00 00 00 ' +                        // CALL MessageBoxA
    'C9 C3';                                   // LEAVE; RET
  
  const dataHex =
    // Compressed data section (simulated)
    '78 9C 63 60 64 62 06 00 00 00 00 FF ' +
    '00 00 00 00 00 00 00 00 00 00 00 00 ' +
    // Real data section
    '00 00 00 00 ' +                           // regFlag (offset 0x200)
    '52 65 67 69 73 74 65 72 21 00';          // "Register!"
  
  const codeBytes = hexToBytes(codeHex);
  const paddedCode = new Uint8Array(0x2000);
  paddedCode.set(codeBytes, 0);
  
  const dataBytes = hexToBytes(dataHex);
  const paddedData = new Uint8Array(0x1000);
  paddedData.set(dataBytes, 0);
  
  return {
    pe: createBasicPEHeader(),
    sections: [
      {
        name: '.text',
        virtualAddress: '0x00001000',
        virtualSize: 0x2000,
        rawSize: 0x2000,
        characteristics: ['CODE', 'EXECUTE', 'READ'],
        rawData: paddedCode
      },
      {
        name: '.data',
        virtualAddress: '0x00003000',
        virtualSize: 0x1000,
        rawSize: 0x1000,
        characteristics: ['INITIALIZED_DATA', 'READ', 'WRITE'],
        rawData: paddedData
      }
    ],
    imports: createCommonImports(),
    strings: [
      { offset: '0x00403210', value: 'Register!', section: '.data', encoding: 'ASCII' }
    ],
    crackPoints: [
      {
        id: 'tut7_find_oep',
        type: 'patch',
        address: '0x00401000',
        section: '.text',
        originalBytes: '60',
        patchBytes: '60', // No change, just identification
        instruction: 'PUSHAD',
        description: 'Packer entry point - PUSHAD/POPAD signature indicates compression',
        hints: [
          'The executable starts with PUSHAD (0x60) - classic packer signature.',
          'This is NOT the real code! It\'s a decompression stub.',
          'Look for POPAD (0x61) followed by a JMP - that leads to the OEP.',
          'In this case, OEP is at offset +0x15 from the start.',
          'PEiD would detect this pattern as "Generic Packer".'
        ]
      },
      {
        id: 'tut7_patch_check',
        type: 'jmp',
        address: '0x00401020',
        section: '.text',
        originalBytes: '75 0A',
        patchBytes: 'EB 0A',
        instruction: 'JNZ SHORT +10',
        description: 'Registration check at real OEP',
        hints: [
          'After finding the OEP, locate the registration check.',
          'JNZ jumps if registered (non-zero). Change to JMP to always skip nag.',
          'This teaches you to work with packed executables.',
          'Always find OEP first, THEN patch the protection.'
        ]
      },
      {
        id: 'tut7_set_flag',
        type: 'patch',
        address: '0x00403200',
        section: '.data',
        originalBytes: '00 00 00 00',
        patchBytes: '01 00 00 00',
        instruction: 'DD 0',
        description: 'Set registration flag to 1',
        hints: [
          'The regFlag is a DWORD (4 bytes) at 0x00403200.',
          'Set it to 1 to bypass the registration check.',
          'This is simpler than patching code, but less educational!'
        ]
      }
    ],
    lena: {
      tutorialNumber: 7,
      title: 'Intermediate patching, PEiD usage',
      difficulty: 2,
      techniques: ['Packer Detection', 'OEP Finding', 'PUSHAD/POPAD Analysis', 'Multi-Stage Reversing'],
      solutionHints: [
        'Look for PUSHAD (0x60) at the entry point - packer signature.',
        'Find POPAD (0x61) and the subsequent JMP to locate the OEP.',
        'Once at OEP, the actual protection is simple (JNZ patch or flag set).',
        'This simulates real-world packed software reversing.',
        'PEiD signatures help identify common packers (UPX, ASPack, etc.).'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 8: RVA/VA/Offset Understanding - Inspired by artgem11.exe
 * Original: lena151/Lena151/Tutorial 08/files/artgem11.exe
 * 
 * Educational simulation teaching address translation (RVA, VA, File Offset).
 * Teaches the difference between file offset, RVA, and VA using W32Dasm and LordPE.
 */
export function createTutorial8(): LenaExecutable {
  const codeHex =
    '55 8B EC 83 EC 10 ' +                    // Function prologue
    '68 00 30 40 00 ' +                        // PUSH offset "Key: ABC123"
    'E8 50 00 00 00 ' +                        // CALL GetDlgItemTextA
    '68 10 30 40 00 ' +                        // PUSH offset "XYZ789"
    '68 20 30 40 00 ' +                        // PUSH offset userKey
    'E8 40 00 00 00 ' +                        // CALL lstrcmpA
    '85 C0 ' +                                 // TEST EAX, EAX
    '74 0A ' +                                 // JE SHORT +10 (correct key)
    '68 30 30 40 00 ' +                        // PUSH offset "Wrong Key!"
    'E8 30 00 00 00 ' +                        // CALL MessageBoxA
    'EB 08 ' +                                 // JMP SHORT +8
    '68 40 30 40 00 ' +                        // PUSH offset "Access Granted!"
    'E8 20 00 00 00 ' +                        // CALL MessageBoxA
    'C9 C3';
  
  const dataHex =
    '4B 65 79 3A 20 41 42 43 31 32 33 00 ' +  // "Key: ABC123" (offset 0x00, RVA 0x3000, VA 0x403000)
    '00 00 00 00 ' +
    '58 59 5A 37 38 39 00 ' +                  // "XYZ789" (offset 0x10)
    '00 00 00 00 00 00 00 00 00 ' +
    '00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 ' + // userKey buffer (offset 0x20)
    '57 72 6F 6E 67 20 4B 65 79 21 00 ' +      // "Wrong Key!" (offset 0x30)
    '00 00 00 00 00 ' +
    '41 63 63 65 73 73 20 47 72 61 6E 74 65 64 21 00'; // "Access Granted!" (offset 0x40)
  
  const codeBytes = hexToBytes(codeHex);
  const paddedCode = new Uint8Array(0x2000);
  paddedCode.set(codeBytes, 0);
  
  const dataBytes = hexToBytes(dataHex);
  const paddedData = new Uint8Array(0x1000);
  paddedData.set(dataBytes, 0);
  
  return {
    pe: createBasicPEHeader(),
    sections: [
      {
        name: '.text',
        virtualAddress: '0x00001000',
        virtualSize: 0x2000,
        rawSize: 0x2000,
        characteristics: ['CODE', 'EXECUTE', 'READ'],
        rawData: paddedCode
      },
      {
        name: '.data',
        virtualAddress: '0x00003000',
        virtualSize: 0x1000,
        rawSize: 0x1000,
        characteristics: ['INITIALIZED_DATA', 'READ', 'WRITE'],
        rawData: paddedData
      }
    ],
    imports: createCommonImports(),
    strings: [
      { offset: '0x00403000', value: 'Key: ABC123', section: '.data', encoding: 'ASCII' },
      { offset: '0x00403010', value: 'XYZ789', section: '.data', encoding: 'ASCII' },
      { offset: '0x00403030', value: 'Wrong Key!', section: '.data', encoding: 'ASCII' },
      { offset: '0x00403040', value: 'Access Granted!', section: '.data', encoding: 'ASCII' }
    ],
    crackPoints: [
      {
        id: 'tut8_patch_jump',
        type: 'jmp',
        address: '0x00401012',
        section: '.text',
        originalBytes: '74 0A',
        patchBytes: 'EB 0A',
        instruction: 'JE SHORT +10',
        description: 'Key validation jump - change JE to JMP',
        hints: [
          'Virtual Address (VA): 0x00401012 (ImageBase + RVA)',
          'Relative Virtual Address (RVA): 0x1012',
          'File Offset: 0x1012 (in this case, same as RVA due to alignment)',
          'Understanding VA/RVA/Offset is crucial for manual patching.',
          'Use LordPE or HexEditor to calculate conversions.'
        ]
      },
      {
        id: 'tut8_modify_key',
        type: 'key',
        address: '0x00403010',
        section: '.data',
        originalBytes: '58 59 5A 37 38 39',
        patchBytes: '41 42 43 31 32 33', // "ABC123"
        instruction: 'DB "XYZ789"',
        description: 'Change expected key to match "ABC123"',
        hints: [
          'This string is at VA 0x00403010, RVA 0x3010.',
          'File offset = RVA - Section VirtualAddress + Section PointerToRawData.',
          'In simple cases (aligned sections), File Offset ≈ RVA.',
          'Change "XYZ789" to "ABC123" so the hint key works!',
          'This teaches you to modify data at specific offsets.'
        ]
      }
    ],
    lena: {
      tutorialNumber: 8,
      title: 'W32Dasm, RVA/VA/offset, LordPE as hex editor',
      difficulty: 2,
      techniques: ['VA/RVA/Offset Calculation', 'Section Analysis', 'Manual Hex Editing', 'Address Translation'],
      solutionHints: [
        'Learn the formulas: VA = ImageBase + RVA, FileOffset = RVA ± alignment adjustments.',
        'Use SystemMonitor to view section layouts (.text, .data).',
        'HexEditor shows file offsets, MemoryScanner shows VAs.',
        'This knowledge is essential for manual file patching.',
        'Tools like LordPE automate VA↔Offset conversion.'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 9: Visual Basic P-Code Reversing - Inspired by pc2am2p.exe
 * Original: lena151/Lena151/Tutorial 09/files/pc2am2p.exe
 * 
 * Educational simulation teaching Visual Basic P-Code and SmartCheck configuration.
 * Simulates VB P-Code with variant types and control properties.
 */
export function createTutorial9(): LenaExecutable {
  const codeHex =
    // VB P-Code header (simplified simulation)
    '56 42 35 21 ' +                           // "VB5!" signature
    '00 00 00 00 ' +
    // P-Code bytecode (fictional opcodes for this simulation)
    '01 00 30 40 00 ' +                        // LOAD_VAR [0x403000] (password variant)
    '02 10 30 40 00 ' +                        // LOAD_CONST [0x403010] ("SECRET")
    '03 ' +                                    // CMP_STR
    '04 0A 00 ' +                              // JE_SHORT +10
    '05 20 30 40 00 ' +                        // MSGBOX [0x403020] ("Wrong!")
    '06 ' +                                    // EXIT
    '05 30 30 40 00 ' +                        // MSGBOX [0x403030] ("Correct!")
    '07';                                      // RET
  
  const dataHex =
    // VB Variant structure for password (type=8 for string, followed by pointer)
    '08 00 ' +                                 // VT_BSTR (string type)
    '00 00 ' +
    '50 30 40 00 ' +                           // Pointer to actual string data
    '00 00 00 00 00 00 00 00 ' +
    '53 45 43 52 45 54 00 ' +                  // "SECRET" (expected password)
    '00 00 00 00 00 00 00 00 00 ' +
    '57 72 6F 6E 67 21 00 ' +                  // "Wrong!"
    '00 00 00 00 00 00 00 00 00 ' +
    '43 6F 72 72 65 63 74 21 00 ' +            // "Correct!"
    '00 00 00 00 00 00 00 00 00 00 00 00 ' +
    '75 73 65 72 31 32 33 00';                 // "user123" (actual password data)
  
  const codeBytes = hexToBytes(codeHex);
  const paddedCode = new Uint8Array(0x2000);
  paddedCode.set(codeBytes, 0);
  
  const dataBytes = hexToBytes(dataHex);
  const paddedData = new Uint8Array(0x1000);
  paddedData.set(dataBytes, 0);
  
  return {
    pe: createBasicPEHeader(),
    sections: [
      {
        name: '.text',
        virtualAddress: '0x00001000',
        virtualSize: 0x2000,
        rawSize: 0x2000,
        characteristics: ['CODE', 'EXECUTE', 'READ'],
        rawData: paddedCode
      },
      {
        name: '.data',
        virtualAddress: '0x00003000',
        virtualSize: 0x1000,
        rawSize: 0x1000,
        characteristics: ['INITIALIZED_DATA', 'READ', 'WRITE'],
        rawData: paddedData
      }
    ],
    imports: [
      {
        dll: 'MSVBVM60.dll',
        functions: [
          { name: '__vbaStrCmp', address: '0x00402000' },
          { name: '__vbaVarTstEq', address: '0x00402004' },
          { name: 'rtcMsgBox', address: '0x00402008' }
        ]
      }
    ],
    strings: [
      { offset: '0x00403010', value: 'SECRET', section: '.data', encoding: 'ASCII' },
      { offset: '0x00403020', value: 'Wrong!', section: '.data', encoding: 'ASCII' },
      { offset: '0x00403030', value: 'Correct!', section: '.data', encoding: 'ASCII' },
      { offset: '0x00403050', value: 'user123', section: '.data', encoding: 'ASCII' }
    ],
    crackPoints: [
      {
        id: 'tut9_patch_pcode',
        type: 'patch',
        address: '0x00401011',
        section: '.text',
        originalBytes: '04 0A 00',
        patchBytes: '04 00 00', // Change jump offset to always jump
        instruction: 'P-Code: JE_SHORT +10',
        description: 'Patch VB P-Code conditional jump',
        hints: [
          'VB P-Code is not native x86! It\'s interpreted bytecode.',
          'Opcode 0x04 is a conditional jump in this simulated VB runtime.',
          'Change the jump offset to 0 to always execute the "Correct!" path.',
          'Real VB reversing uses tools like VB Decompiler or SmartCheck.',
          'Understanding variant types (VT_BSTR, VT_I4, etc.) is crucial.'
        ]
      },
      {
        id: 'tut9_modify_secret',
        type: 'key',
        address: '0x00403010',
        section: '.data',
        originalBytes: '53 45 43 52 45 54',
        patchBytes: '75 73 65 72 31 32', // "user12" (part of "user123")
        instruction: 'DB "SECRET"',
        description: 'Change expected password to "user123"',
        hints: [
          'The password is stored as a BSTR (VB string type).',
          'Find "SECRET" and replace it with your input.',
          'VB strings are length-prefixed, but this simplified version is null-terminated.',
          'Change "SECRET" to "user123" to match the actual password data.',
          'Alternatively, modify the variant pointer at 0x00403004.'
        ]
      },
      {
        id: 'tut9_variant_pointer',
        type: 'patch',
        address: '0x00403004',
        section: '.data',
        originalBytes: '50 30 40 00',
        patchBytes: '10 30 40 00', // Point to "SECRET" instead of "user123"
        instruction: 'DD 0x00403050',
        description: 'Change variant pointer to point to different string',
        hints: [
          'The variant at 0x00403000 has a pointer at offset +4.',
          'This pointer (0x00403050) points to "user123".',
          'Change it to 0x00403010 to point to "SECRET" instead.',
          'Now when you enter "SECRET", it will match!',
          'This teaches you about VB variant structures.'
        ]
      }
    ],
    lena: {
      tutorialNumber: 9,
      title: 'Visual Basic P-Code, SmartCheck configuration',
      difficulty: 3,
      techniques: ['VB P-Code Analysis', 'Variant Types', 'BSTR Manipulation', 'VB Runtime Functions'],
      solutionHints: [
        'VB apps use P-Code (bytecode) or native code - check for MSVBVM60.dll import.',
        'Use VB decompilers (DeDe, VB Decompiler) for real analysis.',
        'In this simulation, patch the P-Code jump or modify string data.',
        'Understanding VB variants (type + value) is key to VB reversing.',
        'SmartCheck automates VB protection bypassing by monitoring API calls.'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 10: VB Anti-Anti-Trick - Inspired by Tut.ReverseMe1.exe
 * Original: lena151/Lena151/Tutorial 10/files/Tut.ReverseMe1.exe
 * 
 * Educational simulation teaching VB decompilers and anti-anti-tricks.
 * VB app with hidden controls and anti-tampering checks.
 */
export function createTutorial10(): LenaExecutable {
  const codeHex =
    '56 42 35 21 ' +                           // "VB5!" signature
    '00 00 00 00 ' +
    // Control visibility check
    '01 00 30 40 00 ' +                        // LOAD_CONTROL [0x403000] (hidden button)
    '02 0C 00 00 00 ' +                        // GET_PROPERTY +0x0C (Visible property offset)
    '03 00 ' +                                 // LOAD_CONST 0 (False)
    '04 ' +                                    // CMP
    '05 08 00 ' +                              // JNE_SHORT +8 (skip if not hidden)
    '06 10 30 40 00 ' +                        // CALL_API [0x403010] (exit function)
    // Registration check
    '01 20 30 40 00 ' +                        // LOAD_VAR [0x403020] (regKey)
    '02 30 30 40 00 ' +                        // LOAD_CONST [0x403030] ("LENA151")
    '03 ' +                                    // CMP_STR
    '05 05 00 ' +                              // JNE_SHORT +5
    '07';                                      // EXIT_SUCCESS
  
  const dataHex =
    // Control object structure (simplified)
    '00 00 00 00 ' +                           // Control handle
    '00 00 00 00 ' +                           // Parent handle
    '00 00 00 00 ' +                           // Flags
    '00 ' +                                    // Visible property (offset +0x0C) - FALSE
    '00 00 00 ' +
    '45 78 69 74 50 72 6F 63 65 73 73 00 ' +  // "ExitProcess" (API name)
    '00 00 00 00 ' +
    '00 00 00 00 ' +                           // regKey variant (empty)
    '00 00 00 00 00 00 00 00 00 00 00 00 ' +
    '4C 45 4E 41 31 35 31 00';                 // "LENA151" (correct key)
  
  const codeBytes = hexToBytes(codeHex);
  const paddedCode = new Uint8Array(0x2000);
  paddedCode.set(codeBytes, 0);
  
  const dataBytes = hexToBytes(dataHex);
  const paddedData = new Uint8Array(0x1000);
  paddedData.set(dataBytes, 0);
  
  return {
    pe: createBasicPEHeader(),
    sections: [
      {
        name: '.text',
        virtualAddress: '0x00001000',
        virtualSize: 0x2000,
        rawSize: 0x2000,
        characteristics: ['CODE', 'EXECUTE', 'READ'],
        rawData: paddedCode
      },
      {
        name: '.data',
        virtualAddress: '0x00003000',
        virtualSize: 0x1000,
        rawSize: 0x1000,
        characteristics: ['INITIALIZED_DATA', 'READ', 'WRITE'],
        rawData: paddedData
      }
    ],
    imports: [
      {
        dll: 'MSVBVM60.dll',
        functions: [
          { name: '__vbaStrCmp', address: '0x00402000' },
          { name: 'rtcMsgBox', address: '0x00402004' }
        ]
      },
      {
        dll: 'KERNEL32.dll',
        functions: [
          { name: 'ExitProcess', address: '0x00402010' }
        ]
      }
    ],
    strings: [
      { offset: '0x00403010', value: 'ExitProcess', section: '.data', encoding: 'ASCII' },
      { offset: '0x00403030', value: 'LENA151', section: '.data', encoding: 'ASCII' }
    ],
    crackPoints: [
      {
        id: 'tut10_show_control',
        type: 'patch',
        address: '0x0040300C',
        section: '.data',
        originalBytes: '00',
        patchBytes: '01',
        instruction: 'DB 0',
        description: 'Set Visible property to True (1) to reveal hidden control',
        hints: [
          'VB controls have properties stored in memory structures.',
          'The Visible property is typically at offset +0x0C in the control struct.',
          'Change byte 0x00 (False) to 0x01 (True) to show the hidden button.',
          'This is common in VB apps - important controls are hidden!',
          'Use a memory scanner to find the control structure.'
        ]
      },
      {
        id: 'tut10_nop_visibility_check',
        type: 'patch',
        address: '0x00401013',
        section: '.text',
        originalBytes: '05 08 00',
        patchBytes: '05 00 00',
        instruction: 'P-Code: JNE_SHORT +8',
        description: 'Patch P-Code to skip visibility check',
        hints: [
          'The app checks if the control is hidden, then exits.',
          'Patch the conditional jump to not exit even if control is hidden.',
          'Change jump offset from +8 to +0 (no jump).',
          'This bypasses the anti-tampering check.',
          'Real VB protections use multiple such checks - find them all!'
        ]
      },
      {
        id: 'tut10_set_regkey',
        type: 'key',
        address: '0x00403020',
        section: '.data',
        originalBytes: '00 00 00 00 00 00 00 00 00 00 00 00',
        patchBytes: '4C 45 4E 41 31 35 31 00 00 00 00 00', // "LENA151"
        instruction: 'DB 12 DUP(0)',
        description: 'Set registration key to "LENA151"',
        hints: [
          'The regKey variant is initially empty (all zeros).',
          'Fill it with "LENA151" (4C 45 4E 41 31 35 31) to register.',
          'This is the simplest crack - just set the key in memory.',
          'Alternatively, you could NOP the key check entirely.'
        ]
      }
    ],
    lena: {
      tutorialNumber: 10,
      title: 'VB techniques, decompilers, anti-anti-trick',
      difficulty: 3,
      techniques: ['VB Control Manipulation', 'Property Modification', 'Anti-Tampering Bypass', 'Hidden UI Elements'],
      solutionHints: [
        'VB apps often hide important controls - look for Visible=False properties.',
        'Control structures are in the .data section with predictable offsets.',
        'Use VB decompilers (DeDe) to map control properties and event handlers.',
        'The "anti-anti-trick" is to bypass the visibility check before it exits.',
        'Combine control unhiding with registration key setting for full crack.'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 11: Intermediate patching using Olly's pane window
 * Executable: fjprodsetup.exe
 * Protection: UPX Packer
 * Solution: Find OEP after unpacking, dump memory
 */
export function createTutorial11(): LenaExecutable {
  const header = createBasicPEHeader();
  
  // Packed code section with UPX signature
  const textCode = `
    60                      ; PUSHAD (packer signature)
    BE 00 10 40 00          ; MOV ESI, 0x401000 (compressed data start)
    8D BE 00 F0 FF FF       ; LEA EDI, [ESI-0x1000] (decompression target)
    57                      ; PUSH EDI
    83 CD FF                ; OR EBP, 0xFFFFFFFF
    EB 10                   ; JMP SHORT decompress_loop
    90 90 90 90             ; NOP padding
    ; Decompress loop (simplified)
    8A 06                   ; MOV AL, [ESI]
    46                      ; INC ESI
    88 07                   ; MOV [EDI], AL
    47                      ; INC EDI
    49                      ; DEC ECX
    75 F7                   ; JNZ decompress_loop
    ; OEP jump
    61                      ; POPAD (end of unpacking)
    E9 50 00 00 00          ; JMP 0x401050 (OEP - Original Entry Point)
    ; Original code at OEP (0x401050)
    55                      ; PUSH EBP
    8B EC                   ; MOV EBP, ESP
    68 00 30 40 00          ; PUSH 0x403000 (string "Registration Required")
    68 10 30 40 00          ; PUSH 0x403010 (string "FJ Production")
    6A 00                   ; PUSH 0
    FF 15 10 20 40 00       ; CALL [MessageBoxA]
    83 C4 10                ; ADD ESP, 16
    33 C0                   ; XOR EAX, EAX
    5D                      ; POP EBP
    C3                      ; RET
  `.trim().split('\n').map(l => l.trim().split(';')[0].trim()).join(' ');

  // Data section with strings and flags
  const dataCode = `
    52 65 67 69 73 74 72 61 74 69 6F 6E 20 52 65 71 75 69 72 65 64 00
    46 4A 20 50 72 6F 64 75 63 74 69 6F 6E 00
    00                      ; unpacked flag (offset 0x900800)
    00                      ; oepFound flag (offset 0x900801)
    ${'00'.repeat(100)}     ; padding
  `.trim().split('\n').map(l => l.trim().split(';')[0].trim()).join(' ');

  const textSection = createTextSection(textCode);
  const dataSection = createDataSection(dataCode);
  const rsrcSection = createResourceSection();

  const imports = createCommonImports();

  const strings: PEString[] = [
    { offset: '0x403000', value: 'Registration Required', encoding: 'ascii' },
    { offset: '0x403010', value: 'FJ Production', encoding: 'ascii' },
    { offset: '0x403020', value: 'UPX0', encoding: 'ascii' },
    { offset: '0x403024', value: 'UPX1', encoding: 'ascii' }
  ];

  const crackPoints: CrackPoint[] = [
    {
      type: 'nag',
      address: '0x40105A',
      originalBytes: 'FF 15 10 20 40 00',
      patchBytes: '90 90 90 90 90 90',
      description: 'NOP out MessageBoxA call after unpacking',
      hints: [
        'The packer signature is PUSHAD at entry point.',
        'Set breakpoint on PUSHAD, trace until you see POPAD.',
        'After POPAD, the next JMP leads to OEP (Original Entry Point).',
        'At OEP (0x401050), find the MessageBoxA call and NOP it.',
        'Alternatively, set unpacked flag to 1 at 0x900800.'
      ]
    },
    {
      type: 'code',
      address: '0x40104B',
      originalBytes: 'E9 50 00 00 00',
      patchBytes: 'E9 00 00 00 00',
      description: 'Patch OEP jump to skip nag entirely',
      hints: [
        'The JMP at 0x40104B jumps to OEP.',
        'Calculate the correct offset to skip past the MessageBox call.',
        'New target should be 0x401065 (after the nag routine).',
        'This is inline patching - modify the jump target, not the call itself.'
      ]
    },
    {
      type: 'key',
      address: '0x900800',
      originalBytes: '00',
      patchBytes: '01',
      description: 'Set unpacked flag to bypass packer detection',
      hints: [
        'The simplest crack: set unpacked = true.',
        'Memory offset 0x900800 is the unpacked flag.',
        'Setting this to 1 tells the game the unpacking is complete.',
        'This simulates a successful unpack without doing the work.'
      ]
    }
  ];

  return {
    pe: header,
    sections: [textSection, dataSection, rsrcSection],
    imports,
    strings,
    crackPoints,
    memory: new Map([
      [0x900800, 0x00], // unpacked flag
      [0x900801, 0x00]  // oepFound flag
    ]),
    lena: {
      tutorialNumber: 11,
      title: 'Intermediate patching using Olly\'s pane window',
      difficulty: 2,
      techniques: ['Manual Unpacking', 'OEP Detection', 'PUSHAD/POPAD Analysis', 'Memory Dumping'],
      solutionHints: [
        'UPX uses PUSHAD at entry point as signature.',
        'Trace through the decompression loop until POPAD.',
        'After POPAD, next instruction is usually JMP to OEP.',
        'Set breakpoint on ESP register after PUSHAD to catch POPAD.',
        'Once at OEP, you can patch the unpacked code directly.'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 12: Guiding a program by multiple patching
 * Executable: Teksched.exe
 * Protection: Multiple random nag checks
 * Solution: Identify all nag triggers, patch each individually
 */
export function createTutorial12(): LenaExecutable {
  const header = createBasicPEHeader();
  
  const textCode = `
    55                      ; PUSH EBP
    8B EC                   ; MOV EBP, ESP
    ; Nag 1: Startup nag
    81 3D 00 09 90 00 00 00 00 00 ; CMP [0x900900], 0 (nagCount)
    75 0F                   ; JNZ skip_nag1
    68 00 30 40 00          ; PUSH 0x403000 ("Register Now!")
    68 20 30 40 00          ; PUSH 0x403020 ("Nag 1")
    6A 00                   ; PUSH 0
    FF 15 10 20 40 00       ; CALL [MessageBoxA]
    ; Nag 2: Feature access nag
    3B C0                   ; CMP EAX, EAX
    74 0F                   ; JE skip_nag2
    68 40 30 40 00          ; PUSH 0x403040 ("Trial Expired!")
    68 60 30 40 00          ; PUSH 0x403060 ("Nag 2")
    6A 00                   ; PUSH 0
    FF 15 10 20 40 00       ; CALL [MessageBoxA]
    ; Nag 3: Exit nag
    68 80 30 40 00          ; PUSH 0x403080 ("Purchase Full Version")
    68 A0 30 40 00          ; PUSH 0x4030A0 ("Nag 3")
    6A 00                   ; PUSH 0
    FF 15 10 20 40 00       ; CALL [MessageBoxA]
    ; Nag 4: Random popup
    E8 50 00 00 00          ; CALL check_random
    85 C0                   ; TEST EAX, EAX
    74 0F                   ; JE skip_nag4
    68 C0 30 40 00          ; PUSH 0x4030C0 ("Random Reminder")
    68 E0 30 40 00          ; PUSH 0x4030E0 ("Nag 4")
    6A 00                   ; PUSH 0
    FF 15 10 20 40 00       ; CALL [MessageBoxA]
    ; Nag 5: Time-based nag
    68 00 31 40 00          ; PUSH 0x403100 ("30 Days Left")
    68 20 31 40 00          ; PUSH 0x403120 ("Nag 5")
    6A 00                   ; PUSH 0
    FF 15 10 20 40 00       ; CALL [MessageBoxA]
    5D                      ; POP EBP
    C3                      ; RET
  `.trim().split('\n').map(l => l.trim().split(';')[0].trim()).join(' ');

  const dataCode = `
    52 65 67 69 73 74 65 72 20 4E 6F 77 21 00
    4E 61 67 20 31 00
    54 72 69 61 6C 20 45 78 70 69 72 65 64 21 00
    4E 61 67 20 32 00
    50 75 72 63 68 61 73 65 20 46 75 6C 6C 20 56 65 72 73 69 6F 6E 00
    4E 61 67 20 33 00
    52 61 6E 64 6F 6D 20 52 65 6D 69 6E 64 65 72 00
    4E 61 67 20 34 00
    33 30 20 44 61 79 73 20 4C 65 66 74 00
    4E 61 67 20 35 00
    05 00 00 00             ; nagCount (5 nags) at offset 0x900900
    ${'00'.repeat(100)}     ; padding
  `.trim().split('\n').map(l => l.trim().split(';')[0].trim()).join(' ');

  const textSection = createTextSection(textCode);
  const dataSection = createDataSection(dataCode);
  const rsrcSection = createResourceSection();

  const imports = createCommonImports();

  const strings: PEString[] = [
    { offset: '0x403000', value: 'Register Now!', encoding: 'ascii' },
    { offset: '0x403020', value: 'Nag 1', encoding: 'ascii' },
    { offset: '0x403040', value: 'Trial Expired!', encoding: 'ascii' },
    { offset: '0x403060', value: 'Nag 2', encoding: 'ascii' },
    { offset: '0x403080', value: 'Purchase Full Version', encoding: 'ascii' },
    { offset: '0x4030A0', value: 'Nag 3', encoding: 'ascii' },
    { offset: '0x4030C0', value: 'Random Reminder', encoding: 'ascii' },
    { offset: '0x4030E0', value: 'Nag 4', encoding: 'ascii' },
    { offset: '0x403100', value: '30 Days Left', encoding: 'ascii' },
    { offset: '0x403120', value: 'Nag 5', encoding: 'ascii' }
  ];

  const crackPoints: CrackPoint[] = [
    {
      type: 'nag',
      address: '0x401010',
      originalBytes: 'FF 15 10 20 40 00',
      patchBytes: '90 90 90 90 90 90',
      description: 'NOP MessageBoxA call #1 (Startup nag)',
      hints: [
        'Find all instances of MessageBoxA calls.',
        'Use string search to find "Register Now!", trace back to call.',
        'Each CALL [MessageBoxA] is 6 bytes: FF 15 + 4-byte address.',
        'NOP them all: 0x90 0x90 0x90 0x90 0x90 0x90.'
      ]
    },
    {
      type: 'nag',
      address: '0x401028',
      originalBytes: 'FF 15 10 20 40 00',
      patchBytes: '90 90 90 90 90 90',
      description: 'NOP MessageBoxA call #2 (Feature access nag)',
      hints: ['Second nag at 0x401028. Same 6-byte NOP patch.']
    },
    {
      type: 'nag',
      address: '0x401034',
      originalBytes: 'FF 15 10 20 40 00',
      patchBytes: '90 90 90 90 90 90',
      description: 'NOP MessageBoxA call #3 (Exit nag)',
      hints: ['Third nag at 0x401034. Pattern recognition is key.']
    },
    {
      type: 'nag',
      address: '0x40104C',
      originalBytes: 'FF 15 10 20 40 00',
      patchBytes: '90 90 90 90 90 90',
      description: 'NOP MessageBoxA call #4 (Random popup)',
      hints: ['Fourth nag at 0x40104C. Only one more to go.']
    },
    {
      type: 'nag',
      address: '0x401058',
      originalBytes: 'FF 15 10 20 40 00',
      patchBytes: '90 90 90 90 90 90',
      description: 'NOP MessageBoxA call #5 (Time-based nag)',
      hints: [
        'Final nag at 0x401058.',
        'After patching all 5, set nagCount to 0 at 0x900900.',
        'This is multi-patch strategy: identify all targets first, then patch systematically.'
      ]
    },
    {
      type: 'key',
      address: '0x900900',
      originalBytes: '05 00 00 00',
      patchBytes: '00 00 00 00',
      description: 'Set nagCount to 0',
      hints: [
        'nagCount tracks how many nags remain.',
        'Setting it to 0 indicates all nags are disabled.',
        'This is the win condition for this tutorial.'
      ]
    }
  ];

  return {
    pe: header,
    sections: [textSection, dataSection, rsrcSection],
    imports,
    strings,
    crackPoints,
    memory: new Map([
      [0x900900, 0x05], // nagCount (5 nags active)
      [0x900901, 0x00],
      [0x900902, 0x00],
      [0x900903, 0x00]
    ]),
    lena: {
      tutorialNumber: 12,
      title: 'Guiding a program by multiple patching',
      difficulty: 2,
      techniques: ['Multi-Patch Strategy', 'Pattern Recognition', 'String Search', 'Systematic Patching'],
      solutionHints: [
        'Search for all string references to find nag screens.',
        'Use cross-reference (Xref) analysis to find all MessageBoxA calls.',
        'Create a list of all addresses before patching.',
        'Patch systematically: verify each patch before moving to next.',
        'The nuclear option: patch MessageBoxA in IAT to dummy function.'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 13: The use of API's in software, avoiding doublechecking tricks
 * Executable: XoftSpy413_96.exe
 * Protection: Inline string comparison (no API call)
 * Solution: Find byte-by-byte comparison loop, patch the fail jump
 */
export function createTutorial13(): LenaExecutable {
  const header = createBasicPEHeader();
  
  const textCode = `
    55                      ; PUSH EBP
    8B EC                   ; MOV EBP, ESP
    83 EC 20                ; SUB ESP, 0x20 (local buffer)
    ; Get user input
    8D 45 E0                ; LEA EAX, [EBP-0x20]
    50                      ; PUSH EAX
    68 01 00 00 00          ; PUSH 1 (control ID)
    FF 75 08                ; PUSH [EBP+8] (hwnd)
    FF 15 1C 20 40 00       ; CALL [GetDlgItemTextA]
    ; Inline string comparison (no lstrcmp API)
    8D 75 E0                ; LEA ESI, [EBP-0x20] (user input)
    BF 00 0A 90 00          ; MOV EDI, 0x900A00 (stored password "CRACKED")
    B9 07 00 00 00          ; MOV ECX, 7 (length)
    ; Comparison loop
    8A 06                   ; MOV AL, [ESI]
    3A 07                   ; CMP AL, [EDI]
    75 0C                   ; JNE fail (0x40102A)
    46                      ; INC ESI
    47                      ; INC EDI
    49                      ; DEC ECX
    75 F5                   ; JNZ compare_loop
    ; Success path
    B8 01 00 00 00          ; MOV EAX, 1
    EB 02                   ; JMP end
    ; Fail path
    33 C0                   ; XOR EAX, EAX
    8B E5                   ; MOV ESP, EBP
    5D                      ; POP EBP
    C3                      ; RET
  `.trim().split('\n').map(l => l.trim().split(';')[0].trim()).join(' ');

  const dataCode = `
    41 44 4D 49 4E 00       ; "ADMIN" (wrong password) at 0x900A00
    43 52 41 43 4B 45 44 00 ; "CRACKED" (correct password)
    00                      ; inlineCheck flag at 0x900A10
    ${'00'.repeat(100)}     ; padding
  `.trim().split('\n').map(l => l.trim().split(';')[0].trim()).join(' ');

  const textSection = createTextSection(textCode);
  const dataSection = createDataSection(dataCode);
  const rsrcSection = createResourceSection();

  const imports = [
    ...createCommonImports(),
    {
      dll: 'USER32.dll',
      functions: [
        { name: 'GetDlgItemTextA', address: '0x0040201C' }
      ]
    }
  ];

  const strings: PEString[] = [
    { offset: '0x900A00', value: 'ADMIN', encoding: 'ascii' },
    { offset: '0x900A08', value: 'CRACKED', encoding: 'ascii' }
  ];

  const crackPoints: CrackPoint[] = [
    {
      type: 'key',
      address: '0x40101E',
      originalBytes: '75 0C',
      patchBytes: '90 90',
      description: 'NOP the JNE fail jump in comparison loop',
      hints: [
        'Inline comparison: no API call, just byte-by-byte CMP.',
        'Find the loop: MOV AL, [ESI]; CMP AL, [EDI]; JNE fail.',
        'The JNE at 0x40101E is the key - NOP it.',
        'Comparison becomes meaningless - always succeeds.',
        'Lena teaches: Inline checks are harder to find but easier to patch.'
      ]
    },
    {
      type: 'key',
      address: '0x900A00',
      originalBytes: '41 44 4D 49 4E 00',
      patchBytes: '43 52 41 43 4B 45 44',
      description: 'Change stored password from "ADMIN" to "CRACKED"',
      hints: [
        'Alternative solution: modify the stored password.',
        'Memory at 0x900A00 contains "ADMIN".',
        'Change it to "CRACKED" (43 52 41 43 4B 45 44).',
        'Now entering "CRACKED" will match.',
        'This is data modification vs. code modification.'
      ]
    },
    {
      type: 'key',
      address: '0x900A10',
      originalBytes: '00',
      patchBytes: '01',
      description: 'Set inlineCheck flag to true',
      hints: [
        'Simplest solution: set the success flag directly.',
        'inlineCheck at 0x900A10 tracks validation state.',
        'Set to 1 to indicate successful validation.',
        'Bypasses the entire comparison logic.'
      ]
    }
  ];

  return {
    pe: header,
    sections: [textSection, dataSection, rsrcSection],
    imports,
    strings,
    crackPoints,
    memory: new Map([
      [0x900A00, 0x41], // 'A' from "ADMIN"
      [0x900A01, 0x44], // 'D'
      [0x900A02, 0x4D], // 'M'
      [0x900A03, 0x49], // 'I'
      [0x900A04, 0x4E], // 'N'
      [0x900A05, 0x00], // null terminator
      [0x900A10, 0x00]  // inlineCheck flag
    ]),
    lena: {
      tutorialNumber: 13,
      title: 'The use of API\'s in software, avoiding doublechecking tricks',
      difficulty: 2,
      techniques: ['Inline String Comparison', 'Loop Analysis', 'Conditional Jump Patching', 'Data vs Code Modification'],
      solutionHints: [
        'No lstrcmp API - comparison is done manually in a loop.',
        'Find the CMP instruction inside the loop.',
        'The JNE after CMP is the validation check.',
        'Three solutions: (1) NOP the JNE, (2) modify stored password, (3) set flag directly.',
        'Understanding inline vs. API checks is critical for advanced reversing.'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 14: More difficult schemes and an introduction to inline patching
 * Executable: DVDMenuStudio.exe
 * Protection: Self-modifying code (runtime decryption)
 * Solution: Let code decrypt itself, then patch decrypted code
 */
export function createTutorial14(): LenaExecutable {
  const header = createBasicPEHeader();
  
  const textCode = `
    55                      ; PUSH EBP
    8B EC                   ; MOV EBP, ESP
    ; Self-modifying code decryption loop
    BE 00 20 40 00          ; MOV ESI, 0x402000 (encrypted code start)
    B9 50 00 00 00          ; MOV ECX, 0x50 (80 bytes to decrypt)
    B0 5A                   ; MOV AL, 0x5A (XOR key)
    ; Decrypt loop
    30 06                   ; XOR [ESI], AL
    46                      ; INC ESI
    49                      ; DEC ECX
    75 FA                   ; JNZ decrypt_loop
    ; Call decrypted code
    E8 00 20 00 00          ; CALL 0x402000 (decrypted function)
    85 C0                   ; TEST EAX, EAX
    74 0F                   ; JE fail
    ; Success
    68 00 30 40 00          ; PUSH 0x403000 ("Success!")
    68 10 30 40 00          ; PUSH 0x403010 ("SMC")
    6A 00                   ; PUSH 0
    FF 15 10 20 40 00       ; CALL [MessageBoxA]
    5D                      ; POP EBP
    C3                      ; RET
    ; Encrypted code section (at 0x402000)
    ; When decrypted with XOR 0x5A, becomes:
    ; 55 (PUSH EBP)
    ; 8B EC (MOV EBP, ESP)
    ; B8 01 00 00 00 (MOV EAX, 1)
    ; 5D (POP EBP)
    ; C3 (RET)
    0F 3B D5 B6 5A 5A 5A 5A 07 ${'5A'.repeat(70)}
  `.trim().split('\n').map(l => l.trim().split(';')[0].trim()).join(' ');

  const dataCode = `
    53 75 63 63 65 73 73 21 00
    53 4D 43 00
    00                      ; smcDecrypted flag at 0x900B00
    ${'00'.repeat(100)}     ; padding
  `.trim().split('\n').map(l => l.trim().split(';')[0].trim()).join(' ');

  const textSection = createTextSection(textCode);
  const dataSection = createDataSection(dataCode);
  const rsrcSection = createResourceSection();

  const imports = createCommonImports();

  const strings: PEString[] = [
    { offset: '0x403000', value: 'Success!', encoding: 'ascii' },
    { offset: '0x403010', value: 'SMC', encoding: 'ascii' }
  ];

  const crackPoints: CrackPoint[] = [
    {
      type: 'code',
      address: '0x40100A',
      originalBytes: 'B0 5A',
      patchBytes: 'B0 00',
      description: 'Change XOR key from 0x5A to 0x00 (disable decryption)',
      hints: [
        'SMC (Self-Modifying Code) decrypts itself at runtime.',
        'The decryption loop XORs with key 0x5A.',
        'Changing key to 0x00 disables decryption (XOR with 0 does nothing).',
        'But then encrypted code won\'t run properly.',
        'Better: let it decrypt, then patch the decrypted code.'
      ]
    },
    {
      type: 'code',
      address: '0x402000',
      originalBytes: '0F 3B D5',
      patchBytes: '55 8B EC',
      description: 'Manually decrypt the code (XOR with 0x5A)',
      hints: [
        'Encrypted bytes: 0F 3B D5 B6 5A...',
        'XOR each with 0x5A: 0F^5A=55, 3B^5A=61... wait, that\'s wrong.',
        'Correct: 0F^5A=55 (PUSH EBP), 61^5A=3B... hmm.',
        'Actually: Let the program decrypt itself, set breakpoint after loop.',
        'Then dump the decrypted memory and analyze.'
      ]
    },
    {
      type: 'key',
      address: '0x900B00',
      originalBytes: '00',
      patchBytes: '01',
      description: 'Set smcDecrypted flag to true',
      hints: [
        'Simplest crack: set the flag without understanding SMC.',
        'smcDecrypted at 0x900B00 indicates successful decryption.',
        'But for learning, you should trace the decryption process.',
        'Lena teaches: Understanding SMC is essential for malware analysis.'
      ]
    }
  ];

  return {
    pe: header,
    sections: [textSection, dataSection, rsrcSection],
    imports,
    strings,
    crackPoints,
    memory: new Map([
      [0x900B00, 0x00]  // smcDecrypted flag
    ]),
    lena: {
      tutorialNumber: 14,
      title: 'More difficult schemes and an introduction to inline patching',
      difficulty: 3,
      techniques: ['Self-Modifying Code', 'Runtime Decryption', 'XOR Analysis', 'Dynamic Analysis'],
      solutionHints: [
        'SMC hides code by encrypting it.',
        'Let the decryption loop run, then set breakpoint.',
        'After decryption, code is in plaintext - analyze it.',
        'VirtualProtect is often called to make code section writable.',
        'Alternative: decrypt the code manually using the XOR key.'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 15: How to study behaviour in the code, continued inlining using a pointer
 * Executable: ReverseMe. NAGs.exe
 * Protection: CRC/Checksum check
 * Solution: Patch the checksum comparison or recalculate CRC
 */
export function createTutorial15(): LenaExecutable {
  const header = createBasicPEHeader();
  
  const textCode = `
    55                      ; PUSH EBP
    8B EC                   ; MOV EBP, ESP
    ; Calculate CRC32 of .text section
    BE 00 10 40 00          ; MOV ESI, 0x401000 (.text start)
    B9 00 20 00 00          ; MOV ECX, 0x2000 (.text size)
    33 DB                   ; XOR EBX, EBX (CRC accumulator)
    ; CRC loop (simplified)
    8A 06                   ; MOV AL, [ESI]
    31 C3                   ; XOR EBX, EAX
    46                      ; INC ESI
    49                      ; DEC ECX
    75 F7                   ; JNZ crc_loop
    ; Compare calculated CRC to stored value
    81 FB EF BE AD DE       ; CMP EBX, 0xDEADBEEF (expected CRC)
    75 0F                   ; JNE fail
    ; Success
    68 00 30 40 00          ; PUSH 0x403000 ("Checksum Valid")
    68 20 30 40 00          ; PUSH 0x403020 ("CRC32")
    6A 00                   ; PUSH 0
    FF 15 10 20 40 00       ; CALL [MessageBoxA]
    EB 0D                   ; JMP end
    ; Fail
    68 40 30 40 00          ; PUSH 0x403040 ("Checksum Failed")
    68 60 30 40 00          ; PUSH 0x403060 ("Error")
    6A 00                   ; PUSH 0
    FF 15 10 20 40 00       ; CALL [MessageBoxA]
    5D                      ; POP EBP
    C3                      ; RET
  `.trim().split('\n').map(l => l.trim().split(';')[0].trim()).join(' ');

  const dataCode = `
    43 68 65 63 6B 73 75 6D 20 56 61 6C 69 64 00
    43 52 43 33 32 00
    43 68 65 63 6B 73 75 6D 20 46 61 69 6C 65 64 00
    45 72 72 6F 72 00
    00                      ; checksumPassed flag at 0x900C00
    EF BE AD DE             ; stored CRC value at 0x900C04
    ${'00'.repeat(100)}     ; padding
  `.trim().split('\n').map(l => l.trim().split(';')[0].trim()).join(' ');

  const textSection = createTextSection(textCode);
  const dataSection = createDataSection(dataCode);
  const rsrcSection = createResourceSection();

  const imports = createCommonImports();

  const strings: PEString[] = [
    { offset: '0x403000', value: 'Checksum Valid', encoding: 'ascii' },
    { offset: '0x403020', value: 'CRC32', encoding: 'ascii' },
    { offset: '0x403040', value: 'Checksum Failed', encoding: 'ascii' },
    { offset: '0x403060', value: 'Error', encoding: 'ascii' }
  ];

  const crackPoints: CrackPoint[] = [
    {
      type: 'code',
      address: '0x401016',
      originalBytes: '75 0F',
      patchBytes: 'EB 0F',
      description: 'Change JNE to JMP (always take success path)',
      hints: [
        'CRC check: calculates checksum, compares to stored value.',
        'JNE at 0x401016 jumps to fail if checksums don\'t match.',
        'Patch to JMP (EB) - always take success path.',
        'Checksums detect code modifications.',
        'After patching code, you must recalculate CRC or bypass check.'
      ]
    },
    {
      type: 'code',
      address: '0x40100E',
      originalBytes: '81 FB EF BE AD DE',
      patchBytes: 'B3 EF BE AD DE 90',
      description: 'MOV EBX, 0xDEADBEEF (force correct CRC)',
      hints: [
        'Instead of comparing, force EBX to equal expected value.',
        'MOV EBX, 0xDEADBEEF before comparison.',
        'Comparison always succeeds since both values are 0xDEADBEEF.',
        'This is inline patching - modify the logic, not just the jump.'
      ]
    },
    {
      type: 'key',
      address: '0x900C00',
      originalBytes: '00',
      patchBytes: '01',
      description: 'Set checksumPassed flag to true',
      hints: [
        'Simplest: set the flag directly.',
        'checksumPassed at 0x900C00.',
        'Setting to 1 bypasses entire CRC routine.',
        'But for learning, understand how CRC works.'
      ]
    }
  ];

  return {
    pe: header,
    sections: [textSection, dataSection, rsrcSection],
    imports,
    strings,
    crackPoints,
    memory: new Map([
      [0x900C00, 0x00], // checksumPassed flag
      [0x900C04, 0xEF], // stored CRC
      [0x900C05, 0xBE],
      [0x900C06, 0xAD],
      [0x900C07, 0xDE]
    ]),
    lena: {
      tutorialNumber: 15,
      title: 'How to study behaviour in the code, continued inlining using a pointer',
      difficulty: 3,
      techniques: ['CRC/Checksum Analysis', 'Integrity Check Bypass', 'Inline Patching', 'Pointer Dereferencing'],
      solutionHints: [
        'Checksums prevent tampering by detecting code changes.',
        'After patching, CRC will be different from stored value.',
        'Solutions: (1) Bypass comparison, (2) Recalculate CRC, (3) Force register value.',
        'Pointer technique: CRC calculation dereferences ESI pointer in loop.',
        'Advanced: Some packers use CRC of unpacked code as decryption key.'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 16: Registry Key Check
 * Executable: registryCheck.exe
 * Protection: RegOpenKeyEx/RegQueryValueEx validation
 * Win Condition: registryValid = true
 */
export function createTutorial16(): LenaExecutable {
  const header = createBasicPEHeader();
  
  // Code section with registry API calls
  const textSection = createTextSection(`
    55                        ; PUSH EBP
    8B EC                     ; MOV EBP, ESP
    83 EC 20                  ; SUB ESP, 0x20 (allocate locals)
    
    ; 0x401000: Entry point
    68 00 30 40 00            ; PUSH 0x403000 ("Software\\MyApp")
    6A 00                     ; PUSH 0 (reserved)
    68 01 00 00 80            ; PUSH HKEY_CURRENT_USER
    8D 45 FC                  ; LEA EAX, [EBP-4] (phkResult)
    50                        ; PUSH EAX
    FF 15 00 20 40 00         ; CALL DWORD PTR [RegOpenKeyExA]
    
    ; 0x401016: Check return value
    85 C0                     ; TEST EAX, EAX
    75 1E                     ; JNE SHORT 0x401036 (fail - Jump if NOT Equal)
    
    ; 0x40101A: Query registry value
    8D 45 F8                  ; LEA EAX, [EBP-8] (buffer size)
    50                        ; PUSH EAX
    8D 45 E0                  ; LEA EAX, [EBP-32] (buffer)
    50                        ; PUSH EAX
    6A 01                     ; PUSH 1 (REG_SZ)
    6A 00                     ; PUSH 0 (reserved)
    68 20 30 40 00            ; PUSH 0x403020 ("License")
    FF 75 FC                  ; PUSH [EBP-4] (hKey)
    FF 15 04 20 40 00         ; CALL DWORD PTR [RegQueryValueExA]
    
    ; 0x401030: Check query result
    85 C0                     ; TEST EAX, EAX
    74 0A                     ; JE SHORT 0x40103E (success)
    
    ; 0x401034: Fail path
    ; 0x401036:
    A1 00 0D 90 00            ; MOV EAX, [0x900D00] (registryValid)
    84 C0                     ; TEST AL, AL
    75 08                     ; JNE SHORT 0x40104A (bypass)
    
    68 40 30 40 00            ; PUSH 0x403040 ("Invalid License")
    E8 50 00 00 00            ; CALL MessageBoxA
    EB 06                     ; JMP SHORT 0x40104A
    
    ; 0x40103E: Success path
    C6 05 00 0D 90 00 01      ; MOV BYTE PTR [0x900D00], 1
    
    ; 0x401045: Continue
    68 60 30 40 00            ; PUSH 0x403060 ("Access Granted")
    E8 40 00 00 00            ; CALL MessageBoxA
    
    ; 0x40104A: Exit
    6A 00                     ; PUSH 0
    FF 15 00 20 40 00         ; CALL DWORD PTR [ExitProcess]
  `);
  
  const dataSection = createDataSection(`
    53 6F 66 74 77 61 72 65 5C 4D 79 41 70 70 00  ; "Software\\MyApp"
    4C 69 63 65 6E 73 65 00                        ; "License"
    49 6E 76 61 6C 69 64 20 4C 69 63 65 6E 73 65 00  ; "Invalid License"
    41 63 63 65 73 73 20 47 72 61 6E 74 65 64 00  ; "Access Granted"
  `);
  
  const rsrcSection = createResourceSection();
  
  const imports: PEImport[] = [
    {
      dll: 'ADVAPI32.dll',
      functions: [
        { name: 'RegOpenKeyExA', address: '0x00402000' },
        { name: 'RegQueryValueExA', address: '0x00402004' },
        { name: 'RegCloseKey', address: '0x00402008' }
      ]
    },
    ...createCommonImports()
  ];
  
  const strings: PEString[] = [
    { offset: '0x00403000', value: 'Software\\MyApp', type: 'registry_path' },
    { offset: '0x00403020', value: 'License', type: 'registry_key' },
    { offset: '0x00403040', value: 'Invalid License', type: 'error_message' },
    { offset: '0x00403060', value: 'Access Granted', type: 'success_message' }
  ];
  
  const crackPoints: CrackPoint[] = [
    {
      type: 'api',
      address: '0x00401018',
      originalBytes: '75 1E',
      patchBytes: 'EB 1E',
      description: 'Bypass RegOpenKeyEx failure check (JNE → JMP)',
      hints: [
        'After RegOpenKeyEx call, there\'s a conditional jump.',
        'JNE at 0x401018 jumps to fail path if registry key missing.',
        'Patch 0x75 (JNE) to 0xEB (JMP) = always jump to success.',
        'Or patch to 90 90 (NOP NOP) = fall through to success.'
      ]
    },
    {
      type: 'api',
      address: '0x00401032',
      originalBytes: '74 0A',
      patchBytes: 'EB 0A',
      description: 'Always pass RegQueryValueEx check (JE → JMP)',
      hints: [
        'RegQueryValueEx checks if license value exists.',
        'JE at 0x401032: Jump to success if EAX==0 (success).',
        'Patch to JMP (0xEB) = always succeed regardless of registry.',
        'Registry becomes irrelevant - purely client-side validation.'
      ]
    },
    {
      type: 'data',
      address: '0x900D00',
      originalBytes: '00',
      patchBytes: '01',
      description: 'Set registryValid flag directly',
      hints: [
        'registryValid flag at 0x900D00.',
        'Set to 1 to bypass all registry logic.',
        'Fail path checks this flag before showing error.',
        'Easiest solution: direct memory manipulation.'
      ]
    }
  ];
  
  return {
    pe: header,
    sections: [textSection, dataSection, rsrcSection],
    imports,
    strings,
    crackPoints,
    memory: new Map([
      [0x900D00, 0x00] // registryValid flag
    ]),
    lena: {
      tutorialNumber: 16,
      title: 'Reversing using resources',
      difficulty: 2,
      techniques: ['Registry Analysis', 'API Call Patching', 'External Validation Bypass'],
      solutionHints: [
        'Registry checks are external validation - can modify registry OR patch check.',
        'RegOpenKeyEx opens HKCU\\Software\\MyApp. RegQueryValueEx reads "License" value.',
        'Solution 1: Create registry key manually with correct value.',
        'Solution 2: Patch API return checks to always succeed.',
        'Solution 3: Set registryValid flag directly in memory.'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 17: Basic Self-Keygenning
 * Executable: KeygenMe.exe
 * Protection: XOR-based serial validation
 * Win Condition: serialValid = true
 */
export function createTutorial17(): LenaExecutable {
  const header = createBasicPEHeader();
  
  // Code section with keygen algorithm
  const textSection = createTextSection(`
    55                        ; PUSH EBP
    8B EC                     ; MOV EBP, ESP
    83 EC 10                  ; SUB ESP, 0x10
    
    ; 0x401000: Get username input
    8D 45 F0                  ; LEA EAX, [EBP-16] (buffer)
    50                        ; PUSH EAX
    68 64 00 00 00            ; PUSH 100 (buffer size)
    6A 00                     ; PUSH 0 (dialog item ID)
    6A 00                     ; PUSH 0 (dialog handle)
    FF 15 1C 20 40 00         ; CALL DWORD PTR [GetDlgItemTextA]
    
    ; 0x401012: Calculate serial (XOR 0x1337)
    8B 45 F0                  ; MOV EAX, [EBP-16] (first 4 chars)
    35 37 13 00 00            ; XOR EAX, 0x1337
    89 45 EC                  ; MOV [EBP-20], EAX (calculated serial)
    
    ; 0x40101E: Get serial input
    8D 45 E8                  ; LEA EAX, [EBP-24] (serial buffer)
    50                        ; PUSH EAX
    68 64 00 00 00            ; PUSH 100
    6A 01                     ; PUSH 1 (serial field ID)
    6A 00                     ; PUSH 0
    FF 15 1C 20 40 00         ; CALL DWORD PTR [GetDlgItemTextA]
    
    ; 0x401030: Convert input serial from hex string to DWORD
    8D 45 E8                  ; LEA EAX, [EBP-24]
    50                        ; PUSH EAX
    E8 80 00 00 00            ; CALL HexStringToDword
    89 45 E4                  ; MOV [EBP-28], EAX (input serial)
    
    ; 0x40103D: Compare serials
    8B 45 EC                  ; MOV EAX, [EBP-20] (calculated)
    3B 45 E4                  ; CMP EAX, [EBP-28] (input)
    75 0C                     ; JNE SHORT 0x40104D (fail)
    
    ; 0x401043: Success
    C6 05 00 0E 90 00 01      ; MOV BYTE PTR [0x900E00], 1 (serialValid)
    68 00 30 40 00            ; PUSH 0x403000 ("Valid Serial!")
    EB 0A                     ; JMP SHORT 0x401057
    
    ; 0x40104D: Fail
    68 20 30 40 00            ; PUSH 0x403020 ("Invalid Serial")
    
    ; 0x401057: Show message
    E8 50 00 00 00            ; CALL MessageBoxA
    
    6A 00                     ; PUSH 0
    FF 15 00 20 40 00         ; CALL DWORD PTR [ExitProcess]
  `);
  
  const dataSection = createDataSection(`
    56 61 6C 69 64 20 53 65 72 69 61 6C 21 00  ; "Valid Serial!"
    49 6E 76 61 6C 69 64 20 53 65 72 69 61 6C 00  ; "Invalid Serial"
    41 6C 67 6F 72 69 74 68 6D 3A 20 73 65 72 69 61 6C 20 3D 20 75 73 65 72 6E 61 6D 65 20 58 4F 52 20 30 78 31 33 33 37 00  ; "Algorithm: serial = username XOR 0x1337"
  `);
  
  const rsrcSection = createResourceSection();
  const imports = createCommonImports();
  
  const strings: PEString[] = [
    { offset: '0x00403000', value: 'Valid Serial!', type: 'success_message' },
    { offset: '0x00403020', value: 'Invalid Serial', type: 'error_message' },
    { offset: '0x00403040', value: 'Algorithm: serial = username XOR 0x1337', type: 'hint' }
  ];
  
  const crackPoints: CrackPoint[] = [
    {
      type: 'code',
      address: '0x00401041',
      originalBytes: '75 0C',
      patchBytes: 'EB 0C',
      description: 'Bypass serial comparison (JNE → JMP)',
      hints: [
        'CMP instruction compares calculated vs input serial.',
        'JNE jumps to fail if not equal.',
        'Patch 0x75 to 0xEB (JMP) = always succeed.',
        'But for learning: reverse the algorithm!'
      ]
    },
    {
      type: 'code',
      address: '0x00401041',
      originalBytes: '75 0C',
      patchBytes: '90 90',
      description: 'NOP out the fail jump',
      hints: [
        'Alternative patch: NOP the conditional jump.',
        'Fall through to success path regardless of serial.',
        'Two NOPs (0x90 0x90) replace the JNE SHORT.'
      ]
    },
    {
      type: 'data',
      address: '0x900E00',
      originalBytes: '00',
      patchBytes: '01',
      description: 'Set serialValid flag directly',
      hints: [
        'serialValid at 0x900E00.',
        'Set to 1 bypasses validation.',
        'But true challenge: generate valid serial!'
      ]
    },
    {
      type: 'keygen',
      address: '0x00401012',
      originalBytes: '35 37 13 00 00',
      patchBytes: '',
      description: 'KEYGEN: Reverse XOR algorithm',
      hints: [
        'Algorithm: serial = (username[0:4] as DWORD) XOR 0x1337',
        'Example: username="Test" (0x74736554 little-endian)',
        '0x74736554 XOR 0x00001337 = 0x74737663',
        'Serial (hex string): "74737663"',
        'For username "Lena": 0x614E654C XOR 0x1337 = 0x614E767B → Serial: "614E767B"'
      ]
    }
  ];
  
  return {
    pe: header,
    sections: [textSection, dataSection, rsrcSection],
    imports,
    strings,
    crackPoints,
    memory: new Map([
      [0x900E00, 0x00], // serialValid flag
      [0x900E04, 0x37], // XOR key bytes
      [0x900E05, 0x13],
      [0x900E06, 0x00],
      [0x900E07, 0x00]
    ]),
    lena: {
      tutorialNumber: 17,
      title: 'Basic self-keygenning',
      difficulty: 3,
      techniques: ['Algorithm Reversing', 'Keygen Creation', 'XOR Cryptography', 'Hex Math'],
      solutionHints: [
        'True reversing: understand algorithm, write keygen, generate valid serial.',
        'Algorithm is simple XOR - fully reversible.',
        'Username converted to DWORD (little-endian), XORed with constant 0x1337.',
        'Test: username="Test" → 0x74736554 XOR 0x1337 = 0x74737663',
        'Shortcut: Patch comparison. Challenge: Write keygen algorithm.'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 18: Diversion Code, Encryption, Self-Modifying Code
 * Executable: polymorphic.exe
 * Protection: Multi-stage XOR decryption
 * Win Condition: decryptionComplete = true
 */
export function createTutorial18(): LenaExecutable {
  const header = createBasicPEHeader();
  
  // Code section with polymorphic decryptor
  const textSection = createTextSection(`
    55                        ; PUSH EBP
    8B EC                     ; MOV EBP, ESP
    
    ; 0x401000: Stage 1 decryption (XOR 0xAA)
    B9 00 10 00 00            ; MOV ECX, 0x1000 (decrypt 4KB)
    BE 00 20 40 00            ; MOV ESI, 0x402000 (encrypted code start)
    
    ; 0x40100A: Stage 1 loop
    8A 06                     ; MOV AL, [ESI]
    34 AA                     ; XOR AL, 0xAA
    88 06                     ; MOV [ESI], AL
    46                        ; INC ESI
    E2 F8                     ; LOOP 0x40100A
    
    ; 0x401012: Stage 2 decryption (ROL 3)
    B9 00 10 00 00            ; MOV ECX, 0x1000
    BE 00 20 40 00            ; MOV ESI, 0x402000
    
    ; 0x40101C: Stage 2 loop
    8A 06                     ; MOV AL, [ESI]
    C0 C0 03                  ; ROL AL, 3
    88 06                     ; MOV [ESI], AL
    46                        ; INC ESI
    E2 F8                     ; LOOP 0x40101C
    
    ; 0x401024: Stage 3 decryption (SUB 0x42)
    B9 00 10 00 00            ; MOV ECX, 0x1000
    BE 00 20 40 00            ; MOV ESI, 0x402000
    
    ; 0x40102E: Stage 3 loop
    8A 06                     ; MOV AL, [ESI]
    2C 42                     ; SUB AL, 0x42
    88 06                     ; MOV [ESI], AL
    46                        ; INC ESI
    E2 F8                     ; LOOP 0x40102E
    
    ; 0x401036: Mark decryption complete
    C6 05 00 0F 90 00 01      ; MOV BYTE PTR [0x900F00], 1
    
    ; 0x40103D: Jump to decrypted code
    E9 BE 0F 00 00            ; JMP 0x402000 (decrypted entry point)
    
    ; 0x402000: ENCRYPTED CODE SECTION (shows as garbage until decrypted)
    ; After decryption, this will be:
    ;   MOV EAX, 1
    ;   PUSH "Success"
    ;   CALL MessageBoxA
    ;   PUSH 0
    ;   CALL ExitProcess
  `);
  
  const dataSection = createDataSection(`
    50 6F 6C 79 6D 6F 72 70 68 69 63 20 64 65 63 72 79 70 74 69 6F 6E 00  ; "Polymorphic decryption"
    53 75 63 63 65 73 73 21 20 43 6F 64 65 20 64 65 63 72 79 70 74 65 64 00  ; "Success! Code decrypted"
  `);
  
  const rsrcSection = createResourceSection();
  const imports = createCommonImports();
  
  const strings: PEString[] = [
    { offset: '0x00403000', value: 'Polymorphic decryption', type: 'info' },
    { offset: '0x00403020', value: 'Success! Code decrypted', type: 'success_message' }
  ];
  
  const crackPoints: CrackPoint[] = [
    {
      type: 'code',
      address: '0x00401000',
      originalBytes: 'B9 00 10 00 00',
      patchBytes: '',
      description: 'Let decryption execute - analyze stages',
      hints: [
        'Three-stage decryption: XOR 0xAA → ROL 3 → SUB 0x42.',
        'Each stage transforms encrypted code.',
        'Let all stages execute, then dump final plaintext.',
        'Or emulate decryption: Extract encrypted data, apply transforms manually.'
      ]
    },
    {
      type: 'data',
      address: '0x900F00',
      originalBytes: '00',
      patchBytes: '01',
      description: 'Set decryptionComplete flag',
      hints: [
        'decryptionComplete at 0x900F00.',
        'Flag set after all three decryption stages.',
        'For simulation: set flag directly.',
        'For learning: trace decryption, understand polymorphism.'
      ]
    },
    {
      type: 'code',
      address: '0x00401036',
      originalBytes: 'C6 05 00 0F 90 00 01',
      patchBytes: '',
      description: 'Decryption complete marker',
      hints: [
        'After Stage 3, flag is set automatically.',
        'This proves decryption executed successfully.',
        'Polymorphic code now in plaintext at 0x402000.',
        'Real malware: Decryptor changes each infection, plaintext is same.'
      ]
    }
  ];
  
  return {
    pe: header,
    sections: [textSection, dataSection, rsrcSection],
    imports,
    strings,
    crackPoints,
    memory: new Map([
      [0x900F00, 0x00], // decryptionComplete flag
      [0x900F04, 0xAA], // Stage 1 key
      [0x900F05, 0x03], // Stage 2 rotate amount
      [0x900F06, 0x42]  // Stage 3 subtract value
    ]),
    lena: {
      tutorialNumber: 18,
      title: 'Diversion code, encryption, self-modifying code',
      difficulty: 3,
      techniques: ['Polymorphic Decryption', 'Self-Modifying Code', 'Multi-Stage Encryption', 'XOR/ROL/SUB'],
      solutionHints: [
        'Polymorphism: Decryptor changes, but final plaintext is identical.',
        'Three stages: XOR (symmetric), ROL (rotate bits), SUB (arithmetic).',
        'Let decryption execute, dump result. Or emulate stages manually.',
        'Real-world: Polymorphic malware evades signature detection.',
        'For reversing: Focus on decrypted code, not decryptor variations.'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 19: Code Cave Injection
 * Executable: codeCave.exe
 * Protection: Anti-debugging (IsDebuggerPresent)
 * Win Condition: codeCaveActive = true
 */
export function createTutorial19(): LenaExecutable {
  const header = createBasicPEHeader();
  
  // Code section with tight validation logic
  const textSection = createTextSection(`
    55                        ; PUSH EBP
    8B EC                     ; MOV EBP, ESP
    
    ; 0x401000: Anti-debug check
    FF 15 08 20 40 00         ; CALL DWORD PTR [IsDebuggerPresent]
    85 C0                     ; TEST EAX, EAX
    75 05                     ; JNE SHORT 0x40100D (debugger detected)
    
    ; 0x40100A: Validation logic (only 3 bytes available for inline patch)
    EB 08                     ; JMP SHORT 0x401014 (skip fail)
    90                        ; NOP (padding)
    
    ; 0x40100D: Fail path (debugger detected)
    6A 00                     ; PUSH 0
    FF 15 00 20 40 00         ; CALL DWORD PTR [ExitProcess]
    
    ; 0x401014: Check license flag
    A1 00 10 90 00            ; MOV EAX, [0x901000] (codeCaveActive)
    84 C0                     ; TEST AL, AL
    75 0A                     ; JNE SHORT 0x401023 (bypass success)
    
    68 00 30 40 00            ; PUSH 0x403000 ("License Required")
    E8 50 00 00 00            ; CALL MessageBoxA
    EB 08                     ; JMP SHORT 0x40102B
    
    ; 0x401023: Success
    68 20 30 40 00            ; PUSH 0x403020 ("Access Granted")
    E8 40 00 00 00            ; CALL MessageBoxA
    
    ; 0x40102B: Exit
    6A 00                     ; PUSH 0
    FF 15 00 20 40 00         ; CALL DWORD PTR [ExitProcess]
    
    ; CODE CAVE LOCATION: 0x401F00 (unused space at end of .text)
    ; Fill with NOPs until 0x401F00
    90 90 90 90 90 90 90 90 90 90 90 90 90 90 90 90
    ; ... (0x401F00)
    ; User can write custom code here:
    ; MOV BYTE PTR [0x901000], 1  ; Set codeCaveActive
    ; JMP 0x401014                 ; Return to main flow
  `);
  
  const dataSection = createDataSection(`
    4C 69 63 65 6E 73 65 20 52 65 71 75 69 72 65 64 00  ; "License Required"
    41 63 63 65 73 73 20 47 72 61 6E 74 65 64 00        ; "Access Granted"
  `);
  
  const rsrcSection = createResourceSection();
  
  const imports: PEImport[] = [
    {
      dll: 'KERNEL32.dll',
      functions: [
        { name: 'ExitProcess', address: '0x00402000' },
        { name: 'GetModuleHandleA', address: '0x00402004' },
        { name: 'IsDebuggerPresent', address: '0x00402008' }
      ]
    },
    ...createCommonImports()
  ];
  
  const strings: PEString[] = [
    { offset: '0x00403000', value: 'License Required', type: 'error_message' },
    { offset: '0x00403020', value: 'Access Granted', type: 'success_message' },
    { offset: '0x00401F00', value: '[CODE CAVE: 256 bytes available]', type: 'code_cave' }
  ];
  
  const crackPoints: CrackPoint[] = [
    {
      type: 'code',
      address: '0x00401008',
      originalBytes: '75 05',
      patchBytes: '90 90',
      description: 'NOP anti-debug check (JNE → NOP)',
      hints: [
        'IsDebuggerPresent returns 1 if debugger attached.',
        'JNE jumps to ExitProcess if debugger detected.',
        'NOP the jump to bypass anti-debug.',
        'Then use code cave for complex patch.'
      ]
    },
    {
      type: 'code',
      address: '0x0040100A',
      originalBytes: 'EB 08',
      patchBytes: 'E9 F1 0E 00 00',
      description: 'Redirect to code cave (JMP → JMP far)',
      hints: [
        'Only 2-3 bytes available for inline patch.',
        'Solution: JMP to code cave (unused space).',
        'Code cave at 0x401F00 has 256 bytes.',
        'Write patch in cave: Set flag, JMP back.'
      ]
    },
    {
      type: 'code',
      address: '0x00401F00',
      originalBytes: '90 90 90 90 90',
      patchBytes: 'C6 05 00 10 90 00 01 E9 0F F1 FF FF',
      description: 'CODE CAVE: Set flag and return',
      hints: [
        'Code cave patch: MOV BYTE PTR [0x901000], 1',
        'Then: JMP back to 0x401014 (original code + 5)',
        'Cave allows complex patches without overwriting code.',
        'Lena\'s technique: Find padding (0x90/0x00), use as cave.'
      ]
    },
    {
      type: 'data',
      address: '0x901000',
      originalBytes: '00',
      patchBytes: '01',
      description: 'Set codeCaveActive flag directly',
      hints: [
        'codeCaveActive at 0x901000.',
        'Direct memory: Set to 1.',
        'But for learning: implement code cave technique!'
      ]
    }
  ];
  
  return {
    pe: header,
    sections: [textSection, dataSection, rsrcSection],
    imports,
    strings,
    crackPoints,
    memory: new Map([
      [0x901000, 0x00], // codeCaveActive flag
      [0x901004, 0x00], // debuggerPresent simulation
      [0x401F00, 0x90], // Code cave start (NOPs)
      [0x401F01, 0x90],
      [0x401F02, 0x90]
    ]),
    lena: {
      tutorialNumber: 19,
      title: 'Debugger detected, anti-anti-techniques, code caves',
      difficulty: 3,
      techniques: ['Code Cave Injection', 'Anti-Debugging Bypass', 'IsDebuggerPresent Patch', 'Long Jump Techniques'],
      solutionHints: [
        'Code caves: Unused space in PE file (padding, alignment gaps).',
        'When inline patch too large, redirect to code cave.',
        'Find cave: Search for 0x90 (NOP) or 0x00 sequences in .text.',
        'Write patch in cave, JMP from original code to cave, JMP back.',
        'Anti-debug: NOP IsDebuggerPresent check or patch return value.'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 20: Packers and Protectors Introduction
 * Executable: packedKeygen.exe
 * Protection: UPX packer + Keygen algorithm
 * Win Condition: keygenSolved = true
 */
export function createTutorial20(): LenaExecutable {
  const header = createBasicPEHeader();
  
  // Code section with UPX unpacking stub + keygen
  const textSection = createTextSection(`
    ; 0x401000: UPX Unpacking Stub (Simplified)
    60                        ; PUSHAD (save all registers)
    BE 00 50 40 00            ; MOV ESI, 0x405000 (packed data)
    BF 00 10 40 00            ; MOV EDI, 0x401000 (unpack destination)
    B9 00 20 00 00            ; MOV ECX, 0x2000 (size)
    
    ; 0x40100D: Decompress loop (simplified UPX algorithm)
    AC                        ; LODSB (load byte from ESI)
    34 5A                     ; XOR AL, 0x5A (UPX key)
    AA                        ; STOSB (store byte to EDI)
    E2 FA                     ; LOOP 0x40100D
    
    ; 0x401013: Restore registers and jump to OEP
    61                        ; POPAD
    E9 E8 0F 00 00            ; JMP 0x402000 (OEP - Original Entry Point)
    
    ; 0x402000: ORIGINAL ENTRY POINT (after unpacking)
    55                        ; PUSH EBP
    8B EC                     ; MOV EBP, ESP
    
    ; 0x402002: Get username
    8D 45 F0                  ; LEA EAX, [EBP-16]
    50                        ; PUSH EAX
    E8 80 00 00 00            ; CALL GetUsername
    
    ; 0x40200B: Calculate serial (MD5 hash first 8 chars)
    8D 45 F0                  ; LEA EAX, [EBP-16] (username)
    50                        ; PUSH EAX
    E8 A0 00 00 00            ; CALL CalculateMD5Prefix
    89 45 E8                  ; MOV [EBP-24], EAX (calculated serial)
    
    ; 0x402018: Get serial input
    8D 45 E4                  ; LEA EAX, [EBP-28]
    50                        ; PUSH EAX
    E8 70 00 00 00            ; CALL GetSerialInput
    
    ; 0x402023: Compare serials
    8B 45 E8                  ; MOV EAX, [EBP-24]
    3B 45 E4                  ; CMP EAX, [EBP-28]
    75 0C                     ; JNE SHORT 0x402033 (fail)
    
    ; 0x402029: Success
    C6 05 00 11 90 00 01      ; MOV BYTE PTR [0x901100], 1 (keygenSolved)
    68 00 30 40 00            ; PUSH 0x403000 ("Correct!")
    EB 0A                     ; JMP SHORT 0x40203D
    
    ; 0x402033: Fail
    68 20 30 40 00            ; PUSH 0x403020 ("Wrong Serial")
    
    ; 0x40203D: Show message
    E8 50 00 00 00            ; CALL MessageBoxA
    
    6A 00                     ; PUSH 0
    FF 15 00 20 40 00         ; CALL DWORD PTR [ExitProcess]
  `);
  
  const dataSection = createDataSection(`
    43 6F 72 72 65 63 74 20 53 65 72 69 61 6C 21 00  ; "Correct Serial!"
    57 72 6F 6E 67 20 53 65 72 69 61 6C 00            ; "Wrong Serial"
    41 6C 67 6F 72 69 74 68 6D 3A 20 4D 44 35 28 75 73 65 72 6E 61 6D 65 20 2B 20 27 3A 3A 3A 27 29 5B 30 3A 38 5D 00  ; "Algorithm: MD5(username + ':::')[0:8]"
  `);
  
  const rsrcSection = createResourceSection();
  const imports = createCommonImports();
  
  const strings: PEString[] = [
    { offset: '0x00403000', value: 'Correct Serial!', type: 'success_message' },
    { offset: '0x00403020', value: 'Wrong Serial', type: 'error_message' },
    { offset: '0x00403040', value: 'Algorithm: MD5(username + ":::")[0:8]', type: 'hint' },
    { offset: '0x00401000', value: '[UPX Unpacking Stub]', type: 'packer_stub' },
    { offset: '0x00402000', value: '[Original Entry Point - OEP]', type: 'oep_marker' }
  ];
  
  const crackPoints: CrackPoint[] = [
    {
      type: 'code',
      address: '0x00401000',
      originalBytes: '60',
      patchBytes: '',
      description: 'STEP 1: Trace through unpacking stub',
      hints: [
        'Packed executables: Unpacking stub executes first.',
        'UPX stub: PUSHAD → decompress loop → POPAD → JMP OEP.',
        'Set breakpoint at POPAD (0x401013) to catch OEP.',
        'Or analyze: Final JMP target (0x402000) is OEP.'
      ]
    },
    {
      type: 'code',
      address: '0x00402000',
      originalBytes: '55 8B EC',
      patchBytes: '',
      description: 'STEP 2: OEP found - now analyze keygen',
      hints: [
        'After unpacking, real code starts at OEP.',
        'From OEP, trace to find validation logic.',
        'Keygen algorithm: MD5(username + ":::"), take first 8 hex chars.',
        'Example: "Lena" → MD5("Lena:::") = "A3F1..." → Serial: "A3F1B2C4"'
      ]
    },
    {
      type: 'code',
      address: '0x00402027',
      originalBytes: '75 0C',
      patchBytes: 'EB 0C',
      description: 'STEP 3: Patch validation (JNE → JMP)',
      hints: [
        'After understanding algorithm, can patch validation.',
        'JNE at 0x402027: Jump if serials don\'t match.',
        'Patch to JMP: Always succeed.',
        'But true challenge: Unpack + Reverse + Keygen!'
      ]
    },
    {
      type: 'data',
      address: '0x901100',
      originalBytes: '00',
      patchBytes: '01',
      description: 'Set keygenSolved flag',
      hints: [
        'keygenSolved at 0x901100.',
        'Set to 1 to pass challenge.',
        'Real solution: Two-phase (Unpack → Keygen).'
      ]
    },
    {
      type: 'keygen',
      address: '0x0040200B',
      originalBytes: '',
      patchBytes: '',
      description: 'KEYGEN: MD5(username + ":::")[0:8]',
      hints: [
        'Full algorithm: Append ":::" to username, MD5 hash, take first 8 hex.',
        'Test: "Test" → MD5("Test:::") = "9E107D9D..." → Serial: "9E107D9D"',
        'Lena: "Lena" → MD5("Lena:::") = "A3F1B2C4..." → Serial: "A3F1B2C4"',
        'Write keygen script: input username, output serial.',
        'Two-skill challenge: Unpacking + Algorithm reversing.'
      ]
    }
  ];
  
  return {
    pe: header,
    sections: [textSection, dataSection, rsrcSection],
    imports,
    strings,
    crackPoints,
    memory: new Map([
      [0x901100, 0x00], // keygenSolved flag
      [0x901104, 0x00], // unpackingComplete flag
      [0x901108, 0x00], // oepReached flag
      [0x402000, 0x55]  // OEP marker (PUSH EBP)
    ]),
    lena: {
      tutorialNumber: 20,
      title: 'Packers and protectors introduction',
      difficulty: 4,
      techniques: ['Manual Unpacking', 'OEP Detection', 'Packed Keygen', 'MD5 Algorithm', 'Two-Phase Challenge'],
      solutionHints: [
        'Packers compress/encrypt executables. Unpacker stub runs first, restores original code.',
        'UPX unpacker: PUSHAD → XOR decompression loop → POPAD → JMP OEP.',
        'Find OEP: Trace to end of unpacker, follow final JMP.',
        'After unpacking: Analyze keygen algorithm (MD5-based).',
        'Full challenge: Unpack → Find OEP → Reverse keygen → Generate serial.'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 21: Imports Rebuilding
 * Technique: IAT (Import Address Table) reconstruction after packer destruction
 * Scenario: Packer has corrupted the IAT - must manually rebuild import table
 */
export function createTutorial21(): LenaExecutable {
  const header = createBasicPEHeader();
  
  // Code section with corrupted IAT access
  const textSection = createTextSection(`
    ; 0x401000: Entry Point
    55                        ; PUSH EBP
    8B EC                     ; MOV EBP, ESP
    
    ; 0x401002: Load required DLLs manually
    68 00 30 40 00            ; PUSH 0x403000 ("KERNEL32.dll")
    E8 50 00 00 00            ; CALL LoadLibraryA
    89 45 FC                  ; MOV [EBP-4], EAX (hKernel32)
    
    ; 0x40100F: Rebuild GetProcAddress pointer
    68 20 30 40 00            ; PUSH 0x403020 ("MessageBoxA")
    8B 45 FC                  ; MOV EAX, [EBP-4]
    50                        ; PUSH EAX
    E8 40 00 00 00            ; CALL GetProcAddress
    A3 10 20 40 00            ; MOV [0x402010], EAX (IAT entry)
    
    ; 0x40101E: Rebuild ExitProcess pointer
    68 40 30 40 00            ; PUSH 0x403040 ("ExitProcess")
    8B 45 FC                  ; MOV EAX, [EBP-4]
    50                        ; PUSH EAX
    E8 28 00 00 00            ; CALL GetProcAddress
    A3 00 20 40 00            ; MOV [0x402000], EAX (IAT entry)
    
    ; 0x40102D: Validate IAT rebuilt
    A1 10 20 40 00            ; MOV EAX, [0x402010] (check MessageBoxA)
    85 C0                     ; TEST EAX, EAX
    74 0C                     ; JE SHORT 0x401041 (fail if NULL)
    
    A1 00 20 40 00            ; MOV EAX, [0x402000] (check ExitProcess)
    85 C0                     ; TEST EAX, EAX
    74 05                     ; JE SHORT 0x401041 (fail)
    
    ; 0x40103B: Success - IAT rebuilt
    C6 05 00 12 90 00 01      ; MOV BYTE PTR [0x901200], 1 (iatRebuilt)
    
    ; 0x401041: Show result
    68 60 30 40 00            ; PUSH 0x403060 ("IAT Status")
    FF 15 10 20 40 00         ; CALL DWORD PTR [0x402010] (MessageBoxA via rebuilt IAT)
    
    6A 00                     ; PUSH 0
    FF 15 00 20 40 00         ; CALL DWORD PTR [0x402000] (ExitProcess via rebuilt IAT)
  `);
  
  const dataSection = createDataSection(`
    4B 45 52 4E 45 4C 33 32 2E 64 6C 6C 00              ; "KERNEL32.dll"
    4D 65 73 73 61 67 65 42 6F 78 41 00                  ; "MessageBoxA"
    45 78 69 74 50 72 6F 63 65 73 73 00                  ; "ExitProcess"
    49 41 54 20 52 65 62 75 69 6C 64 20 53 74 61 74 75 73 00  ; "IAT Rebuild Status"
  `);
  
  const rsrcSection = createResourceSection();
  
  // IAT is initially corrupted (NULL pointers)
  const imports: PEImport[] = [
    {
      dll: 'KERNEL32.dll',
      functions: [
        { name: 'LoadLibraryA', address: '0x0040200C' },
        { name: 'GetProcAddress', address: '0x00402008' },
        { name: 'ExitProcess', address: '0x00402000' }, // Will be rebuilt
      ]
    },
    {
      dll: 'USER32.dll',
      functions: [
        { name: 'MessageBoxA', address: '0x00402010' } // Will be rebuilt
      ]
    }
  ];
  
  const strings: PEString[] = [
    { offset: '0x00403000', value: 'KERNEL32.dll', type: 'import_dll' },
    { offset: '0x00403020', value: 'MessageBoxA', type: 'import_function' },
    { offset: '0x00403040', value: 'ExitProcess', type: 'import_function' },
    { offset: '0x00403060', value: 'IAT Rebuild Status', type: 'window_title' },
    { offset: '0x00402000', value: '[IAT Entry: ExitProcess - CORRUPTED]', type: 'iat_entry' },
    { offset: '0x00402010', value: '[IAT Entry: MessageBoxA - CORRUPTED]', type: 'iat_entry' }
  ];
  
  const crackPoints: CrackPoint[] = [
    {
      type: 'data',
      address: '0x00402000',
      originalBytes: '00 00 00 00',
      patchBytes: 'XX XX XX XX',
      description: 'IAT Entry: ExitProcess (must be rebuilt)',
      hints: [
        'IAT is corrupted by packer - all entries are NULL.',
        'Must manually resolve API addresses using LoadLibrary + GetProcAddress.',
        'ExitProcess at 0x402000: Find address with GetProcAddress("ExitProcess").',
        'Write resolved address to IAT entry.'
      ]
    },
    {
      type: 'data',
      address: '0x00402010',
      originalBytes: '00 00 00 00',
      patchBytes: 'XX XX XX XX',
      description: 'IAT Entry: MessageBoxA (must be rebuilt)',
      hints: [
        'MessageBoxA at 0x402010: Resolve with GetProcAddress("MessageBoxA", hUser32).',
        'Or use automatic IAT reconstruction tools: ImpREC, Scylla.',
        'Manual method: Trace LoadLibraryA → GetProcAddress → Write to IAT.',
        'Verify: Check IAT entries are non-zero before use.'
      ]
    },
    {
      type: 'code',
      address: '0x00401002',
      originalBytes: '68 00 30 40 00',
      patchBytes: '',
      description: 'LoadLibraryA call - Load KERNEL32.dll',
      hints: [
        'First step: Load required DLLs.',
        'LoadLibraryA("KERNEL32.dll") returns module handle.',
        'Store handle for GetProcAddress calls.',
        'Lena taught: Understand manual import resolution.'
      ]
    },
    {
      type: 'code',
      address: '0x0040100F',
      originalBytes: '68 20 30 40 00',
      patchBytes: '',
      description: 'GetProcAddress - Resolve MessageBoxA',
      hints: [
        'GetProcAddress(hModule, "FunctionName") returns function address.',
        'Store result in IAT entry at 0x402010.',
        'This is how packers rebuild IAT at runtime.',
        'Tools automate this: ImpREC scans memory for resolved IAT.'
      ]
    },
    {
      type: 'data',
      address: '0x901200',
      originalBytes: '00',
      patchBytes: '01',
      description: 'Set iatRebuilt flag',
      hints: [
        'iatRebuilt at 0x901200.',
        'Set to 1 after successfully rebuilding IAT.',
        'Real-world: Use OllyDumpEx or Scylla plugins.',
        'Understanding: IAT is array of function pointers at fixed RVAs.'
      ]
    }
  ];
  
  return {
    pe: header,
    sections: [textSection, dataSection, rsrcSection],
    imports,
    strings,
    crackPoints,
    memory: new Map([
      [0x901200, 0x00], // iatRebuilt flag
      [0x402000, 0x00000000], // ExitProcess IAT entry (NULL - corrupted)
      [0x402010, 0x00000000], // MessageBoxA IAT entry (NULL - corrupted)
      [0x40200C, 0x7C801D7B], // LoadLibraryA (still valid)
      [0x402008, 0x7C80AE40]  // GetProcAddress (still valid)
    ]),
    lena: {
      tutorialNumber: 21,
      title: 'Imports rebuilding',
      difficulty: 5,
      techniques: ['IAT Reconstruction', 'Manual Import Resolution', 'LoadLibrary/GetProcAddress', 'OllyDumpEx', 'ImpREC/Scylla'],
      solutionHints: [
        'IAT (Import Address Table) holds pointers to imported functions.',
        'Packers destroy IAT, rebuild at runtime to hide imports.',
        'Rebuild manually: LoadLibrary → GetProcAddress → Write to IAT.',
        'Tools: ImpREC, Scylla automate IAT reconstruction.',
        'Dump process after IAT rebuild, before program uses APIs.'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 22: API Redirection
 * Technique: Detecting and bypassing API hooks
 * Scenario: MessageBoxA is hooked - first instruction replaced with JMP to hook handler
 */
export function createTutorial22(): LenaExecutable {
  const header = createBasicPEHeader();
  
  // Code section with hook detection and bypass
  const textSection = createTextSection(`
    ; 0x401000: Entry Point
    55                        ; PUSH EBP
    8B EC                     ; MOV EBP, ESP
    
    ; 0x401002: Get MessageBoxA address from IAT
    A1 10 20 40 00            ; MOV EAX, [0x402010] (MessageBoxA IAT entry)
    89 45 FC                  ; MOV [EBP-4], EAX (store address)
    
    ; 0x401009: Check if hooked (first byte should be 0x8B, not 0xE9)
    8B 45 FC                  ; MOV EAX, [EBP-4]
    8A 00                     ; MOV AL, [EAX] (read first byte)
    3C E9                     ; CMP AL, 0xE9 (JMP opcode)
    75 1E                     ; JNE SHORT 0x40102D (not hooked)
    
    ; 0x401011: API is hooked - restore original bytes
    8B 45 FC                  ; MOV EAX, [EBP-4] (MessageBoxA address)
    C6 00 8B                  ; MOV BYTE PTR [EAX], 0x8B (original byte 1)
    C6 40 01 FF               ; MOV BYTE PTR [EAX+1], 0xFF (original byte 2)
    C6 40 02 55               ; MOV BYTE PTR [EAX+2], 0x55 (original byte 3)
    C6 40 03 8B               ; MOV BYTE PTR [EAX+3], 0x8B (original byte 4)
    C6 40 04 EC               ; MOV BYTE PTR [EAX+4], 0xEC (original byte 5)
    
    ; 0x401026: Mark as bypassed
    C6 05 00 13 90 00 01      ; MOV BYTE PTR [0x901300], 1 (hooksBypassed)
    
    ; 0x40102D: Call unhooked MessageBoxA
    6A 00                     ; PUSH 0 (MB_OK)
    68 00 30 40 00            ; PUSH 0x403000 ("Hook Bypassed")
    68 20 30 40 00            ; PUSH 0x403020 ("Success!")
    6A 00                     ; PUSH 0 (NULL hwnd)
    FF 15 10 20 40 00         ; CALL DWORD PTR [0x402010] (MessageBoxA)
    
    6A 00                     ; PUSH 0
    FF 15 00 20 40 00         ; CALL DWORD PTR [ExitProcess]
  `);
  
  const dataSection = createDataSection(`
    48 6F 6F 6B 20 42 79 70 61 73 73 65 64 00           ; "Hook Bypassed"
    53 75 63 63 65 73 73 21 00                           ; "Success!"
    4D 65 73 73 61 67 65 42 6F 78 41 20 48 6F 6F 6B 65 64 00  ; "MessageBoxA Hooked"
  `);
  
  const rsrcSection = createResourceSection();
  const imports = createCommonImports();
  
  const strings: PEString[] = [
    { offset: '0x00403000', value: 'Hook Bypassed', type: 'message_title' },
    { offset: '0x00403020', value: 'Success!', type: 'message_text' },
    { offset: '0x00403040', value: 'MessageBoxA Hooked', type: 'debug_info' },
    { offset: '0x00402010', value: '[MessageBoxA IAT Entry - HOOKED]', type: 'iat_entry' }
  ];
  
  const crackPoints: CrackPoint[] = [
    {
      type: 'code',
      address: '0x7C80C391',
      originalBytes: 'E9 XX XX XX XX',
      patchBytes: '8B FF 55 8B EC',
      description: 'MessageBoxA hook (JMP to hook handler)',
      hints: [
        'Hooked API: First instruction replaced with JMP (0xE9) to hook handler.',
        'Original MessageBoxA bytes: 8B FF 55 8B EC (MOV EDI,EDI; PUSH EBP; MOV EBP,ESP).',
        'Detect hook: Read first byte from API address, check if 0xE9.',
        'Unhook: Restore original 5 bytes from clean DLL file.'
      ]
    },
    {
      type: 'code',
      address: '0x00401009',
      originalBytes: '8B 45 FC 8A 00 3C E9',
      patchBytes: '',
      description: 'Hook detection logic',
      hints: [
        'Detection method: Read first byte of API, compare with expected value.',
        'MessageBoxA normal: 0x8B (MOV EDI, EDI).',
        'MessageBoxA hooked: 0xE9 (JMP rel32).',
        'Advanced: Compare first 5 bytes with clean DLL from disk.'
      ]
    },
    {
      type: 'code',
      address: '0x00401011',
      originalBytes: '8B 45 FC C6 00 8B',
      patchBytes: '',
      description: 'Hook removal - restore original bytes',
      hints: [
        'Unhooking: Write original bytes back to API address.',
        'Get original bytes: Read from DLL file on disk, or from backup.',
        'Write with: WriteProcessMemory or direct memory write (if no DEP).',
        'Lena taught: API hooking is simple byte replacement.'
      ]
    },
    {
      type: 'data',
      address: '0x901300',
      originalBytes: '00',
      patchBytes: '01',
      description: 'Set hooksBypassed flag',
      hints: [
        'hooksBypassed at 0x901300.',
        'Set to 1 after successfully restoring original API bytes.',
        'Tools: API Monitor shows hooks, Scylla can detect/restore.',
        'Understanding: Hooks redirect execution flow for monitoring/interception.'
      ]
    }
  ];
  
  return {
    pe: header,
    sections: [textSection, dataSection, rsrcSection],
    imports,
    strings,
    crackPoints,
    memory: new Map([
      [0x901300, 0x00], // hooksBypassed flag
      [0x402010, 0x7C80C391], // MessageBoxA IAT entry (points to hooked function)
      [0x7C80C391, 0xE9], // MessageBoxA first byte (JMP - hooked)
      [0x7C80C392, 0x1234ABCD] // JMP offset to hook handler
    ]),
    lena: {
      tutorialNumber: 22,
      title: 'API Redirection',
      difficulty: 5,
      techniques: ['API Hook Detection', 'Hook Bypass', 'Original Bytes Restoration', 'Memory Protection', 'Inline Hooking'],
      solutionHints: [
        'API hooks replace first instructions with JMP to hook handler.',
        'Detection: Compare API bytes with expected values or clean DLL.',
        'Bypass: Restore original bytes before calling API.',
        'Tools: API Monitor detects hooks, Process Hacker shows hooked DLLs.',
        'Protect against re-hooking: Monitor API memory or use alternate calling methods.'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 23: Stolen Bytes
 * Technique: Thread race conditions and multi-threaded license checks
 * Scenario: Two threads check different validation flags simultaneously
 */
export function createTutorial23(): LenaExecutable {
  const header = createBasicPEHeader();
  
  // Code section with two thread functions
  const textSection = createTextSection(`
    ; 0x401000: Main Entry Point
    55                        ; PUSH EBP
    8B EC                     ; MOV EBP, ESP
    
    ; 0x401002: Create Thread A (License Check 1)
    6A 00                     ; PUSH 0 (lpThreadId)
    6A 00                     ; PUSH 0 (dwCreationFlags)
    68 50 10 40 00            ; PUSH 0x401050 (lpStartAddress - Thread A)
    6A 00                     ; PUSH 0 (lpParameter)
    6A 00                     ; PUSH 0 (dwStackSize)
    6A 00                     ; PUSH 0 (lpThreadAttributes)
    FF 15 20 20 40 00         ; CALL DWORD PTR [CreateThread]
    
    ; 0x40101A: Create Thread B (License Check 2)
    6A 00                     ; PUSH 0
    6A 00                     ; PUSH 0
    68 90 10 40 00            ; PUSH 0x401090 (Thread B)
    6A 00                     ; PUSH 0
    6A 00                     ; PUSH 0
    6A 00                     ; PUSH 0
    FF 15 20 20 40 00         ; CALL DWORD PTR [CreateThread]
    
    ; 0x401032: Wait for both threads
    68 E8 03 00 00            ; PUSH 1000 (1 second)
    FF 15 24 20 40 00         ; CALL DWORD PTR [Sleep]
    
    ; 0x40103C: Check if both validations passed
    A0 00 00 50 00            ; MOV AL, [0x500000] (Thread A flag)
    84 C0                     ; TEST AL, AL
    74 20                     ; JE SHORT 0x401063 (fail)
    
    A0 04 00 50 00            ; MOV AL, [0x500004] (Thread B flag)
    84 C0                     ; TEST AL, AL
    74 18                     ; JE SHORT 0x401063 (fail)
    
    ; 0x40104B: Both threads passed
    C6 05 00 14 90 00 01      ; MOV BYTE PTR [0x901400], 1 (raceConditionFixed)
    68 00 30 40 00            ; PUSH 0x403000 ("License Valid")
    EB 05                     ; JMP SHORT 0x40105D
    
    ; 0x401063: Validation failed
    68 20 30 40 00            ; PUSH 0x403020 ("License Invalid")
    
    ; 0x40105D: Show message
    6A 00                     ; PUSH 0
    FF 15 10 20 40 00         ; CALL DWORD PTR [MessageBoxA]
    
    6A 00                     ; PUSH 0
    FF 15 00 20 40 00         ; CALL DWORD PTR [ExitProcess]
    
    ; ===== THREAD A: License Check 1 =====
    ; 0x401050: Thread A Entry
    55                        ; PUSH EBP
    8B EC                     ; MOV EBP, ESP
    
    ; 0x401052: Check license key 1
    A1 40 30 40 00            ; MOV EAX, [0x403040] (key1 storage)
    3D 41 42 43 44            ; CMP EAX, 0x44434241 ("ABCD")
    75 07                     ; JNE SHORT 0x401062 (fail)
    
    ; 0x40105E: Thread A Success
    C6 05 00 00 50 00 01      ; MOV BYTE PTR [0x500000], 1
    
    ; 0x401062: Thread A Return
    C3                        ; RET
    
    ; ===== THREAD B: License Check 2 =====
    ; 0x401090: Thread B Entry
    55                        ; PUSH EBP
    8B EC                     ; MOV EBP, ESP
    
    ; 0x401092: Check license key 2
    A1 44 30 40 00            ; MOV EAX, [0x403044] (key2 storage)
    3D 31 32 33 34            ; CMP EAX, 0x34333231 ("1234")
    75 07                     ; JNE SHORT 0x4010A2 (fail)
    
    ; 0x40109E: Thread B Success
    C6 05 04 00 50 00 01      ; MOV BYTE PTR [0x500004], 1
    
    ; 0x4010A2: Thread B Return
    C3                        ; RET
  `);
  
  const dataSection = createDataSection(`
    4C 69 63 65 6E 73 65 20 56 61 6C 69 64 00           ; "License Valid"
    4C 69 63 65 6E 73 65 20 49 6E 76 61 6C 69 64 00     ; "License Invalid"
    00 00 00 00                                           ; key1 storage (empty)
    00 00 00 00                                           ; key2 storage (empty)
  `);
  
  const rsrcSection = createResourceSection();
  const imports = [
    ...createCommonImports(),
    {
      dll: 'KERNEL32.dll',
      functions: [
        { name: 'CreateThread', address: '0x00402020' },
        { name: 'Sleep', address: '0x00402024' }
      ]
    }
  ];
  
  const strings: PEString[] = [
    { offset: '0x00403000', value: 'License Valid', type: 'success_message' },
    { offset: '0x00403020', value: 'License Invalid', type: 'error_message' },
    { offset: '0x00403040', value: '[License Key 1 Storage]', type: 'data_storage' },
    { offset: '0x00403044', value: '[License Key 2 Storage]', type: 'data_storage' },
    { offset: '0x00500000', value: '[Thread A Validation Flag]', type: 'validation_flag' },
    { offset: '0x00500004', value: '[Thread B Validation Flag]', type: 'validation_flag' }
  ];
  
  const crackPoints: CrackPoint[] = [
    {
      type: 'data',
      address: '0x00500000',
      originalBytes: '00',
      patchBytes: '01',
      description: 'Thread A validation flag',
      hints: [
        'Thread A checks license at 0x500000.',
        'Set to 1 to bypass Thread A validation.',
        'Real challenge: Find all threads, patch all checks.',
        'Multi-threaded apps have multiple validation points.'
      ]
    },
    {
      type: 'data',
      address: '0x00500004',
      originalBytes: '00',
      patchBytes: '01',
      description: 'Thread B validation flag',
      hints: [
        'Thread B checks license at 0x500004.',
        'Must patch BOTH flags for complete bypass.',
        'Lena taught: View all threads in debugger, trace each.',
        'Or: Set both flags before threads spawn.'
      ]
    },
    {
      type: 'code',
      address: '0x00401056',
      originalBytes: '3D 41 42 43 44 75 07',
      patchBytes: '3D 41 42 43 44 EB 07',
      description: 'Thread A comparison (JNE → JMP)',
      hints: [
        'Thread A: Compares key1 with 0x44434241 ("ABCD").',
        'Patch JNE to JMP: Always succeed.',
        'Or: Set key1 storage (0x403040) to correct value.',
        'Understanding: Race conditions require patching all paths.'
      ]
    },
    {
      type: 'code',
      address: '0x00401096',
      originalBytes: '3D 31 32 33 34 75 07',
      patchBytes: '3D 31 32 33 34 EB 07',
      description: 'Thread B comparison (JNE → JMP)',
      hints: [
        'Thread B: Compares key2 with 0x34333231 ("1234").',
        'Patch JNE to JMP: Always succeed.',
        'Or: Set key2 storage (0x403044) to correct value.',
        'Both threads must pass for license validation.'
      ]
    },
    {
      type: 'data',
      address: '0x901400',
      originalBytes: '00',
      patchBytes: '01',
      description: 'Set raceConditionFixed flag',
      hints: [
        'raceConditionFixed at 0x901400.',
        'Set to 1 after fixing both thread validations.',
        'Tools: x64dbg/OllyDbg shows all threads.',
        'Lena: Multi-threaded protection requires comprehensive patching.'
      ]
    }
  ];
  
  return {
    pe: header,
    sections: [textSection, dataSection, rsrcSection],
    imports,
    strings,
    crackPoints,
    memory: new Map([
      [0x901400, 0x00], // raceConditionFixed flag
      [0x500000, 0x00], // Thread A validation flag
      [0x500004, 0x00], // Thread B validation flag
      [0x403040, 0x00000000], // key1 storage
      [0x403044, 0x00000000]  // key2 storage
    ]),
    lena: {
      tutorialNumber: 23,
      title: 'Stolen bytes',
      difficulty: 5,
      techniques: ['Multi-Threading', 'Race Conditions', 'Concurrent Validation', 'Thread Tracing', 'Simultaneous Patching'],
      solutionHints: [
        'Multi-threaded apps can check license in multiple threads simultaneously.',
        'Find all threads: Debugger shows thread list.',
        'Trace each thread separately to find validation logic.',
        'Patch all validation points, or set all flags before threads start.',
        'Lena: "Stolen bytes" refers to code moved to different threads/locations.'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 24: Runtime Patching Using Loaders
 * Technique: Creating a loader that patches target process in memory
 * Scenario: Build a loader that injects patches before target executes
 */
export function createTutorial24(): LenaExecutable {
  const header = createBasicPEHeader();
  
  // Code section simulating loader creation
  const textSection = createTextSection(`
    ; 0x401000: Loader Entry Point
    55                        ; PUSH EBP
    8B EC                     ; MOV EBP, ESP
    
    ; 0x401002: Create target process (suspended)
    6A 04                     ; PUSH 4 (CREATE_SUSPENDED)
    68 00 30 40 00            ; PUSH 0x403000 ("target.exe")
    FF 15 30 20 40 00         ; CALL DWORD PTR [CreateProcessA]
    89 45 FC                  ; MOV [EBP-4], EAX (hProcess)
    
    ; 0x401012: Read original bytes from target
    6A 05                     ; PUSH 5 (nSize - 5 bytes)
    68 50 30 40 00            ; PUSH 0x403050 (buffer)
    68 00 10 40 00            ; PUSH 0x401000 (lpBaseAddress in target)
    8B 45 FC                  ; MOV EAX, [EBP-4]
    50                        ; PUSH EAX (hProcess)
    FF 15 34 20 40 00         ; CALL DWORD PTR [ReadProcessMemory]
    
    ; 0x401029: Write patch to target memory
    6A 05                     ; PUSH 5 (nSize)
    68 60 30 40 00            ; PUSH 0x403060 (patch bytes: EB 05 90 90 90)
    68 00 10 40 00            ; PUSH 0x401000 (target address)
    8B 45 FC                  ; MOV EAX, [EBP-4]
    50                        ; PUSH EAX (hProcess)
    FF 15 38 20 40 00         ; CALL DWORD PTR [WriteProcessMemory]
    
    ; 0x401040: Mark loader active
    C6 05 00 15 90 00 01      ; MOV BYTE PTR [0x901500], 1 (loaderActive)
    
    ; 0x401047: Resume target thread
    8B 45 FC                  ; MOV EAX, [EBP-4]
    50                        ; PUSH EAX (hThread)
    FF 15 3C 20 40 00         ; CALL DWORD PTR [ResumeThread]
    
    ; 0x401050: Wait for target to finish
    6A FF                     ; PUSH -1 (INFINITE)
    8B 45 FC                  ; MOV EAX, [EBP-4]
    50                        ; PUSH EAX
    FF 15 40 20 40 00         ; CALL DWORD PTR [WaitForSingleObject]
    
    ; 0x40105C: Show loader result
    68 70 30 40 00            ; PUSH 0x403070 ("Loader Applied")
    6A 00                     ; PUSH 0
    FF 15 10 20 40 00         ; CALL DWORD PTR [MessageBoxA]
    
    6A 00                     ; PUSH 0
    FF 15 00 20 40 00         ; CALL DWORD PTR [ExitProcess]
  `);
  
  const dataSection = createDataSection(`
    74 61 72 67 65 74 2E 65 78 65 00                     ; "target.exe"
    00 00 00 00 00                                        ; Original bytes buffer
    EB 05 90 90 90                                        ; Patch bytes (JMP +5, NOPs)
    4C 6F 61 64 65 72 20 41 70 70 6C 69 65 64 00        ; "Loader Applied"
  `);
  
  const rsrcSection = createResourceSection();
  const imports = [
    ...createCommonImports(),
    {
      dll: 'KERNEL32.dll',
      functions: [
        { name: 'CreateProcessA', address: '0x00402030' },
        { name: 'ReadProcessMemory', address: '0x00402034' },
        { name: 'WriteProcessMemory', address: '0x00402038' },
        { name: 'ResumeThread', address: '0x0040203C' },
        { name: 'WaitForSingleObject', address: '0x00402040' }
      ]
    }
  ];
  
  const strings: PEString[] = [
    { offset: '0x00403000', value: 'target.exe', type: 'target_process' },
    { offset: '0x00403050', value: '[Original Bytes Buffer]', type: 'buffer' },
    { offset: '0x00403060', value: '[Patch Bytes: JMP +5]', type: 'patch_data' },
    { offset: '0x00403070', value: 'Loader Applied', type: 'success_message' }
  ];
  
  const crackPoints: CrackPoint[] = [
    {
      type: 'code',
      address: '0x00401002',
      originalBytes: '6A 04 68 00 30 40 00',
      patchBytes: '',
      description: 'CreateProcess with CREATE_SUSPENDED flag',
      hints: [
        'Loader creates target process in suspended state.',
        'CREATE_SUSPENDED (0x4): Process starts but doesn\'t execute.',
        'Allows patching before any code runs.',
        'Resume with ResumeThread after patching.'
      ]
    },
    {
      type: 'code',
      address: '0x00401012',
      originalBytes: '6A 05 68 50 30 40 00',
      patchBytes: '',
      description: 'ReadProcessMemory - backup original bytes',
      hints: [
        'Read original bytes before patching.',
        'Good practice: Save originals for restore/undo.',
        'ReadProcessMemory(hProcess, address, buffer, size, NULL).',
        'Lena: Always backup before modifying.'
      ]
    },
    {
      type: 'code',
      address: '0x00401029',
      originalBytes: '6A 05 68 60 30 40 00',
      patchBytes: '',
      description: 'WriteProcessMemory - apply patch',
      hints: [
        'Write patch bytes to target process memory.',
        'Example: Patch JNE (74 XX) to JMP (EB XX).',
        'WriteProcessMemory(hProcess, address, patch, size, NULL).',
        'Loader advantage: Original file unchanged.'
      ]
    },
    {
      type: 'data',
      address: '0x00403060',
      originalBytes: 'EB 05 90 90 90',
      patchBytes: '',
      description: 'Patch bytes: JMP +5, NOPs',
      hints: [
        'Patch data: EB 05 (JMP SHORT +5 bytes).',
        'Followed by NOPs (0x90) for alignment.',
        'Customize for specific target address.',
        'Can patch multiple addresses in loop.'
      ]
    },
    {
      type: 'data',
      address: '0x901500',
      originalBytes: '00',
      patchBytes: '01',
      description: 'Set loaderActive flag',
      hints: [
        'loaderActive at 0x901500.',
        'Set to 1 after successfully patching target.',
        'Lena\'s loader template: Universal for many targets.',
        'Understanding: Runtime patching doesn\'t modify disk file.'
      ]
    }
  ];
  
  return {
    pe: header,
    sections: [textSection, dataSection, rsrcSection],
    imports,
    strings,
    crackPoints,
    memory: new Map([
      [0x901500, 0x00], // loaderActive flag
      [0x403050, 0x0000000000], // Original bytes buffer
      [0x403060, 0xEB05909090]  // Patch bytes
    ]),
    lena: {
      tutorialNumber: 24,
      title: 'Patching at runtime using loaders',
      difficulty: 5,
      techniques: ['Process Creation', 'Memory Injection', 'Runtime Patching', 'Suspended Threads', 'Loader Development'],
      solutionHints: [
        'Loaders patch target in memory without modifying file on disk.',
        'Workflow: CreateProcess(SUSPENDED) → WriteProcessMemory → ResumeThread.',
        'Advantages: Reusable, original file clean, bypasses file integrity checks.',
        'Lena\'s template: Universal loader for many protection types.',
        'Tools: Custom loader, or use CheatEngine\'s "Attach to process" feature.'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 25: Armadillo Unpacking
 * Technique: Advanced unpacking - OEP finding, IAT rebuilding, stolen bytes restoration
 * Scenario: Armadillo Standard Protection - multi-stage decryption with IAT destruction
 */
export function createTutorial25(): LenaExecutable {
  const header = createBasicPEHeader();
  
  // Code section with Armadillo protection simulation
  const textSection = createTextSection(`
    ; 0x401000: Armadillo Protection Stub (Entry Point)
    60                        ; PUSHAD (save all registers)
    E8 00 00 00 00            ; CALL $+5 (get EIP)
    5D                        ; POP EBP (EBP = current address)
    
    ; 0x401006: Anti-debug check
    64 A1 30 00 00 00         ; MOV EAX, FS:[30] (PEB)
    8A 40 02                  ; MOV AL, [EAX+2] (BeingDebugged flag)
    84 C0                     ; TEST AL, AL
    75 50                     ; JNE 0x401062 (detected - fake OEP)
    
    ; 0x401012: Decrypt code sections (Stage 1: XOR)
    BE 00 30 40 00            ; MOV ESI, 0x403000 (encrypted data start)
    BF 00 20 40 00            ; MOV EDI, 0x402000 (decrypt destination)
    B9 00 10 00 00            ; MOV ECX, 0x1000 (size)
    
    ; 0x401021: XOR decryption loop
    AC                        ; LODSB
    34 AA                     ; XOR AL, 0xAA (Armadillo key 1)
    AA                        ; STOSB
    E2 FA                     ; LOOP 0x401021
    
    ; 0x401027: Rebuild IAT (simplified)
    68 70 30 40 00            ; PUSH 0x403070 ("KERNEL32.dll")
    FF 15 0C 20 40 00         ; CALL DWORD PTR [LoadLibraryA]
    89 45 FC                  ; MOV [EBP-4], EAX (hKernel32)
    
    ; 0x401034: Restore stolen bytes to OEP
    C7 05 00 20 40 00 55 8B EC 83  ; MOV DWORD PTR [0x402000], 0x83EC8B55
    C7 05 04 20 40 00 EC 20 C6 45  ; MOV DWORD PTR [0x402004], 0x45C620EC
    
    ; 0x401048: Set completion flag
    C6 05 00 16 90 00 01      ; MOV BYTE PTR [0x901600], 1 (armadilloUnpacked)
    
    ; 0x40104F: Restore registers and jump to OEP
    61                        ; POPAD
    E9 AC 0F 00 00            ; JMP 0x402000 (Original Entry Point)
    
    ; 0x401062: Fake OEP (anti-debug trap)
    68 00 00 00 00            ; PUSH 0
    FF 15 00 20 40 00         ; CALL DWORD PTR [ExitProcess]
    
    ; ===== ORIGINAL CODE (at OEP 0x402000) =====
    ; 0x402000: Real application entry (after unpacking)
    55                        ; PUSH EBP
    8B EC                     ; MOV EBP, ESP
    83 EC 20                  ; SUB ESP, 0x20
    
    ; 0x402006: Show success message
    C6 45 FC 01               ; MOV BYTE PTR [EBP-4], 1
    68 90 30 40 00            ; PUSH 0x403090 ("Unpacked Successfully")
    6A 00                     ; PUSH 0
    FF 15 10 20 40 00         ; CALL DWORD PTR [MessageBoxA]
    
    8B E5                     ; MOV ESP, EBP
    5D                        ; POP EBP
    C3                        ; RET
  `);
  
  const dataSection = createDataSection(`
    ; Encrypted section (will be decrypted at runtime)
    FF EE DD CC BB AA 99 88 77 66 55 44 33 22 11 00  ; Encrypted data
    4B 45 52 4E 45 4C 33 32 2E 64 6C 6C 00           ; "KERNEL32.dll"
    55 6E 70 61 63 6B 65 64 20 53 75 63 63 65 73 73 66 75 6C 6C 79 00  ; "Unpacked Successfully"
  `);
  
  const rsrcSection = createResourceSection();
  const imports = [
    {
      dll: 'KERNEL32.dll',
      functions: [
        { name: 'LoadLibraryA', address: '0x0040200C' },
        { name: 'GetProcAddress', address: '0x00402008' },
        { name: 'ExitProcess', address: '0x00402000' }
      ]
    },
    {
      dll: 'USER32.dll',
      functions: [
        { name: 'MessageBoxA', address: '0x00402010' }
      ]
    }
  ];
  
  const strings: PEString[] = [
    { offset: '0x00401000', value: '[Armadillo Protection Stub]', type: 'packer_stub' },
    { offset: '0x00403000', value: '[Encrypted Code Section]', type: 'encrypted_data' },
    { offset: '0x00403070', value: 'KERNEL32.dll', type: 'import_dll' },
    { offset: '0x00403090', value: 'Unpacked Successfully', type: 'success_message' },
    { offset: '0x00402000', value: '[OEP - Original Entry Point]', type: 'oep_marker' }
  ];
  
  const crackPoints: CrackPoint[] = [
    {
      type: 'code',
      address: '0x00401006',
      originalBytes: '64 A1 30 00 00 00 8A 40 02 84 C0 75 50',
      patchBytes: '64 A1 30 00 00 00 8A 40 02 84 C0 EB 50',
      description: 'Anti-debug check (patch JNE to JMP)',
      hints: [
        'Armadillo checks PEB.BeingDebugged.',
        'If debugger detected, jumps to fake OEP.',
        'Patch JNE (75) to JMP (EB): Always go to real unpacking.',
        'Or use anti-anti-debug plugins: HideOD, ScyllaHide.'
      ]
    },
    {
      type: 'code',
      address: '0x00401012',
      originalBytes: 'BE 00 30 40 00 BF 00 20 40 00',
      patchBytes: '',
      description: 'Code decryption loop setup',
      hints: [
        'Armadillo decrypts code sections at runtime.',
        'ESI = encrypted source, EDI = decrypt destination.',
        'Let decryption execute, then dump decrypted memory.',
        'Set breakpoint after decryption loop (0x401027).'
      ]
    },
    {
      type: 'code',
      address: '0x00401027',
      originalBytes: '68 70 30 40 00 FF 15 0C 20 40 00',
      patchBytes: '',
      description: 'IAT rebuilding (LoadLibraryA calls)',
      hints: [
        'Armadillo destroys IAT, rebuilds at runtime.',
        'Calls LoadLibrary/GetProcAddress to restore imports.',
        'Wait for IAT rebuild to complete before dumping.',
        'Use ImpREC/Scylla: Attach after IAT rebuilt.'
      ]
    },
    {
      type: 'code',
      address: '0x00401034',
      originalBytes: 'C7 05 00 20 40 00 55 8B EC 83',
      patchBytes: '',
      description: 'Stolen bytes restoration to OEP',
      hints: [
        'Armadillo moves original entry point instructions.',
        'Restores stolen bytes before jumping to OEP.',
        'OEP starts at 0x402000 after restoration.',
        'Lena: Track where stolen bytes are restored from.'
      ]
    },
    {
      type: 'code',
      address: '0x0040104F',
      originalBytes: '61 E9 AC 0F 00 00',
      patchBytes: '',
      description: 'POPAD + JMP to OEP',
      hints: [
        'After unpacking, POPAD restores registers.',
        'JMP to OEP (0x402000) starts real application.',
        'Set breakpoint here to catch OEP transition.',
        'Dump memory after this point for unpacked executable.'
      ]
    },
    {
      type: 'data',
      address: '0x901600',
      originalBytes: '00',
      patchBytes: '01',
      description: 'Set armadilloUnpacked flag',
      hints: [
        'armadilloUnpacked at 0x901600.',
        'Set to 1 after finding OEP and dumping.',
        'Full process: Anti-debug patch → Trace unpacking → Find OEP → Dump → Rebuild IAT.',
        'Lena: Armadillo requires advanced unpacking skills.'
      ]
    }
  ];
  
  return {
    pe: header,
    sections: [textSection, dataSection, rsrcSection],
    imports,
    strings,
    crackPoints,
    memory: new Map([
      [0x901600, 0x00], // armadilloUnpacked flag
      [0x402000, 0x00000000], // OEP (will be restored)
      [0x403000, 0xFFEEDDCC], // Encrypted data
      [0x7FFE0002, 0x00]  // PEB.BeingDebugged
    ]),
    lena: {
      tutorialNumber: 25,
      title: 'Continued patching at runtime & unpacking armadillo standard protection',
      difficulty: 6,
      techniques: ['Advanced Unpacking', 'Anti-Debug Bypass', 'OEP Finding', 'IAT Reconstruction', 'Stolen Bytes', 'Memory Dumping'],
      solutionHints: [
        'Armadillo: Advanced protector with anti-debug, code encryption, IAT destruction.',
        'Workflow: Bypass anti-debug → Let decryption run → Trace to OEP → Dump memory → Rebuild IAT.',
        'Tools: OllyDump + ImpREC/Scylla for dumping and import rebuilding.',
        'OEP detection: After final POPAD, follow JMP to real entry point.',
        'Lena: Armadillo combines packing, protection, and anti-reversing techniques.'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 26: Machine-Specific Loaders, Armadillo Debugging
 * 
 * Techniques: SEH (Structured Exception Handler) exploitation, Armadillo anti-debug
 * Protection: SEH-based protection with deliberate crashes
 * Solution: Patch SEH chain or redirect exception handler to custom code
 * 
 * This tutorial teaches how Armadillo uses SEH as an anti-debug mechanism by
 * deliberately crashing and relying on the exception handler to fix execution flow.
 */
export function createTutorial26(): LenaExecutable {
  const header = createBasicPEHeader();
  
  const textSection = createTextSection(`
    ; ===== ENTRY POINT (0x401000) =====
    ; Install custom SEH handler
    55                        ; PUSH EBP
    8B EC                     ; MOV EBP, ESP
    83 EC 10                  ; SUB ESP, 0x10 (local variables)
    
    ; 0x401006: Install SEH frame
    68 20 10 40 00            ; PUSH 0x401020 (SEH handler address)
    64 FF 35 00 00 00 00      ; PUSH DWORD PTR FS:[0] (prev SEH)
    64 89 25 00 00 00 00      ; MOV DWORD PTR FS:[0], ESP (install SEH)
    
    ; 0x401019: Deliberate crash (Access Violation)
    33 C0                     ; XOR EAX, EAX
    8B 00                     ; MOV EAX, [EAX] (crash - read from NULL)
    
    ; 0x40101D: Never reached (unless SEH fixes it)
    CC CC CC                  ; INT3 INT3 INT3 (debugger trap)
    
    ; ===== SEH HANDLER (0x401020) =====
    ; 0x401020: Exception handler entry
    55                        ; PUSH EBP
    8B EC                     ; MOV EBP, ESP
    8B 45 0C                  ; MOV EAX, [EBP+12] (CONTEXT record)
    
    ; 0x401026: Modify EIP to skip crash
    C7 80 B8 00 00 00 50 10 40 00  ; MOV DWORD PTR [EAX+0xB8], 0x401050 (set EIP to safe code)
    
    ; 0x401034: Set success flag
    C6 05 00 17 90 00 01      ; MOV BYTE PTR [0x901700], 1 (handlerPatched)
    
    ; 0x40103B: Return EXCEPTION_CONTINUE_EXECUTION
    33 C0                     ; XOR EAX, EAX (0 = continue execution)
    8B E5                     ; MOV ESP, EBP
    5D                        ; POP EBP
    C3                        ; RET
    
    ; ===== SAFE CODE (0x401050) =====
    ; 0x401050: Execution continues here after SEH redirect
    68 00 30 40 00            ; PUSH 0x403000 ("SEH Bypassed!")
    6A 00                     ; PUSH 0
    FF 15 10 20 40 00         ; CALL DWORD PTR [MessageBoxA]
    
    ; 0x40105E: Cleanup and exit
    64 8F 05 00 00 00 00      ; POP DWORD PTR FS:[0] (restore SEH chain)
    83 C4 04                  ; ADD ESP, 4
    
    8B E5                     ; MOV ESP, EBP
    5D                        ; POP EBP
    C3                        ; RET
  `);
  
  const dataSection = createDataSection(`
    53 45 48 20 42 79 70 61 73 73 65 64 21 00  ; "SEH Bypassed!"
  `);
  
  const rsrcSection = createResourceSection();
  const imports = createCommonImports();
  
  const strings: PEString[] = [
    { offset: '0x00401000', value: '[Entry Point - Install SEH]', type: 'entry_point' },
    { offset: '0x00401020', value: '[SEH Handler]', type: 'seh_handler' },
    { offset: '0x00401050', value: '[Safe Code - After SEH]', type: 'safe_code' },
    { offset: '0x00403000', value: 'SEH Bypassed!', type: 'success_message' }
  ];
  
  const crackPoints: CrackPoint[] = [
    {
      type: 'code',
      address: '0x00401006',
      originalBytes: '68 20 10 40 00',
      patchBytes: '68 50 10 40 00',
      description: 'Patch SEH handler address to skip crash (point to 0x401050)',
      hints: [
        'SEH (Structured Exception Handling) is Windows exception mechanism.',
        'FS:[0] points to SEH chain (linked list of exception handlers).',
        'Armadillo installs SEH, then deliberately crashes to trigger handler.',
        'Patch PUSH 0x401020 → PUSH 0x401050: Skip crash, go directly to safe code.',
        'Lena: SEH is both protection mechanism and anti-debug trick.'
      ]
    },
    {
      type: 'code',
      address: '0x00401019',
      originalBytes: '33 C0 8B 00',
      patchBytes: '90 90 90 90',
      description: 'NOP out the crash (XOR EAX, EAX / MOV EAX, [EAX])',
      hints: [
        'The crash: XOR EAX, EAX (EAX=0), then MOV EAX, [EAX] (read from NULL).',
        'Causes Access Violation exception.',
        'Alternative solution: NOP the crash instead of patching SEH.',
        'NOPing is simpler but misses the learning about SEH mechanics.'
      ]
    },
    {
      type: 'code',
      address: '0x00401026',
      originalBytes: 'C7 80 B8 00 00 00 50 10 40 00',
      patchBytes: '',
      description: 'SEH handler modifies CONTEXT.EIP to redirect execution',
      hints: [
        'Exception handler receives CONTEXT structure (register state).',
        'CONTEXT.EIP at offset 0xB8 (x86 32-bit).',
        'Handler sets EIP to 0x401050 (safe code).',
        'Returning 0 = EXCEPTION_CONTINUE_EXECUTION (retry instruction at new EIP).',
        'Lena: This is how Armadillo fixes deliberate crashes at runtime.'
      ]
    },
    {
      type: 'data',
      address: '0x901700',
      originalBytes: '00',
      patchBytes: '01',
      description: 'Set handlerPatched flag (objective)',
      hints: [
        'Set handlerPatched to 1 after successfully bypassing SEH protection.',
        'Three solutions: 1) Patch SEH address, 2) NOP crash, 3) Modify handler logic.',
        'Best solution: Understand SEH chain, trace handler, see how EIP is modified.',
        'Lena: SEH is critical for unpacking Armadillo/ASProtect/Themida.'
      ]
    }
  ];
  
  return {
    pe: header,
    sections: [textSection, dataSection, rsrcSection],
    imports,
    strings,
    crackPoints,
    memory: new Map([
      [0x901700, 0x00], // handlerPatched flag
      [0x401020, 0x00000000] // SEH handler pointer
    ]),
    lena: {
      tutorialNumber: 26,
      title: 'Machine-specific loaders, Armadillo debugging (SEH exploitation)',
      difficulty: 6,
      techniques: ['SEH Exploitation', 'Armadillo Anti-Debug', 'Exception Handling', 'CONTEXT Manipulation', 'FS Register'],
      solutionHints: [
        'SEH: Windows exception handling using FS:[0] as chain head.',
        'Armadillo uses SEH to hide code flow and detect debuggers.',
        'Handler receives EXCEPTION_RECORD and CONTEXT (all registers).',
        'Modify CONTEXT.EIP to redirect execution after exception.',
        'Lena: Master SEH to unpack advanced protectors (Armadillo, ASProtect, Themida).'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 27: tElock + Advanced Patching
 * 
 * Techniques: tElock unpacking, anti-dump, runtime memory encryption
 * Protection: tElock packer with memory encryption and anti-dump tricks
 * Solution: Let tElock unpack, dump at OEP, fix sections, rebuild imports
 * 
 * tElock encrypts memory sections at runtime and re-encrypts them when not in use,
 * making dumping difficult. Must time the dump correctly.
 */
export function createTutorial27(): LenaExecutable {
  const header = createBasicPEHeader();
  
  const textSection = createTextSection(`
    ; ===== tElock UNPACKING STUB (0x401000) =====
    60                        ; PUSHAD (save all registers)
    E8 00 00 00 00            ; CALL $+5 (get EIP trick)
    5D                        ; POP EBP (EBP = current address)
    
    ; 0x401006: Anti-dump check (VirtualProtect detection)
    B8 DB 00 00 00            ; MOV EAX, 0xDB (VirtualProtect syscall)
    8D 4D F8                  ; LEA ECX, [EBP-8]
    51                        ; PUSH ECX
    FF 15 08 20 40 00         ; CALL DWORD PTR [GetProcAddress]
    85 C0                     ; TEST EAX, EAX
    74 10                     ; JE 0x401020 (no anti-dump detected)
    
    ; 0x401018: Anti-dump detected - encrypt sections
    BE 00 30 40 00            ; MOV ESI, 0x403000 (data section)
    B9 00 10 00 00            ; MOV ECX, 0x1000 (size)
    
    ; 0x401021: Encryption loop (XOR with key)
    AC                        ; LODSB
    34 7E                     ; XOR AL, 0x7E (tElock key)
    88 06                     ; MOV [ESI-1], AL
    E2 F9                     ; LOOP 0x401021
    
    ; 0x401027: Decryption phase (reverse encryption)
    BE 00 20 40 00            ; MOV ESI, 0x402000 (encrypted code)
    BF 00 30 40 00            ; MOV EDI, 0x403000 (decrypt destination)
    B9 00 05 00 00            ; MOV ECX, 0x500 (size)
    
    ; 0x401036: Decrypt loop
    AC                        ; LODSB
    34 7E                     ; XOR AL, 0x7E (tElock key)
    AA                        ; STOSB
    E2 FA                     ; LOOP 0x401036
    
    ; 0x40103C: Set decryption flag
    C6 05 00 18 90 00 01      ; MOV BYTE PTR [0x901800], 1 (storedGold - using as decrypted flag)
    
    ; 0x401043: Restore registers and jump to OEP
    61                        ; POPAD
    E9 BC 0F 00 00            ; JMP 0x402005 (OEP)
    
    ; ===== ORIGINAL ENTRY POINT (0x402005) =====
    55                        ; PUSH EBP
    8B EC                     ; MOV EBP, ESP
    83 EC 10                  ; SUB ESP, 0x10
    
    ; 0x40200C: Show success message
    68 50 30 40 00            ; PUSH 0x403050 ("tElock Unpacked!")
    6A 00                     ; PUSH 0
    FF 15 10 20 40 00         ; CALL DWORD PTR [MessageBoxA]
    
    8B E5                     ; MOV ESP, EBP
    5D                        ; POP EBP
    C3                        ; RET
  `);
  
  const dataSection = createDataSection(`
    ; Encrypted section (will be decrypted at runtime)
    F1 E2 D3 C4 B5 A6 97 88 79 6A 5B 4C 3D 2E 1F 00  ; Encrypted data (XOR 0x7E)
    74 45 6C 6F 63 6B 20 55 6E 70 61 63 6B 65 64 21 00  ; "tElock Unpacked!"
  `);
  
  const rsrcSection = createResourceSection();
  const imports = [
    {
      dll: 'KERNEL32.dll',
      functions: [
        { name: 'GetProcAddress', address: '0x00402008' },
        { name: 'VirtualProtect', address: '0x0040200C' },
        { name: 'ExitProcess', address: '0x00402000' }
      ]
    },
    {
      dll: 'USER32.dll',
      functions: [
        { name: 'MessageBoxA', address: '0x00402010' }
      ]
    }
  ];
  
  const strings: PEString[] = [
    { offset: '0x00401000', value: '[tElock Unpacking Stub]', type: 'packer_stub' },
    { offset: '0x00402000', value: '[Encrypted Code Section]', type: 'encrypted_data' },
    { offset: '0x00402005', value: '[OEP - Original Entry Point]', type: 'oep_marker' },
    { offset: '0x00403050', value: 'tElock Unpacked!', type: 'success_message' }
  ];
  
  const crackPoints: CrackPoint[] = [
    {
      type: 'code',
      address: '0x00401006',
      originalBytes: 'B8 DB 00 00 00',
      patchBytes: 'B8 00 00 00 00',
      description: 'Bypass anti-dump check (zero out syscall number)',
      hints: [
        'tElock checks for memory dumping tools.',
        'If VirtualProtect is hooked, tElock re-encrypts sections.',
        'Patch syscall check to always fail (bypass anti-dump).',
        'Alternative: Use anti-anti-dump plugins (HideOD, ScyllaHide).',
        'Lena: tElock is harder than UPX - has active anti-dump protection.'
      ]
    },
    {
      type: 'code',
      address: '0x00401027',
      originalBytes: 'BE 00 20 40 00',
      patchBytes: '',
      description: 'Decryption loop - let it execute to decrypt code',
      hints: [
        'tElock XOR-encrypts code sections.',
        'Key: 0x7E (single-byte XOR).',
        'Let decryption loop run completely before dumping.',
        'Set breakpoint AFTER decryption (0x40103C).',
        'Lena: Timing is critical - dump too early = encrypted garbage.'
      ]
    },
    {
      type: 'code',
      address: '0x401043',
      originalBytes: '61 E9 BC 0F 00 00',
      patchBytes: '',
      description: 'POPAD + JMP to OEP - breakpoint here to catch OEP',
      hints: [
        'After unpacking, tElock jumps to Original Entry Point.',
        'Set breakpoint on POPAD to catch transition.',
        'OEP is at 0x402005 (after JMP).',
        'Dump memory at this point, then rebuild IAT.',
        'Lena: OllyDump plugin automates this process.'
      ]
    },
    {
      type: 'data',
      address: '0x901800',
      originalBytes: '00',
      patchBytes: '01',
      description: 'Set decrypted flag (storedGold reused as success flag)',
      hints: [
        'After tElock unpacks, set flag to pass objective.',
        'Full unpacking: Bypass anti-dump → Let decrypt → Find OEP → Dump → Fix IAT.',
        'tElock also checks for debugger plugins - use stealthy tools.',
        'Lena: tElock 0.98 has SDK for custom stub modifications.'
      ]
    }
  ];
  
  return {
    pe: header,
    sections: [textSection, dataSection, rsrcSection],
    imports,
    strings,
    crackPoints,
    memory: new Map([
      [0x901800, 0x00], // storedGold (reused as tElock decrypted flag)
      [0x402000, 0xF1E2D3C4], // Encrypted code section
      [0x403000, 0x00000000]  // Decryption destination
    ]),
    lena: {
      tutorialNumber: 27,
      title: 'tElock + advanced patching (anti-dump, runtime encryption)',
      difficulty: 6,
      techniques: ['tElock Unpacking', 'Anti-Dump Bypass', 'Runtime Decryption', 'OEP Finding', 'Memory Dumping'],
      solutionHints: [
        'tElock: Packer with anti-dump, anti-debug, and runtime memory encryption.',
        'Anti-dump: Detects memory dumping tools and re-encrypts sections if found.',
        'Bypass: Patch anti-dump checks or use stealth plugins.',
        'Decryption: Single-byte XOR (0x7E), must wait for full decryption.',
        'Lena: tElock is common in crackmes - practice makes perfect.'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 28: Bypassing Server Checks
 * 
 * Techniques: Network API hooking, server validation bypass
 * Protection: Online validation (connects to server to verify license)
 * Solution: Patch network calls or spoof successful response
 * 
 * The application sends license data to a server and expects a success response.
 * Must intercept the network call or fake the server response.
 */
export function createTutorial28(): LenaExecutable {
  const header = createBasicPEHeader();
  
  const textSection = createTextSection(`
    ; ===== ENTRY POINT (0x401000) =====
    55                        ; PUSH EBP
    8B EC                     ; MOV EBP, ESP
    83 EC 20                  ; SUB ESP, 0x20 (local variables)
    
    ; 0x401006: Initialize Winsock
    68 01 01 00 00            ; PUSH 0x0101 (version 1.1)
    8D 45 F8                  ; LEA EAX, [EBP-8] (WSADATA)
    50                        ; PUSH EAX
    FF 15 20 20 40 00         ; CALL DWORD PTR [WSAStartup]
    
    ; 0x401014: Create socket
    6A 00                     ; PUSH 0 (protocol)
    6A 01                     ; PUSH 1 (SOCK_STREAM)
    6A 02                     ; PUSH 2 (AF_INET)
    FF 15 24 20 40 00         ; CALL DWORD PTR [socket]
    89 45 F4                  ; MOV [EBP-12], EAX (save socket)
    
    ; 0x401024: Connect to server (192.168.1.100:8080)
    68 C0 A8 01 64            ; PUSH 0x6401A8C0 (IP: 192.168.1.100 in network byte order)
    68 1F 90 00 00            ; PUSH 0x901F (port 8080 in network byte order)
    8D 45 E8                  ; LEA EAX, [EBP-24] (sockaddr)
    50                        ; PUSH EAX
    FF 75 F4                  ; PUSH [EBP-12] (socket)
    FF 15 28 20 40 00         ; CALL DWORD PTR [connect]
    
    ; 0x40103C: Check connection result
    85 C0                     ; TEST EAX, EAX
    75 30                     ; JNE 0x40106E (connection failed)
    
    ; 0x401040: Send license key
    68 00 01 00 00            ; PUSH 0x100 (length)
    68 00 30 40 00            ; PUSH 0x403000 (license data)
    FF 75 F4                  ; PUSH [EBP-12] (socket)
    FF 15 2C 20 40 00         ; CALL DWORD PTR [send]
    
    ; 0x40104E: Receive server response
    68 00 01 00 00            ; PUSH 0x100 (buffer size)
    8D 45 D0                  ; LEA EAX, [EBP-48] (receive buffer)
    50                        ; PUSH EAX
    FF 75 F4                  ; PUSH [EBP-12] (socket)
    FF 15 30 20 40 00         ; CALL DWORD PTR [recv]
    
    ; 0x40105C: Check server response
    8B 45 D0                  ; MOV EAX, [EBP-48] (first DWORD of response)
    3D 4F 4B 00 00            ; CMP EAX, 0x4B4F ("OK" + nulls)
    75 10                     ; JNE 0x40106E (server rejected)
    
    ; 0x401066: Server accepted - set success flag
    C6 05 00 19 90 00 01      ; MOV BYTE PTR [0x901900], 1 (nanomitesResolved - reused)
    EB 08                     ; JMP 0x401077 (success path)
    
    ; 0x40106E: Connection/validation failed
    68 20 30 40 00            ; PUSH 0x403020 ("Server Unavailable")
    6A 00                     ; PUSH 0
    FF 15 10 20 40 00         ; CALL DWORD PTR [MessageBoxA]
    
    ; 0x401077: Cleanup
    FF 75 F4                  ; PUSH [EBP-12] (socket)
    FF 15 34 20 40 00         ; CALL DWORD PTR [closesocket]
    
    8B E5                     ; MOV ESP, EBP
    5D                        ; POP EBP
    C3                        ; RET
  `);
  
  const dataSection = createDataSection(`
    ; License key data (sent to server)
    4C 49 43 45 4E 53 45 2D 31 32 33 34 35 00  ; "LICENSE-12345"
    
    ; Error message
    53 65 72 76 65 72 20 55 6E 61 76 61 69 6C 61 62 6C 65 00  ; "Server Unavailable"
  `);
  
  const rsrcSection = createResourceSection();
  const imports = [
    {
      dll: 'WS2_32.dll',
      functions: [
        { name: 'WSAStartup', address: '0x00402020' },
        { name: 'socket', address: '0x00402024' },
        { name: 'connect', address: '0x00402028' },
        { name: 'send', address: '0x0040202C' },
        { name: 'recv', address: '0x00402030' },
        { name: 'closesocket', address: '0x00402034' }
      ]
    },
    {
      dll: 'USER32.dll',
      functions: [
        { name: 'MessageBoxA', address: '0x00402010' }
      ]
    }
  ];
  
  const strings: PEString[] = [
    { offset: '0x00401000', value: '[Entry Point - Network Check]', type: 'entry_point' },
    { offset: '0x00403000', value: 'LICENSE-12345', type: 'license_key' },
    { offset: '0x00403020', value: 'Server Unavailable', type: 'error_message' }
  ];
  
  const crackPoints: CrackPoint[] = [
    {
      type: 'code',
      address: '0x00401024',
      originalBytes: '68 C0 A8 01 64',
      patchBytes: '68 7F 00 00 01',
      description: 'Redirect server to localhost (127.0.0.1)',
      hints: [
        'Server check connects to 192.168.1.100:8080.',
        'Patch IP to 127.0.0.1 (localhost) if you have local server.',
        'Alternative: NOP the connect call to simulate connection failure.',
        'Best solution: Patch the response validation logic.',
        'Lena: Network reversing requires understanding Winsock API.'
      ]
    },
    {
      type: 'code',
      address: '0x40103C',
      originalBytes: '85 C0 75 30',
      patchBytes: '85 C0 EB 30',
      description: 'Bypass connection check (JNE → JMP - always assume connected)',
      hints: [
        'After connect(), TEST EAX checks if connection succeeded.',
        'JNE jumps to failure path if connect() failed.',
        'Patch JNE (75) to JMP (EB): Always assume connection succeeded.',
        'This skips the actual network call but still checks response.',
        'Lena: Most server checks can be bypassed without real server.'
      ]
    },
    {
      type: 'code',
      address: '0x40105C',
      originalBytes: '8B 45 D0 3D 4F 4B 00 00 75 10',
      patchBytes: '8B 45 D0 3D 4F 4B 00 00 EB 10',
      description: 'Patch response validation (JNE → JMP - always accept response)',
      hints: [
        'Server expected to return "OK" (0x4B4F).',
        'CMP EAX, 0x4B4F checks response.',
        'JNE jumps to failure if response != "OK".',
        'Patch JNE to JMP: Always assume server said "OK".',
        'This is the easiest bypass - skip response validation entirely.'
      ]
    },
    {
      type: 'data',
      address: '0x901900',
      originalBytes: '00',
      patchBytes: '01',
      description: 'Set nanomitesResolved flag (objective - reused for server bypass)',
      hints: [
        'Set flag to 1 after bypassing server check.',
        'Three bypass methods: 1) Redirect to localhost, 2) Skip connect, 3) Skip response check.',
        'Best method: Patch response validation (cleanest solution).',
        'Lena: Server checks are common in commercial software (online activation).'
      ]
    }
  ];
  
  return {
    pe: header,
    sections: [textSection, dataSection, rsrcSection],
    imports,
    strings,
    crackPoints,
    memory: new Map([
      [0x901900, 0x00], // nanomitesResolved (reused for server bypass flag)
      [0x403000, 0x4C494345] // License key data
    ]),
    lena: {
      tutorialNumber: 28,
      title: 'Bypassing server checks (network validation bypass)',
      difficulty: 6,
      techniques: ['Network API Hooking', 'Server Bypass', 'Winsock Reversing', 'Response Spoofing'],
      solutionHints: [
        'Server checks: Application validates license by connecting to remote server.',
        'Winsock API: WSAStartup → socket → connect → send → recv.',
        'Bypass methods: 1) Redirect to fake server, 2) NOP network calls, 3) Patch response validation.',
        'Easiest: Patch the response check (CMP/JNE) to always pass.',
        'Lena: Modern DRM uses HTTPS + certificate pinning - much harder to bypass.'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 29: Killing Difficult Server Check (TLS Callbacks)
 * 
 * Techniques: TLS (Thread Local Storage) callbacks, pre-main execution
 * Protection: TLS callback executes BEFORE main entry point to check license
 * Solution: Find and patch TLS callback or redirect TLS array
 * 
 * TLS callbacks are executed by Windows loader before main() is called.
 * Malware and protectors use this to hide initialization code from debuggers.
 */
export function createTutorial29(): LenaExecutable {
  const header = createBasicPEHeader();
  
  const textSection = createTextSection(`
    ; ===== TLS CALLBACK (0x401000) - Executes BEFORE main =====
    ; Called by Windows loader during process initialization
    55                        ; PUSH EBP
    8B EC                     ; MOV EBP, ESP
    83 EC 10                  ; SUB ESP, 0x10
    
    ; 0x401006: Check if this is process attach (DLL_PROCESS_ATTACH)
    83 7D 08 01               ; CMP DWORD PTR [EBP+8], 1 (dwReason)
    75 40                     ; JNE 0x401048 (not process attach, return)
    
    ; 0x40100C: Perform server check (same as Tutorial 28, simplified)
    68 C0 A8 01 64            ; PUSH 0x6401A8C0 (server IP)
    E8 50 00 00 00            ; CALL 0x401061 (CheckServerLicense)
    
    ; 0x401016: Check result
    85 C0                     ; TEST EAX, EAX
    75 10                     ; JNE 0x401028 (license OK)
    
    ; 0x40101A: License check failed - terminate process
    68 00 30 40 00            ; PUSH 0x403000 ("License Invalid")
    6A 00                     ; PUSH 0
    FF 15 10 20 40 00         ; CALL DWORD PTR [MessageBoxA]
    6A 00                     ; PUSH 0
    FF 15 00 20 40 00         ; CALL DWORD PTR [ExitProcess] (terminate before main)
    
    ; 0x401028: License OK - set flag
    C6 05 00 1A 90 00 01      ; MOV BYTE PTR [0x901A00], 1 (tlsCallbackPatched)
    
    ; 0x40102F: Allow main() to execute
    EB 17                     ; JMP 0x401048 (return)
    
    ; ... TLS callback helper code ...
    
    ; 0x401048: Return from TLS callback
    8B E5                     ; MOV ESP, EBP
    5D                        ; POP EBP
    C3                        ; RET
    
    ; ===== MAIN ENTRY POINT (0x401100) =====
    ; This only executes if TLS callback allows it
    55                        ; PUSH EBP
    8B EC                     ; MOV EBP, ESP
    
    ; 0x401103: Check if TLS callback passed
    80 3D 00 1A 90 00 01      ; CMP BYTE PTR [0x901A00], 1
    75 10                     ; JNE 0x401117 (TLS failed, shouldn't happen)
    
    ; 0x40110C: Show success message
    68 20 30 40 00            ; PUSH 0x403020 ("Application Started")
    6A 00                     ; PUSH 0
    FF 15 10 20 40 00         ; CALL DWORD PTR [MessageBoxA]
    
    ; 0x401117: Exit
    8B E5                     ; MOV ESP, EBP
    5D                        ; POP EBP
    C3                        ; RET
  `);
  
  const dataSection = createDataSection(`
    ; TLS Directory (at 0x403000)
    00 30 40 00               ; StartAddressOfRawData (0x403000)
    FF 3F 40 00               ; EndAddressOfRawData (0x403FFF)
    00 40 40 00               ; AddressOfIndex (0x404000)
    10 40 40 00               ; AddressOfCallbacks (0x404010) - ARRAY OF CALLBACKS
    00 00 00 00               ; SizeOfZeroFill
    00 00 00 00               ; Characteristics
    
    ; TLS Callback Array (at 0x404010)
    00 10 40 00               ; Callback 1: 0x401000 (TLS callback function)
    00 00 00 00               ; NULL terminator (end of callback array)
    
    ; Strings
    4C 69 63 65 6E 73 65 20 49 6E 76 61 6C 69 64 00  ; "License Invalid"
    41 70 70 6C 69 63 61 74 69 6F 6E 20 53 74 61 72 74 65 64 00  ; "Application Started"
  `);
  
  const rsrcSection = createResourceSection();
  const imports = createCommonImports();
  
  const strings: PEString[] = [
    { offset: '0x00401000', value: '[TLS Callback - Pre-Main]', type: 'tls_callback' },
    { offset: '0x00401100', value: '[Main Entry Point]', type: 'entry_point' },
    { offset: '0x00403000', value: 'License Invalid', type: 'error_message' },
    { offset: '0x00403020', value: 'Application Started', type: 'success_message' },
    { offset: '0x00404010', value: '[TLS Callback Array]', type: 'tls_array' }
  ];
  
  const crackPoints: CrackPoint[] = [
    {
      type: 'code',
      address: '0x00401016',
      originalBytes: '85 C0 75 10',
      patchBytes: '85 C0 EB 10',
      description: 'Patch TLS callback license check (JNE → JMP)',
      hints: [
        'TLS callback checks license BEFORE main() executes.',
        'If check fails, ExitProcess() terminates before you can debug.',
        'Patch JNE to JMP: Always assume license valid.',
        'Alternative: Redirect TLS callback array to point to empty function.',
        'Lena: TLS callbacks are invisible to entry point breakpoints.'
      ]
    },
    {
      type: 'data',
      address: '0x404010',
      originalBytes: '00 10 40 00',
      patchBytes: '00 00 00 00',
      description: 'Nullify TLS callback array (disable all TLS callbacks)',
      hints: [
        'TLS Directory contains AddressOfCallbacks pointer.',
        'Callback array is terminated by NULL (0x00000000).',
        'Patch first callback to NULL: Disables all TLS callbacks.',
        'Pro: Completely bypasses pre-main code.',
        'Con: May break legitimate initialization (use carefully).',
        'Lena: TLS is PE structure - visible in PE editors (CFF Explorer, PE-bear).'
      ]
    },
    {
      type: 'code',
      address: '0x40101A',
      originalBytes: '68 00 30 40 00 6A 00 FF 15 10 20 40 00 6A 00 FF 15 00 20 40 00',
      patchBytes: '90 90 90 90 90 90 90 90 90 90 90 90 90 90 90 90 90 90 90 90 90',
      description: 'NOP out ExitProcess call (prevent termination)',
      hints: [
        'If license fails, TLS callback calls ExitProcess().',
        'NOP the MessageBox + ExitProcess calls.',
        'Execution continues to main() even if check failed.',
        'This is brute-force approach - easier than finding TLS callback.',
        'Lena: OllyDbg has "TLS callback" option in debugging options.'
      ]
    },
    {
      type: 'data',
      address: '0x901A00',
      originalBytes: '00',
      patchBytes: '01',
      description: 'Set tlsCallbackPatched flag (objective)',
      hints: [
        'Set flag to 1 after bypassing TLS callback protection.',
        'TLS callbacks: Windows feature for DLL thread initialization.',
        'Abused by malware: Code executes before debugger attaches.',
        'Detection: PE editors show TLS directory, disassemblers highlight callbacks.',
        'Lena: Advanced protectors (Themida, VMProtect) heavily use TLS callbacks.'
      ]
    }
  ];
  
  return {
    pe: header,
    sections: [textSection, dataSection, rsrcSection],
    imports,
    strings,
    crackPoints,
    memory: new Map([
      [0x901A00, 0x00], // tlsCallbackPatched flag
      [0x404010, 0x00401000] // TLS callback array (pointer to callback function)
    ]),
    lena: {
      tutorialNumber: 29,
      title: 'Killing difficult server check (TLS callbacks)',
      difficulty: 7,
      techniques: ['TLS Callbacks', 'Pre-Main Execution', 'PE Structure Manipulation', 'Advanced Debugging'],
      solutionHints: [
        'TLS: Thread Local Storage - Windows mechanism for thread-specific data.',
        'TLS callbacks: Functions executed by loader before main entry point.',
        'Usage: DLL initialization, but also anti-debug and early protection checks.',
        'Bypass: 1) Patch callback code, 2) Nullify callback array, 3) NOP ExitProcess.',
        'Lena: Set breakpoint on TLS callback (not entry point) to debug pre-main code.'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 30: SFX, Run Trace, Advanced String Search
 * 
 * Techniques: Self-Extracting Archives (SFX), multi-stage analysis, execution tracing
 * Protection: SFX wrapper drops payload, payload has separate protection
 * Solution: Extract payload, analyze in two stages
 * 
 * SFX executables are self-extracting archives. The outer shell extracts an inner
 * executable and runs it. Must analyze both stages separately.
 */
export function createTutorial30(): LenaExecutable {
  const header = createBasicPEHeader();
  
  const textSection = createTextSection(`
    ; ===== SFX STAGE 1: EXTRACTION (0x401000) =====
    55                        ; PUSH EBP
    8B EC                     ; MOV EBP, ESP
    83 EC 40                  ; SUB ESP, 0x40 (local variables)
    
    ; 0x401006: Create temp directory
    68 00 30 40 00            ; PUSH 0x403000 ("C:\\Temp\\extracted\\")
    FF 15 08 20 40 00         ; CALL DWORD PTR [CreateDirectoryA]
    
    ; 0x401010: Extract embedded payload (simplified)
    68 00 50 40 00            ; PUSH 0x405000 (compressed payload data)
    68 00 10 00 00            ; PUSH 0x1000 (payload size)
    68 20 30 40 00            ; PUSH 0x403020 ("C:\\Temp\\extracted\\payload.exe")
    E8 80 00 00 00            ; CALL 0x401095 (ExtractPayload)
    
    ; 0x401020: Set extraction flag
    C6 05 00 1B 90 00 01      ; MOV BYTE PTR [0x901B00], 1 (sfxExtracted)
    
    ; 0x401027: Execute extracted payload
    68 20 30 40 00            ; PUSH 0x403020 ("C:\\Temp\\extracted\\payload.exe")
    68 00 00 00 00            ; PUSH 0 (SW_HIDE)
    FF 15 10 20 40 00         ; CALL DWORD PTR [WinExec]
    
    ; 0x401035: Wait for payload to complete
    B9 E8 03 00 00            ; MOV ECX, 1000 (1000ms = 1 second)
    E8 40 00 00 00            ; CALL 0x40107A (Sleep)
    
    ; 0x40103E: Cleanup - delete extracted file
    68 20 30 40 00            ; PUSH 0x403020 ("C:\\Temp\\extracted\\payload.exe")
    FF 15 14 20 40 00         ; CALL DWORD PTR [DeleteFileA]
    
    ; 0x401048: Exit
    8B E5                     ; MOV ESP, EBP
    5D                        ; POP EBP
    C3                        ; RET
    
    ; ===== EMBEDDED PAYLOAD (at 0x405000) =====
    ; This is a simple crackme that gets extracted
    ; Compressed/encrypted in real SFX, but simplified here
    ; Contains: Entry point, string check, success message
    
    ; Payload Entry Point (when extracted and run)
    55                        ; PUSH EBP
    8B EC                     ; MOV EBP, ESP
    
    ; String check (looking for "SECRET_KEY")
    68 00 60 40 00            ; PUSH 0x406000 ("SECRET_KEY")
    68 20 60 40 00            ; PUSH 0x406020 (user input buffer)
    FF 15 1C 20 40 00         ; CALL DWORD PTR [lstrcmpA]
    85 C0                     ; TEST EAX, EAX
    75 0C                     ; JNE 0x40501C (strings don't match)
    
    ; Success
    68 40 60 40 00            ; PUSH 0x406040 ("Payload Executed!")
    6A 00                     ; PUSH 0
    FF 15 10 20 40 00         ; CALL DWORD PTR [MessageBoxA]
    
    8B E5                     ; MOV ESP, EBP
    5D                        ; POP EBP
    C3                        ; RET
  `);
  
  const dataSection = createDataSection(`
    ; SFX extraction path
    43 3A 5C 54 65 6D 70 5C 65 78 74 72 61 63 74 65 64 5C 00  ; "C:\\Temp\\extracted\\"
    43 3A 5C 54 65 6D 70 5C 65 78 74 72 61 63 74 65 64 5C 70 61 79 6C 6F 61 64 2E 65 78 65 00  ; "C:\\Temp\\extracted\\payload.exe"
    
    ; Embedded payload strings (at 0x406000 when extracted)
    53 45 43 52 45 54 5F 4B 45 59 00  ; "SECRET_KEY"
    55 53 45 52 5F 49 4E 50 55 54 00  ; "USER_INPUT" (placeholder)
    50 61 79 6C 6F 61 64 20 45 78 65 63 75 74 65 64 21 00  ; "Payload Executed!"
  `);
  
  const rsrcSection = createResourceSection();
  const imports = [
    {
      dll: 'KERNEL32.dll',
      functions: [
        { name: 'CreateDirectoryA', address: '0x00402008' },
        { name: 'WinExec', address: '0x00402010' },
        { name: 'DeleteFileA', address: '0x00402014' },
        { name: 'Sleep', address: '0x00402018' },
        { name: 'ExitProcess', address: '0x00402000' }
      ]
    },
    {
      dll: 'USER32.dll',
      functions: [
        { name: 'MessageBoxA', address: '0x00402020' }
      ]
    },
    {
      dll: 'KERNEL32.dll',
      functions: [
        { name: 'lstrcmpA', address: '0x0040201C' }
      ]
    }
  ];
  
  const strings: PEString[] = [
    { offset: '0x00401000', value: '[SFX Stage 1 - Extractor]', type: 'sfx_stub' },
    { offset: '0x00405000', value: '[Embedded Payload]', type: 'payload_data' },
    { offset: '0x00403000', value: 'C:\\Temp\\extracted\\', type: 'temp_path' },
    { offset: '0x00403020', value: 'C:\\Temp\\extracted\\payload.exe', type: 'payload_path' },
    { offset: '0x00406000', value: 'SECRET_KEY', type: 'target_string' },
    { offset: '0x00406040', value: 'Payload Executed!', type: 'success_message' }
  ];
  
  const crackPoints: CrackPoint[] = [
    {
      type: 'code',
      address: '0x401010',
      originalBytes: '68 00 50 40 00',
      patchBytes: '',
      description: 'Extraction routine - trace to find payload location',
      hints: [
        'SFX stores payload as embedded resource or appended data.',
        'Extraction writes payload to disk (temp directory).',
        'Use Run Trace (OllyDbg plugin) to see extraction process.',
        'Dump payload from memory BEFORE it\'s written to disk.',
        'Lena: SFX is multi-stage - must analyze both wrapper and payload.'
      ]
    },
    {
      type: 'code',
      address: '0x401027',
      originalBytes: '68 20 30 40 00 68 00 00 00 00 FF 15 10 20 40 00',
      patchBytes: '',
      description: 'WinExec call - payload execution (set breakpoint here)',
      hints: [
        'After extraction, SFX calls WinExec or CreateProcess.',
        'Set breakpoint on WinExec to catch payload launch.',
        'Can intercept filename parameter to find extracted payload path.',
        'Alternative: Monitor temp directory for new .exe files.',
        'Lena: Some SFX delete payload after execution (anti-analysis).'
      ]
    },
    {
      type: 'code',
      address: '0x40103E',
      originalBytes: '68 20 30 40 00 FF 15 14 20 40 00',
      patchBytes: '90 90 90 90 90 90 90 90 90 90 90',
      description: 'NOP DeleteFile to preserve extracted payload',
      hints: [
        'SFX calls DeleteFile to remove payload after execution.',
        'NOP this call to keep payload for analysis.',
        'Now you can analyze payload.exe separately.',
        'Use string search to find "C:\\Temp" or similar paths.',
        'Lena: Some SFX use memory-only execution (no disk write).'
      ]
    },
    {
      type: 'data',
      address: '0x901B00',
      originalBytes: '00',
      patchBytes: '01',
      description: 'Set sfxExtracted flag (objective)',
      hints: [
        'Set flag to 1 after understanding SFX multi-stage analysis.',
        'SFX workflow: 1) Locate payload, 2) Extract, 3) Analyze payload separately.',
        'Tools: Resource Hacker (find embedded files), Process Monitor (file operations).',
        'Advanced: Memory dump during execution (before DeleteFile).',
        'Lena: SFX + packer combo is common (WinRAR SFX + UPX payload).'
      ]
    }
  ];
  
  return {
    pe: header,
    sections: [textSection, dataSection, rsrcSection],
    imports,
    strings,
    crackPoints,
    memory: new Map([
      [0x901B00, 0x00], // sfxExtracted flag
      [0x405000, 0x554D5A90], // Embedded payload (MZ header)
      [0x406000, 0x43455353] // "SECRET_KEY"
    ]),
    lena: {
      tutorialNumber: 30,
      title: 'SFX, Run Trace, advanced string search (multi-stage analysis)',
      difficulty: 7,
      techniques: ['SFX Analysis', 'Multi-Stage Reversing', 'Run Trace', 'String Search', 'Memory Dumping'],
      solutionHints: [
        'SFX: Self-Extracting Archive - executable that extracts and runs embedded file.',
        'Multi-stage: Outer shell (extractor) + inner payload (real target).',
        'Analysis: 1) Identify SFX (WinRAR, 7-Zip, NSIS), 2) Extract payload, 3) Analyze payload.',
        'Tools: Run Trace (execution log), String Search (find temp paths), Resource Hacker.',
        'Lena: Modern installers are SFX - understanding them is essential for software analysis.'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 31: Delphi Reversing with VCL Framework
 * Technique: Delphi/Pascal application analysis, VCL component identification
 * Scenario: Delphi registration form with VCL components
 */
export function createTutorial31(): LenaExecutable {
  const header = createBasicPEHeader();
  
  // Code section with Delphi VCL initialization and registration check
  const textSection = createTextSection(`
    ; 0x401000: Delphi Runtime Initialization (System.pas)
    55                        ; PUSH EBP
    8B EC                     ; MOV EBP, ESP
    6A 00                     ; PUSH 0
    
    ; 0x401004: VCL Form Creation (TForm1.Create)
    B8 00 50 40 00            ; MOV EAX, 0x405000 (TForm1 VMT)
    E8 10 00 00 00            ; CALL 0x40101A (Constructor)
    89 45 FC                  ; MOV [EBP-4], EAX (Self pointer)
    
    ; 0x401012: Registration Check Method
    8B 45 FC                  ; MOV EAX, [EBP-4] (Self)
    E8 20 00 00 00            ; CALL 0x401037 (CheckRegistration)
    
    ; 0x40101A: VCL Constructor
    55                        ; PUSH EBP
    8B EC                     ; MOV EBP, ESP
    B8 00 16 90 00            ; MOV EAX, 0x901600 (isRegistered)
    C6 00 00                  ; MOV BYTE PTR [EAX], 0 (false)
    5D                        ; POP EBP
    C3                        ; RET
    
    ; 0x401027: Show Nag Screen (VCL MessageDlg)
    68 20 30 40 00            ; PUSH 0x403020 ("Trial Version")
    6A 00                     ; PUSH 0
    FF 15 10 20 40 00         ; CALL DWORD PTR [MessageBoxA]
    
    ; 0x401033: Jump to Main Form
    EB 0C                     ; JMP 0x401041 (Continue)
    
    ; 0x401037: CheckRegistration Method (crack point)
    8A 05 00 16 90 00         ; MOV AL, [0x901600] (isRegistered)
    84 C0                     ; TEST AL, AL
    74 EE                     ; JE 0x401027 (ShowNag) <- CRACK HERE
    
    ; 0x401041: Main Form Execution
    68 40 30 40 00            ; PUSH 0x403040 ("Registered!")
    6A 00                     ; PUSH 0
    FF 15 10 20 40 00         ; CALL DWORD PTR [MessageBoxA]
    
    6A 00                     ; PUSH 0
    FF 15 00 20 40 00         ; CALL DWORD PTR [ExitProcess]
  `);
  
  const dataSection = createDataSection(`
    54 72 69 61 6C 20 56 65 72 73 69 6F 6E 00        ; "Trial Version"
    52 65 67 69 73 74 65 72 65 64 21 00              ; "Registered!"
    54 46 6F 72 6D 31 00                              ; "TForm1" (VCL class)
  `);
  
  const rsrcSection = createResourceSection();
  const imports = createCommonImports();
  
  const strings: PEString[] = [
    { offset: '0x00403020', value: 'Trial Version', type: 'nag_message' },
    { offset: '0x00403040', value: 'Registered!', type: 'success_message' },
    { offset: '0x00403050', value: 'TForm1', type: 'vcl_class' },
    { offset: '0x00405000', value: '[VMT - Virtual Method Table]', type: 'delphi_vmt' }
  ];
  
  const crackPoints: CrackPoint[] = [
    {
      type: 'code',
      address: '0x0040103D',
      originalBytes: '74 EE',
      patchBytes: 'EB EE',
      description: 'JE → JMP (always registered)',
      hints: [
        'Delphi registration check at 0x40103D.',
        'JE 0x401027 (jump to nag if not registered).',
        'Patch: 74 EE → EB EE (JE → JMP, always skip nag).',
        'Alternative: Set isRegistered flag at 0x901600 to 1.',
        'Delphi note: VCL uses VMT (Virtual Method Table) for object methods.'
      ]
    },
    {
      type: 'data',
      address: '0x901600',
      originalBytes: '00',
      patchBytes: '01',
      description: 'Set isRegistered flag',
      hints: [
        'isRegistered at 0x901600 (Delphi boolean).',
        'Set to 1 to bypass registration check.',
        'Delphi booleans: 0 = False, 1 = True.',
        'DeDe (Delphi Decompiler): Helps identify VCL structures.',
        'Lena: Delphi apps have unique string/class layout - use DeDe.'
      ]
    },
    {
      type: 'code',
      address: '0x00401004',
      originalBytes: 'B8 00 50 40 00',
      patchBytes: '',
      description: 'VCL Form Constructor (TForm1.Create)',
      hints: [
        'Delphi VMT (Virtual Method Table) at 0x405000.',
        'VCL classes use VMT for dynamic dispatch.',
        'Constructor call: MOV EAX, VMT; CALL Create.',
        'Reversing: Identify VMT to find all methods.',
        'Tools: DeDe, IDA with Delphi signatures.'
      ]
    }
  ];
  
  return {
    pe: header,
    sections: [textSection, dataSection, rsrcSection],
    imports,
    strings,
    crackPoints,
    memory: new Map([
      [0x901600, 0x00], // isRegistered flag
      [0x405000, 0x00401000] // VMT pointer
    ]),
    lena: {
      tutorialNumber: 31,
      title: 'Delphi reversing with DeDe and VCL framework',
      difficulty: 6,
      techniques: ['Delphi', 'VCL Framework', 'VMT Analysis', 'DeDe Decompiler', 'Pascal Reversing'],
      solutionHints: [
        'Delphi apps compiled from Object Pascal use VCL (Visual Component Library).',
        'VMT (Virtual Method Table): Points to all object methods.',
        'DeDe: Delphi Decompiler - extracts VCL structure, forms, components.',
        'Crack: Patch registration check (JE → JMP) or set isRegistered flag.',
        'Lena: Delphi is common for shareware - learn VCL patterns for faster reversing.'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 32: Author Tricks and Inline Patching
 * Technique: Advanced inline patching, HIEW hex editor techniques
 * Scenario: Multi-layered obfuscation with decoy checks
 */
export function createTutorial32(): LenaExecutable {
  const header = createBasicPEHeader();
  
  // Code section with multiple decoy checks and real check
  const textSection = createTextSection(`
    ; 0x401000: Entry Point
    55                        ; PUSH EBP
    8B EC                     ; MOV EBP, ESP
    
    ; 0x401002: Decoy Check #1 (fake - never executed)
    83 3D 00 17 90 00 01      ; CMP DWORD PTR [0x901700], 1
    75 0A                     ; JNE 0x401010 (skip)
    
    ; 0x40100C: Fake Success Message
    68 00 30 40 00            ; PUSH 0x403000 ("FAKE")
    EB 14                     ; JMP 0x401024 (skip real check)
    
    ; 0x401010: Decoy Check #2 (time bomb - disabled)
    8B 05 10 17 90 00         ; MOV EAX, [0x901710] (timestamp)
    3D 00 00 00 00            ; CMP EAX, 0 (disabled)
    0F 85 30 00 00 00         ; JNE 0x401050 (far jump - never taken)
    
    ; 0x40101E: REAL Check (hidden between decoys)
    80 3D 20 17 90 00 00      ; CMP BYTE PTR [0x901720], 0 (isValid) <- REAL
    75 05                     ; JNE 0x40102D (Success) <- CRACK HERE
    
    ; 0x401026: Fail Message
    68 20 30 40 00            ; PUSH 0x403020 ("Invalid")
    EB 05                     ; JMP 0x401034 (ShowMessage)
    
    ; 0x40102D: Success Message
    68 40 30 40 00            ; PUSH 0x403040 ("Valid!")
    
    ; 0x401034: ShowMessage
    6A 00                     ; PUSH 0
    FF 15 10 20 40 00         ; CALL DWORD PTR [MessageBoxA]
    
    ; 0x40103C: Inline Patch Area (original code replaced at runtime)
    90 90 90 90 90            ; 5 NOPs (reserved for inline patch)
    C6 05 20 17 90 00 01      ; MOV BYTE PTR [0x901720], 1 (activate)
    
    ; 0x401048: Exit
    6A 00                     ; PUSH 0
    FF 15 00 20 40 00         ; CALL DWORD PTR [ExitProcess]
    
    ; 0x401050: Decoy Failure (time bomb path)
    68 60 30 40 00            ; PUSH 0x403060 ("Expired")
    6A 00                     ; PUSH 0
    FF 15 10 20 40 00         ; CALL DWORD PTR [MessageBoxA]
    6A 00                     ; PUSH 0
    FF 15 00 20 40 00         ; CALL DWORD PTR [ExitProcess]
  `);
  
  const dataSection = createDataSection(`
    46 41 4B 45 00                        ; "FAKE"
    49 6E 76 61 6C 69 64 00               ; "Invalid"
    56 61 6C 69 64 21 00                  ; "Valid!"
    45 78 70 69 72 65 64 00               ; "Expired"
  `);
  
  const rsrcSection = createResourceSection();
  const imports = createCommonImports();
  
  const strings: PEString[] = [
    { offset: '0x00403000', value: 'FAKE', type: 'decoy_message' },
    { offset: '0x00403020', value: 'Invalid', type: 'fail_message' },
    { offset: '0x00403040', value: 'Valid!', type: 'success_message' },
    { offset: '0x00403060', value: 'Expired', type: 'timebomb_message' }
  ];
  
  const crackPoints: CrackPoint[] = [
    {
      type: 'code',
      address: '0x00401024',
      originalBytes: '75 05',
      patchBytes: 'EB 05',
      description: 'JNE → JMP (bypass real check)',
      hints: [
        'Real check at 0x40101E (CMP [0x901720], 0).',
        'JNE 0x40102D (jump if valid) at 0x401024.',
        'Patch: 75 05 → EB 05 (JNE → JMP, always jump to success).',
        'Author trick: Real check hidden between decoy checks.',
        'HIEW tip: Use F3 (Edit), navigate to offset, type new bytes.'
      ]
    },
    {
      type: 'data',
      address: '0x901720',
      originalBytes: '00',
      patchBytes: '01',
      description: 'Set isValid flag',
      hints: [
        'isValid at 0x901720.',
        'Set to 1 to pass real check.',
        'Decoys at 0x901700 and 0x901710 are red herrings.',
        'Analysis: Trace execution, ignore unreachable code.',
        'Lena: Authors hide real checks with fake/disabled checks.'
      ]
    },
    {
      type: 'code',
      address: '0x0040103C',
      originalBytes: '90 90 90 90 90',
      patchBytes: 'C6 05 20 17 90 00 01',
      description: 'Inline patch: Write activation code',
      hints: [
        'Inline patching: Replace NOPs with activation code.',
        'Patch: 5 NOPs → MOV BYTE PTR [0x901720], 1.',
        'Inline advantage: Fits in existing code space.',
        'HIEW: Assemble inline: F4 (Decode), Enter opcode.',
        'Lena: Inline patching avoids file size changes.'
      ]
    }
  ];
  
  return {
    pe: header,
    sections: [textSection, dataSection, rsrcSection],
    imports,
    strings,
    crackPoints,
    memory: new Map([
      [0x901700, 0x00], // Decoy flag 1
      [0x901710, 0x00], // Decoy flag 2 (timestamp)
      [0x901720, 0x00]  // Real isValid flag
    ]),
    lena: {
      tutorialNumber: 32,
      title: 'Author tricks, HIEW techniques, inline patching',
      difficulty: 6,
      techniques: ['Decoy Checks', 'Inline Patching', 'HIEW Hex Editor', 'Code Obfuscation', 'Dead Code Analysis'],
      solutionHints: [
        'Authors use decoy checks to confuse reversers.',
        'Analysis: Trace execution flow, identify unreachable code.',
        'HIEW: Powerful hex editor with assembly/disassembly (F4 mode).',
        'Inline patching: Replace NOPs/dead code with activation.',
        'Lena: Don\'t trust first check you find - verify execution path.'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 33: FPU (Floating Point Unit) and Integrity Checks
 * Technique: FPU register manipulation, CRC/checksum bypassing
 * Scenario: Scientific calculator with FPU-based licensing and integrity protection
 */
export function createTutorial33(): LenaExecutable {
  const header = createBasicPEHeader();
  
  // Code section with FPU operations and CRC check
  const textSection = createTextSection(`
    ; 0x401000: Entry Point
    55                        ; PUSH EBP
    8B EC                     ; MOV EBP, ESP
    
    ; 0x401002: FPU Licensing Check (compare serial to Pi)
    D9 05 00 30 40 00         ; FLD DWORD PTR [0x403000] (user serial as float)
    D9 05 10 30 40 00         ; FLD DWORD PTR [0x403010] (Pi constant)
    DE C9                     ; FMULP ST(1), ST(0) (multiply)
    D9 1D 00 18 90 00         ; FSTP DWORD PTR [0x901800] (result)
    
    ; 0x401012: Compare FPU result
    D9 05 00 18 90 00         ; FLD DWORD PTR [0x901800] (result)
    D9 05 20 30 40 00         ; FLD DWORD PTR [0x403020] (expected = 9.8696)
    DF E9                     ; FUCOMIP ST(0), ST(1)
    DD D8                     ; FSTP ST(0) (clean stack)
    75 05                     ; JNE 0x401024 (Fail) <- CRACK FPU CHECK
    
    ; 0x401020: FPU Check Passed
    EB 0A                     ; JMP 0x40102C (CRC Check)
    
    ; 0x401024: FPU Fail
    68 30 30 40 00            ; PUSH 0x403030 ("Invalid Serial")
    EB 3C                     ; JMP 0x401066 (Exit)
    
    ; 0x40102C: CRC Integrity Check (sum code section)
    33 C0                     ; XOR EAX, EAX (checksum = 0)
    B9 00 10 00 00            ; MOV ECX, 0x1000 (section size)
    BE 00 10 40 00            ; MOV ESI, 0x401000 (.text base)
    
    ; 0x40103A: CRC Loop
    0F B6 1E                  ; MOVZX EBX, BYTE PTR [ESI]
    03 C3                     ; ADD EAX, EBX
    46                        ; INC ESI
    E2 F8                     ; LOOP 0x40103A
    
    ; 0x401042: Compare CRC
    3D 34 12 00 00            ; CMP EAX, 0x1234 (expected CRC)
    74 05                     ; JE 0x40104D (Pass) <- CRACK CRC CHECK
    
    ; 0x401049: CRC Fail
    68 50 30 40 00            ; PUSH 0x403050 ("File Modified")
    EB 16                     ; JMP 0x401066 (Exit)
    
    ; 0x40104D: Both Checks Passed
    C6 05 10 18 90 00 01      ; MOV BYTE PTR [0x901810], 1 (checksPass)
    68 70 30 40 00            ; PUSH 0x403070 ("Activated!")
    EB 05                     ; JMP 0x401066 (Exit)
    
    ; 0x40105E: Loader vs Patcher Note
    90 90 90                  ; NOPs (loader can patch CRC, patcher changes file)
    
    ; 0x401066: Exit
    6A 00                     ; PUSH 0
    FF 15 10 20 40 00         ; CALL DWORD PTR [MessageBoxA]
    6A 00                     ; PUSH 0
    FF 15 00 20 40 00         ; CALL DWORD PTR [ExitProcess]
  `);
  
  const dataSection = createDataSection(`
    DB 0F 49 40                           ; Float: 3.14159 (user input)
    40 49 0F DB                           ; Float: Pi (3.14159)
    52 B8 1D 41                           ; Float: 9.8696 (expected result)
    49 6E 76 61 6C 69 64 20 53 65 72 69 61 6C 00   ; "Invalid Serial"
    46 69 6C 65 20 4D 6F 64 69 66 69 65 64 00      ; "File Modified"
    41 63 74 69 76 61 74 65 64 21 00               ; "Activated!"
  `);
  
  const rsrcSection = createResourceSection();
  const imports = createCommonImports();
  
  const strings: PEString[] = [
    { offset: '0x00403000', value: '3.14159 (float)', type: 'user_serial' },
    { offset: '0x00403010', value: 'Pi (float)', type: 'constant' },
    { offset: '0x00403020', value: '9.8696 (float)', type: 'expected_result' },
    { offset: '0x00403030', value: 'Invalid Serial', type: 'fail_message' },
    { offset: '0x00403050', value: 'File Modified', type: 'integrity_fail' },
    { offset: '0x00403070', value: 'Activated!', type: 'success_message' }
  ];
  
  const crackPoints: CrackPoint[] = [
    {
      type: 'code',
      address: '0x0040101E',
      originalBytes: '75 05',
      patchBytes: 'EB 05',
      description: 'JNE → JMP (bypass FPU check)',
      hints: [
        'FPU licensing: User serial (3.14159) * Pi = 9.8696.',
        'FUCOMIP: FPU compare and pop (sets flags like CMP).',
        'Patch: 75 05 → EB 05 (JNE → JMP, skip FPU fail).',
        'FPU stack: ST(0) to ST(7), operations push/pop.',
        'Lena: FPU used in scientific/CAD apps for licensing.'
      ]
    },
    {
      type: 'code',
      address: '0x00401046',
      originalBytes: '74 05',
      patchBytes: 'EB 05',
      description: 'JE → JMP (bypass CRC check)',
      hints: [
        'CRC check: Sum all bytes in .text section.',
        'Expected CRC: 0x1234 at 0x401044.',
        'Patch: 74 05 → EB 05 (JE → JMP, always pass).',
        'Integrity checks detect file modification.',
        'Loader vs Patcher: Loader patches in memory (CRC still valid).'
      ]
    },
    {
      type: 'data',
      address: '0x00403020',
      originalBytes: '52 B8 1D 41',
      patchBytes: '52 B8 1D 41',
      description: 'Expected FPU result (9.8696)',
      hints: [
        'FPU data: IEEE 754 floating point format.',
        '0x411DB852 = 9.8696 (little-endian).',
        'Change expected value if user serial different.',
        'FPU debugging: Monitor ST(0)-ST(7) in debugger.',
        'Lena: FPU reversing requires understanding float format.'
      ]
    },
    {
      type: 'data',
      address: '0x901810',
      originalBytes: '00',
      patchBytes: '01',
      description: 'Set checksPass flag',
      hints: [
        'checksPass at 0x901810.',
        'Set to 1 to bypass both FPU and CRC checks.',
        'Loader approach: Patch flag at runtime (file untouched).',
        'Patcher approach: Modify file (triggers CRC fail unless CRC also patched).',
        'Lena: Loaders better for integrity-protected apps.'
      ]
    }
  ];
  
  return {
    pe: header,
    sections: [textSection, dataSection, rsrcSection],
    imports,
    strings,
    crackPoints,
    memory: new Map([
      [0x901800, 0x00000000], // FPU result (float)
      [0x901810, 0x00]        // checksPass flag
    ]),
    lena: {
      tutorialNumber: 33,
      title: 'FPU operations, integrity checks, loader vs patcher',
      difficulty: 7,
      techniques: ['FPU', 'Floating Point', 'CRC', 'Integrity Checks', 'Loader vs Patcher'],
      solutionHints: [
        'FPU: Floating Point Unit - handles decimal/scientific calculations.',
        'FPU instructions: FLD (load), FADD/FMUL (math), FSTP (store), FUCOMIP (compare).',
        'Integrity checks: CRC/checksum detects file modification.',
        'Loader: Patches in memory at runtime (file unchanged, CRC valid).',
        'Lena: FPU + integrity combo common in scientific/engineering software.'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 34: ASProtect Packer Reversing
 * Technique: Advanced packer analysis, anti-debugging, virtualization
 * Scenario: Commercial software protected with ASProtect 2.x
 */
export function createTutorial34(): LenaExecutable {
  const header = createBasicPEHeader();
  
  // Code section with ASProtect-style obfuscation
  const textSection = createTextSection(`
    ; 0x401000: ASProtect Loader Entry (packed)
    60                        ; PUSHAD (save all registers)
    E8 00 00 00 00            ; CALL $+5 (get EIP)
    5D                        ; POP EBP (EBP = current EIP)
    81 ED 06 10 40 00         ; SUB EBP, 0x401006 (delta offset)
    
    ; 0x40100C: Anti-Debug Check #1 (IsDebuggerPresent)
    FF 15 50 20 40 00         ; CALL DWORD PTR [IsDebuggerPresent]
    85 C0                     ; TEST EAX, EAX
    75 3F                     ; JNE 0x401055 (DebugDetected) <- CRACK #1
    
    ; 0x401016: Anti-Debug Check #2 (PEB.BeingDebugged)
    64 A1 30 00 00 00         ; MOV EAX, FS:[0x30] (PEB)
    80 78 02 00               ; CMP BYTE PTR [EAX+2], 0 (BeingDebugged)
    75 30                     ; JNE 0x401055 (DebugDetected) <- CRACK #2
    
    ; 0x401020: Decryption Loop (unpack payload)
    B9 00 05 00 00            ; MOV ECX, 0x500 (encrypted size)
    8D B5 00 20 40 00         ; LEA ESI, [EBP+0x402000] (encrypted data)
    8D BD 00 30 40 00         ; LEA EDI, [EBP+0x403000] (decrypted dest)
    
    ; 0x401030: Decrypt Byte
    8A 06                     ; MOV AL, [ESI]
    34 5A                     ; XOR AL, 0x5A (decryption key)
    88 07                     ; MOV [EDI], AL
    46                        ; INC ESI
    47                        ; INC EDI
    E2 F7                     ; LOOP 0x401030
    
    ; 0x40103A: Calculate OEP (Original Entry Point)
    8D 85 00 30 40 00         ; LEA EAX, [EBP+0x403000] (decrypted code)
    89 85 00 19 90 00         ; MOV [0x901900], EAX (store OEP)
    
    ; 0x401046: Set unpacked flag
    C6 05 10 19 90 00 01      ; MOV BYTE PTR [0x901910], 1 (unpacked)
    
    ; 0x40104D: Jump to OEP
    61                        ; POPAD (restore registers)
    FF 25 00 19 90 00         ; JMP DWORD PTR [0x901900] (OEP)
    
    ; 0x401055: Debug Detected
    68 00 31 40 00            ; PUSH 0x403100 ("Debugger Detected")
    6A 00                     ; PUSH 0
    FF 15 10 20 40 00         ; CALL DWORD PTR [MessageBoxA]
    6A 00                     ; PUSH 0
    FF 15 00 20 40 00         ; CALL DWORD PTR [ExitProcess]
    
    ; 0x402000: Encrypted Payload (500 bytes XORed with 0x5A)
    ; [Encrypted data would be here]
    
    ; 0x403000: Decrypted Payload (OEP after unpacking)
    55                        ; PUSH EBP
    8B EC                     ; MOV EBP, ESP
    68 20 31 40 00            ; PUSH 0x403120 ("Unpacked!")
    6A 00                     ; PUSH 0
    FF 15 10 20 40 00         ; CALL DWORD PTR [MessageBoxA]
    6A 00                     ; PUSH 0
    FF 15 00 20 40 00         ; CALL DWORD PTR [ExitProcess]
  `);
  
  const dataSection = createDataSection(`
    44 65 62 75 67 67 65 72 20 44 65 74 65 63 74 65 64 00   ; "Debugger Detected"
    55 6E 70 61 63 6B 65 64 21 00                           ; "Unpacked!"
  `);
  
  const rsrcSection = createResourceSection();
  const imports = [
    ...createCommonImports(),
    {
      dll: 'KERNEL32.dll',
      functions: [
        { name: 'IsDebuggerPresent', address: '0x00402050' }
      ]
    }
  ];
  
  const strings: PEString[] = [
    { offset: '0x00403100', value: 'Debugger Detected', type: 'anti_debug_message' },
    { offset: '0x00403120', value: 'Unpacked!', type: 'success_message' }
  ];
  
  const crackPoints: CrackPoint[] = [
    {
      type: 'code',
      address: '0x00401014',
      originalBytes: '75 3F',
      patchBytes: 'EB 00',
      description: 'JNE → JMP (bypass IsDebuggerPresent)',
      hints: [
        'Anti-debug: IsDebuggerPresent() API.',
        'Returns 1 if debugger attached.',
        'Patch: 75 3F → EB 00 (JNE → JMP, skip detection).',
        'Alternative: Hook IsDebuggerPresent to return 0.',
        'ASProtect: Multiple anti-debug layers.'
      ]
    },
    {
      type: 'code',
      address: '0x0040101E',
      originalBytes: '75 30',
      patchBytes: 'EB 00',
      description: 'JNE → JMP (bypass PEB.BeingDebugged)',
      hints: [
        'Anti-debug: Check PEB (Process Environment Block).',
        'FS:[0x30] = PEB, offset +2 = BeingDebugged.',
        'Patch: 75 30 → EB 00 (skip PEB check).',
        'Advanced: Zero PEB.BeingDebugged before check.',
        'ASProtect: Checks PEB, heap flags, timing.'
      ]
    },
    {
      type: 'data',
      address: '0x901910',
      originalBytes: '00',
      patchBytes: '01',
      description: 'Set unpacked flag',
      hints: [
        'unpacked at 0x901910.',
        'Set to 1 after understanding unpacking process.',
        'ASProtect: Multi-stage decryption, anti-dump.',
        'OEP (Original Entry Point): 0x403000 after decryption.',
        'Lena: ASProtect is commercial packer - complex but learnable.'
      ]
    },
    {
      type: 'code',
      address: '0x00401030',
      originalBytes: '8A 06 34 5A 88 07',
      patchBytes: '',
      description: 'Decryption loop (XOR 0x5A)',
      hints: [
        'Decryption: XOR each byte with 0x5A.',
        'Loop: 0x500 bytes from 0x402000 to 0x403000.',
        'Find OEP: Set breakpoint after loop, trace to decrypted code.',
        'Dump: Save decrypted region, rebuild PE.',
        'Tools: OllyDumpEx, ImpREC (IAT rebuilding).'
      ]
    }
  ];
  
  return {
    pe: header,
    sections: [textSection, dataSection, rsrcSection],
    imports,
    strings,
    crackPoints,
    memory: new Map([
      [0x901900, 0x00403000], // OEP address
      [0x901910, 0x00]        // unpacked flag
    ]),
    lena: {
      tutorialNumber: 34,
      title: 'ASProtect packer analysis and anti-debugging',
      difficulty: 8,
      techniques: ['ASProtect', 'Packer Analysis', 'Anti-Debugging', 'OEP Finding', 'Runtime Decryption'],
      solutionHints: [
        'ASProtect: Commercial packer with anti-debug, anti-dump, virtualization.',
        'Anti-debug methods: IsDebuggerPresent, PEB checks, timing, exceptions.',
        'Unpacking: Find OEP, dump decrypted code, rebuild IAT.',
        'Tools: OllyDbg plugins (OllyDumpEx, ImpREC), anti-anti-debug plugins.',
        'Lena: ASProtect is tough but systematic - patience and tools win.'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 35: Inlining Inside Polymorphic Code
 * Technique: Polymorphic code analysis, garbage instruction removal, inline patching
 * Scenario: Malware-style polymorphic obfuscation with inline activation
 */
export function createTutorial35(): LenaExecutable {
  const header = createBasicPEHeader();
  
  // Code section with polymorphic obfuscation
  const textSection = createTextSection(`
    ; 0x401000: Polymorphic Entry Point
    55                        ; PUSH EBP
    8B EC                     ; MOV EBP, ESP
    
    ; 0x401002: Garbage Instruction #1 (does nothing)
    8B C0                     ; MOV EAX, EAX (useless)
    90                        ; NOP
    33 C9                     ; XOR ECX, ECX
    09 C9                     ; OR ECX, ECX (useless)
    
    ; 0x40100A: Garbage Instruction #2 (stack manipulation)
    50                        ; PUSH EAX
    58                        ; POP EAX (useless)
    51                        ; PUSH ECX
    59                        ; POP ECX (useless)
    
    ; 0x401010: Real Code (hidden in garbage)
    8A 05 00 1A 90 00         ; MOV AL, [0x901A00] (isActivated)
    84 C0                     ; TEST AL, AL
    
    ; 0x401018: Garbage Instruction #3 (conditional jump to next instruction)
    74 00                     ; JE $+0 (useless - always continues)
    
    ; 0x40101A: Real Check
    75 05                     ; JNE 0x401021 (Success) <- CRACK HERE
    
    ; 0x40101C: Garbage #4 before fail
    90 90                     ; 2 NOPs
    
    ; 0x40101E: Fail
    EB 14                     ; JMP 0x401034 (Fail Message)
    
    ; 0x401021: Garbage #5 before success
    8B DB                     ; MOV EBX, EBX (useless)
    90                        ; NOP
    
    ; 0x401024: Success
    68 00 30 40 00            ; PUSH 0x403000 ("Activated!")
    EB 05                     ; JMP 0x40102F (ShowMessage)
    
    ; 0x40102C: More Garbage
    90 90 90                  ; 3 NOPs
    
    ; 0x40102F: ShowMessage
    6A 00                     ; PUSH 0
    FF 15 10 20 40 00         ; CALL DWORD PTR [MessageBoxA]
    EB 0A                     ; JMP 0x401042 (Exit)
    
    ; 0x401034: Fail Message
    68 20 30 40 00            ; PUSH 0x403020 ("Not Activated")
    6A 00                     ; PUSH 0
    FF 15 10 20 40 00         ; CALL DWORD PTR [MessageBoxA]
    
    ; 0x401042: Inline Patch Zone (for activation)
    90 90 90 90 90 90 90 90   ; 8 NOPs <- Replace with activation
    ; Inline: C6 05 00 1A 90 00 01 90 (MOV BYTE PTR [0x901A00], 1 + NOP)
    
    ; 0x40104C: Exit
    6A 00                     ; PUSH 0
    FF 15 00 20 40 00         ; CALL DWORD PTR [ExitProcess]
    
    ; 0x401054: Polymorphic Decoy Code (never executed)
    8B FF                     ; MOV EDI, EDI
    55                        ; PUSH EBP
    8B EC                     ; MOV EBP, ESP
    EB FE                     ; JMP $ (infinite loop)
  `);
  
  const dataSection = createDataSection(`
    41 63 74 69 76 61 74 65 64 21 00                  ; "Activated!"
    4E 6F 74 20 41 63 74 69 76 61 74 65 64 00        ; "Not Activated"
  `);
  
  const rsrcSection = createResourceSection();
  const imports = createCommonImports();
  
  const strings: PEString[] = [
    { offset: '0x00403000', value: 'Activated!', type: 'success_message' },
    { offset: '0x00403020', value: 'Not Activated', type: 'fail_message' }
  ];
  
  const crackPoints: CrackPoint[] = [
    {
      type: 'code',
      address: '0x0040101A',
      originalBytes: '75 05',
      patchBytes: 'EB 05',
      description: 'JNE → JMP (bypass check, hidden in garbage)',
      hints: [
        'Polymorphic: Real code hidden in garbage instructions.',
        'Garbage: MOV EAX,EAX, PUSH/POP, useless jumps.',
        'Real check at 0x40101A (JNE 0x401021).',
        'Patch: 75 05 → EB 05 (JNE → JMP).',
        'Analysis: Trace execution, ignore useless opcodes.'
      ]
    },
    {
      type: 'code',
      address: '0x00401042',
      originalBytes: '90 90 90 90 90 90 90 90',
      patchBytes: 'C6 05 00 1A 90 00 01 90',
      description: 'Inline patch: Activate within garbage',
      hints: [
        'Inline zone: 8 NOPs at 0x401042.',
        'Patch: MOV BYTE PTR [0x901A00], 1 (7 bytes + 1 NOP).',
        'Polymorphic inlining: Patch blends with garbage code.',
        'Advantage: No file size change, hard to detect.',
        'Lena: Polymorphic code common in malware/protectors.'
      ]
    },
    {
      type: 'data',
      address: '0x901A00',
      originalBytes: '00',
      patchBytes: '01',
      description: 'Set isActivated flag',
      hints: [
        'isActivated at 0x901A00.',
        'Set to 1 to pass check.',
        'Polymorphic analysis: Focus on data flow, not instruction soup.',
        'Tools: IDA (flow graph), OllyDbg (trace).',
        'Lena: Polymorphism obfuscates, but logic remains.'
      ]
    },
    {
      type: 'code',
      address: '0x00401002',
      originalBytes: '8B C0 90 33 C9 09 C9',
      patchBytes: '',
      description: 'Garbage instructions (MOV EAX,EAX; NOP; XOR/OR)',
      hints: [
        'Garbage: Instructions that don\'t affect program state.',
        'MOV EAX, EAX: Copies register to itself (useless).',
        'XOR ECX, ECX; OR ECX, ECX: Sets ECX=0, then checks if 0 (useless).',
        'Polymorphism: Code mutates each generation, garbage changes.',
        'Lena: Strip garbage mentally, find real logic.'
      ]
    }
  ];
  
  return {
    pe: header,
    sections: [textSection, dataSection, rsrcSection],
    imports,
    strings,
    crackPoints,
    memory: new Map([
      [0x901A00, 0x00] // isActivated flag
    ]),
    lena: {
      tutorialNumber: 35,
      title: 'Inlining inside polymorphic code (garbage instruction removal)',
      difficulty: 8,
      techniques: ['Polymorphic Code', 'Garbage Instructions', 'Inline Patching', 'Code Obfuscation', 'Data Flow Analysis'],
      solutionHints: [
        'Polymorphic code: Mutates instruction sequence while keeping same functionality.',
        'Garbage: MOV REG,REG; PUSH/POP; useless jumps; NOP sleds.',
        'Analysis: Trace execution, focus on data flow (not opcode soup).',
        'Inline patching: Insert activation code in NOP zones/garbage areas.',
        'Lena: Polymorphism scary but beatable - logic always reveals itself.'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 36: Keygenning - Serial Algorithm Reversal
 * Technique: Keygen creation through serial validation algorithm reverse engineering
 * Scenario: Serial validation with mathematical algorithm (Name + Serial validation)
 */
export function createTutorial36(): LenaExecutable {
  const header = createBasicPEHeader();
  
  const textSection = createTextSection(`
    ; 0x401000: Entry Point
    55                        ; PUSH EBP
    8B EC                     ; MOV EBP, ESP
    
    ; 0x401002: Get username (hardcoded for simulation)
    68 00 30 40 00            ; PUSH 0x403000 ("User123")
    E8 60 00 00 00            ; CALL 0x401067 (ValidateSerial)
    
    ; 0x40100B: Check result
    85 C0                     ; TEST EAX, EAX
    75 0A                     ; JNE 0x401019 (Success) <- CRACK HERE
    
    ; 0x40100F: Fail
    68 20 30 40 00            ; PUSH 0x403020 ("Invalid Serial")
    EB 05                     ; JMP 0x40101C (ShowMessage)
    
    ; 0x401019: Success
    68 40 30 40 00            ; PUSH 0x403040 ("Valid Serial!")
    
    ; 0x40101C: ShowMessage
    6A 00                     ; PUSH 0
    FF 15 10 20 40 00         ; CALL DWORD PTR [MessageBoxA]
    6A 00                     ; PUSH 0
    FF 15 00 20 40 00         ; CALL DWORD PTR [ExitProcess]
    
    ; 0x401028: Serial Calculation Algorithm (keygen target)
    ; Algorithm: Sum of ASCII values * 0x1337, then XOR with 0xDEADBEEF
    33 C0                     ; XOR EAX, EAX (sum = 0)
    8B 4D 08                  ; MOV ECX, [EBP+8] (username ptr)
    
    ; 0x401030: Calculate sum loop
    8A 11                     ; MOV DL, [ECX] (char)
    84 D2                     ; TEST DL, DL (null terminator?)
    74 08                     ; JE 0x40103E (done)
    0F B6 D2                  ; MOVZX EDX, DL
    03 C2                     ; ADD EAX, EDX (sum += char)
    41                        ; INC ECX
    EB F2                     ; JMP 0x401030 (loop)
    
    ; 0x40103E: Apply keygen algorithm
    69 C0 37 13 00 00         ; IMUL EAX, EAX, 0x1337
    35 EF BE AD DE            ; XOR EAX, 0xDEADBEEF
    89 45 FC                  ; MOV [EBP-4], EAX (calculated serial)
    
    ; 0x40104B: Get entered serial from memory
    A1 00 1B 90 00            ; MOV EAX, [0x901B00] (enteredSerial)
    
    ; 0x401050: Compare
    3B 45 FC                  ; CMP EAX, [EBP-4] (calculated)
    75 09                     ; JNE 0x40105E (invalid) <- CRACK ALT
    
    ; 0x401055: Valid
    B8 01 00 00 00            ; MOV EAX, 1 (true)
    EB 02                     ; JMP 0x40105D (return)
    
    ; 0x40105E: Invalid
    33 C0                     ; XOR EAX, EAX (false)
    
    ; 0x40105D: Return
    5D                        ; POP EBP
    C3                        ; RET
    
    ; 0x401067: ValidateSerial function
    55                        ; PUSH EBP
    8B EC                     ; MOV EBP, ESP
    E8 B9 FF FF FF            ; CALL 0x401028 (serial calc)
    5D                        ; POP EBP
    C3                        ; RET
  `);
  
  const dataSection = createDataSection(`
    55 73 65 72 31 32 33 00                           ; "User123" (username)
    49 6E 76 61 6C 69 64 20 53 65 72 69 61 6C 00     ; "Invalid Serial"
    56 61 6C 69 64 20 53 65 72 69 61 6C 21 00        ; "Valid Serial!"
    4B 65 79 67 65 6E 20 41 6C 67 6F 72 69 74 68 6D 3A 00  ; "Keygen Algorithm:"
    73 75 6D 28 6E 61 6D 65 29 20 2A 20 30 78 31 33 33 37 20 5E 20 30 78 44 45 41 44 42 45 45 46 00  ; "sum(name) * 0x1337 ^ 0xDEADBEEF"
  `);
  
  const rsrcSection = createResourceSection();
  const imports = createCommonImports();
  
  const strings: PEString[] = [
    { offset: '0x00403000', value: 'User123', type: 'username' },
    { offset: '0x00403020', value: 'Invalid Serial', type: 'fail_message' },
    { offset: '0x00403040', value: 'Valid Serial!', type: 'success_message' },
    { offset: '0x00403060', value: 'Keygen Algorithm:', type: 'hint' },
    { offset: '0x00403080', value: 'sum(name) * 0x1337 ^ 0xDEADBEEF', type: 'algorithm' }
  ];
  
  const crackPoints: CrackPoint[] = [
    {
      type: 'code',
      address: '0x0040100D',
      originalBytes: '75 0A',
      patchBytes: 'EB 0A',
      description: 'JNE → JMP (always accept serial)',
      hints: [
        'Serial validation at 0x40100D: JNE 0x401019 (jump if valid).',
        'Patch: 75 0A → EB 0A (JNE → JMP, always valid).',
        'Alternative: Create keygen by reversing algorithm.',
        'Keygen approach more elegant - generates valid serials.',
        'Lena: Understanding algorithm > blind patching.'
      ]
    },
    {
      type: 'code',
      address: '0x00401052',
      originalBytes: '75 09',
      patchBytes: 'EB 09',
      description: 'JNE → JMP (bypass comparison)',
      hints: [
        'Serial comparison at 0x401052: CMP calculated vs entered.',
        'Patch: 75 09 → EB 09 (skip comparison).',
        'Crack works but doesn\'t reveal algorithm.',
        'Better: Reverse engineer calculation at 0x40103E.',
        'Algorithm: Sum ASCII * 0x1337 XOR 0xDEADBEEF.'
      ]
    },
    {
      type: 'code',
      address: '0x0040103E',
      originalBytes: '69 C0 37 13 00 00 35 EF BE AD DE',
      patchBytes: '',
      description: 'Keygen algorithm: IMUL + XOR',
      hints: [
        'Algorithm core at 0x40103E: IMUL EAX, 0x1337; XOR EAX, 0xDEADBEEF.',
        'Keygen: For username "User123" → ASCII sum = 629 (0x275).',
        'Calculate: 629 * 0x1337 = 0xB91B3; XOR 0xDEADBEEF = valid serial.',
        'Keygen advantage: Works for any username, not just crack.',
        'Lena: Keygens demonstrate understanding, cracks show brute force.'
      ]
    },
    {
      type: 'data',
      address: '0x901B00',
      originalBytes: '00 00 00 00',
      patchBytes: '',
      description: 'Entered serial storage',
      hints: [
        'User serial entered at 0x901B00 (DWORD).',
        'For "User123": Valid serial = 0x35B2545C.',
        'Set via MemoryScanner or enter correct value.',
        'Creating keygen: Implement algorithm in external tool.',
        'Tools: Python, C++, or inline ASM keygen stub.'
      ]
    },
    {
      type: 'code',
      address: '0x00401030',
      originalBytes: '8A 11 84 D2 74 08',
      patchBytes: '',
      description: 'ASCII sum loop (keygen target)',
      hints: [
        'Sum calculation loop at 0x401030.',
        'MOV DL, [ECX] → TEST DL, DL → JE (exit) → ADD EAX, EDX.',
        'Simple loop: Iterate string, sum ASCII values.',
        'Understanding loops crucial for keygen creation.',
        'Lena: Serial algorithms often use name-based calculations.'
      ]
    }
  ];
  
  return {
    pe: header,
    sections: [textSection, dataSection, rsrcSection],
    imports,
    strings,
    crackPoints,
    memory: new Map([
      [0x901B00, 0x00000000] // Entered serial (DWORD)
    ]),
    lena: {
      tutorialNumber: 36,
      title: 'Keygenning - serial number algorithm reverse engineering',
      difficulty: 7,
      techniques: ['Keygen Creation', 'Serial Algorithm Reversal', 'IMUL/XOR Operations', 'ASCII Calculations', 'Mathematical Reversing'],
      solutionHints: [
        'Keygenning: Reverse engineer serial validation algorithm to create serial generator.',
        'Algorithm at 0x40103E: Sum ASCII values * 0x1337, then XOR with 0xDEADBEEF.',
        'For "User123": ASCII sum = 629 → 629 * 0x1337 = 0xB91B3 → XOR 0xDEADBEEF = 0x35B2545C.',
        'Crack vs Keygen: Patch bypasses check; keygen generates valid serials for any name.',
        'Lena: Understanding algorithm demonstrates mastery. Keygens are elegant reversing.'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 37: Deep Unpacking - Multi-Stage Loader
 * Technique: Multi-layer unpacking with staged decryption
 * Scenario: Three-stage unpacker with different encryption per layer
 */
export function createTutorial37(): LenaExecutable {
  const header = createBasicPEHeader();
  
  const textSection = createTextSection(`
    ; 0x401000: Stage 1 Entry (Loader Stub)
    60                        ; PUSHAD (save all registers)
    E8 00 00 00 00            ; CALL $+5 (get EIP)
    5D                        ; POP EBP (EBP = current EIP)
    
    ; 0x401006: Delta offset calculation
    81 ED 06 10 40 00         ; SUB EBP, 0x401006 (delta = EBP - expected)
    
    ; 0x40100C: Stage 1 Decryption (XOR 0xAA)
    8D 85 00 20 40 00         ; LEA EAX, [EBP+0x402000] (stage 2 encrypted)
    B9 00 02 00 00            ; MOV ECX, 0x200 (512 bytes)
    
    ; 0x40101A: XOR Loop Stage 1
    80 30 AA                  ; XOR BYTE PTR [EAX], 0xAA
    40                        ; INC EAX
    E2 FA                     ; LOOP 0x40101A
    
    ; 0x401020: Jump to Stage 2
    61                        ; POPAD (restore)
    E9 DB 0F 00 00            ; JMP 0x402000 (stage 2)
    
    ; 0x402000: Stage 2 (decrypted at runtime from 0x402000)
    ; Stage 2 decrypts Stage 3 using ADD 0x33
    60                        ; PUSHAD
    E8 00 00 00 00            ; CALL $+5
    5D                        ; POP EBP
    81 ED 05 20 40 00         ; SUB EBP, 0x402005
    
    ; 0x40200D: Stage 2 Decryption (ADD 0x33)
    8D 85 00 30 40 00         ; LEA EAX, [EBP+0x403000] (stage 3)
    B9 00 01 00 00            ; MOV ECX, 0x100 (256 bytes)
    
    ; 0x40201B: ADD Loop Stage 2
    80 00 33                  ; ADD BYTE PTR [EAX], 0x33
    40                        ; INC EAX
    E2 FA                     ; LOOP 0x40201B
    
    ; 0x402021: Jump to Stage 3
    61                        ; POPAD
    E9 DA 0F 00 00            ; JMP 0x403000 (OEP - stage 3)
    
    ; 0x403000: Stage 3 (OEP - Original Entry Point)
    ; Final decryption using ROL 3
    60                        ; PUSHAD
    8D 35 50 30 40 00         ; LEA ESI, [0x403050] (final payload)
    B9 50 00 00 00            ; MOV ECX, 0x50 (80 bytes)
    
    ; 0x40300D: ROL Loop Stage 3
    8A 06                     ; MOV AL, [ESI]
    C0 C0 03                  ; ROL AL, 3
    88 06                     ; MOV [ESI], AL
    46                        ; INC ESI
    E2 F6                     ; LOOP 0x40300D
    
    ; 0x403017: Execute real code
    61                        ; POPAD
    
    ; 0x403018: Real Application Code
    A0 00 1C 90 00            ; MOV AL, [0x901C00] (isUnpacked flag)
    84 C0                     ; TEST AL, AL
    75 05                     ; JNE 0x403025 (Success)
    
    ; 0x403021: Still Packed
    EB 0A                     ; JMP 0x40302D (Fail)
    
    ; 0x403025: Unpacked Success
    68 50 30 40 00            ; PUSH 0x403050 ("Unpacked!")
    EB 05                     ; JMP 0x403032 (Show)
    
    ; 0x40302D: Fail
    68 70 30 40 00            ; PUSH 0x403070 ("Still Packed")
    
    ; 0x403032: Show Message
    6A 00                     ; PUSH 0
    FF 15 10 20 40 00         ; CALL DWORD PTR [MessageBoxA]
    6A 00                     ; PUSH 0
    FF 15 00 20 40 00         ; CALL DWORD PTR [ExitProcess]
  `);
  
  const dataSection = createDataSection(`
    55 6E 70 61 63 6B 65 64 21 00                     ; "Unpacked!"
    53 74 69 6C 6C 20 50 61 63 6B 65 64 00            ; "Still Packed"
    53 74 61 67 65 20 31 3A 20 58 4F 52 20 30 78 41 41 00  ; "Stage 1: XOR 0xAA"
    53 74 61 67 65 20 32 3A 20 41 44 44 20 30 78 33 33 00  ; "Stage 2: ADD 0x33"
    53 74 61 67 65 20 33 3A 20 52 4F 4C 20 33 00      ; "Stage 3: ROL 3"
  `);
  
  const rsrcSection = createResourceSection();
  const imports = createCommonImports();
  
  const strings: PEString[] = [
    { offset: '0x00403050', value: 'Unpacked!', type: 'success_message' },
    { offset: '0x00403070', value: 'Still Packed', type: 'fail_message' },
    { offset: '0x00403080', value: 'Stage 1: XOR 0xAA', type: 'hint' },
    { offset: '0x004030A0', value: 'Stage 2: ADD 0x33', type: 'hint' },
    { offset: '0x004030C0', value: 'Stage 3: ROL 3', type: 'hint' }
  ];
  
  const crackPoints: CrackPoint[] = [
    {
      type: 'code',
      address: '0x0040101A',
      originalBytes: '80 30 AA 40 E2 FA',
      patchBytes: '',
      description: 'Stage 1 decryption: XOR 0xAA loop',
      hints: [
        'Stage 1 at 0x40101A: XOR BYTE PTR [EAX], 0xAA; INC EAX; LOOP.',
        'Decrypts 512 bytes from 0x402000 (Stage 2 loader).',
        'XOR encryption: Reversible (XOR twice = original).',
        'Trace: Set breakpoint after loop to see decrypted Stage 2.',
        'Lena: Multi-stage packers decrypt layers sequentially.'
      ]
    },
    {
      type: 'code',
      address: '0x0040201B',
      originalBytes: '80 00 33 40 E2 FA',
      patchBytes: '',
      description: 'Stage 2 decryption: ADD 0x33 loop',
      hints: [
        'Stage 2 at 0x40201B: ADD BYTE PTR [EAX], 0x33.',
        'Decrypts 256 bytes at 0x403000 (Stage 3 - OEP).',
        'ADD encryption: Decrypt with SUB 0x33.',
        'OEP discovery: Stage 3 contains original entry point.',
        'Hardware BP on execution: Trace when decryption completes.'
      ]
    },
    {
      type: 'code',
      address: '0x0040300D',
      originalBytes: '8A 06 C0 C0 03 88 06 46 E2 F6',
      patchBytes: '',
      description: 'Stage 3 decryption: ROL 3 loop',
      hints: [
        'Stage 3 at 0x40300D: ROL AL, 3 (rotate left 3 bits).',
        'Decrypts final 80 bytes at 0x403050 (real payload).',
        'ROL: Bitwise rotation (circular shift). Decrypt: ROR 3.',
        'After this: Real application code executes.',
        'Dump point: After 0x403017 (all layers decrypted).'
      ]
    },
    {
      type: 'data',
      address: '0x901C00',
      originalBytes: '00',
      patchBytes: '01',
      description: 'Set isUnpacked flag',
      hints: [
        'isUnpacked flag at 0x901C00.',
        'Set to 1 after manual unpacking to pass check.',
        'Manual unpack: Run all 3 stages, dump memory at OEP.',
        'Tools: OllyDumpEx (dump), Scylla (rebuild IAT).',
        'Lena: Deep unpacking requires patience and layer tracing.'
      ]
    },
    {
      type: 'code',
      address: '0x0040101F',
      originalBytes: 'E2 FA',
      patchBytes: '',
      description: 'LOOP instruction (ECX-based iteration)',
      hints: [
        'LOOP: Decrements ECX, jumps if ECX != 0.',
        'Common in unpacking loops (compact, hard to analyze).',
        'Breakpoint after LOOP: See fully decrypted data.',
        'ECX register: Loop counter (set before loop starts).',
        'Lena: LOOP instruction marks encryption/packing loops.'
      ]
    }
  ];
  
  return {
    pe: header,
    sections: [textSection, dataSection, rsrcSection],
    imports,
    strings,
    crackPoints,
    memory: new Map([
      [0x901C00, 0x00] // isUnpacked flag
    ]),
    lena: {
      tutorialNumber: 37,
      title: 'Deep unpacking - multi-stage loaders and OEP finding',
      difficulty: 8,
      techniques: ['Multi-Stage Unpacking', 'XOR/ADD/ROL Encryption', 'OEP Discovery', 'Memory Dumping', 'LOOP Instruction', 'Delta Offset'],
      solutionHints: [
        'Multi-stage packer: 3 layers with different encryption (XOR 0xAA, ADD 0x33, ROL 3).',
        'Stage 1 (0x401000): Decrypts Stage 2 at 0x402000.',
        'Stage 2 (0x402000): Decrypts Stage 3/OEP at 0x403000.',
        'Stage 3 (0x403000): Final decryption, then real code at 0x403018.',
        'Unpacking workflow: Trace each stage → Find OEP → Dump → Rebuild IAT. Tools: OllyDumpEx, Scylla.'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 38: DLL/TLS Anti-Debug Detection
 * Technique: Advanced debugger detection via TLS callbacks and DLL techniques
 * Scenario: TLS callback anti-debug + thread timing checks
 */
export function createTutorial38(): LenaExecutable {
  const header = createBasicPEHeader();
  
  const textSection = createTextSection(`
    ; 0x401000: Main Entry Point (executed AFTER TLS callback)
    55                        ; PUSH EBP
    8B EC                     ; MOV EBP, ESP
    
    ; 0x401002: Check if TLS callback detected debugger
    A0 00 1D 90 00            ; MOV AL, [0x901D00] (debuggerDetected)
    84 C0                     ; TEST AL, AL
    75 3C                     ; JNE 0x401045 (Debugger Found) <- CRACK #1
    
    ; 0x40100A: NtQueryInformationProcess Check
    6A 00                     ; PUSH 0 (ReturnLength)
    6A 07                     ; PUSH 7 (ProcessDebugPort)
    6A FF                     ; PUSH -1 (GetCurrentProcess)
    FF 15 20 20 40 00         ; CALL DWORD PTR [NtQueryInformationProcess]
    85 C0                     ; TEST EAX, EAX
    75 2E                     ; JNE 0x401045 (Fail) <- CRACK #2
    
    ; 0x40101C: RDTSC Timing Check (hardware instruction timing)
    0F 31                     ; RDTSC (read timestamp counter → EDX:EAX)
    89 C6                     ; MOV ESI, EAX (save start time)
    
    ; 0x401020: Small delay loop
    B9 10 00 00 00            ; MOV ECX, 0x10
    E2 FE                     ; LOOP $ (tiny delay)
    
    ; 0x401026: Second RDTSC
    0F 31                     ; RDTSC
    29 F0                     ; SUB EAX, ESI (elapsed ticks)
    3D 00 10 00 00            ; CMP EAX, 0x1000 (threshold)
    77 18                     ; JA 0x401045 (too slow = debugger) <- CRACK #3
    
    ; 0x401031: CloseHandle Anti-Debug
    6A 00                     ; PUSH 0 (invalid handle)
    FF 15 30 20 40 00         ; CALL DWORD PTR [CloseHandle]
    85 C0                     ; TEST EAX, EAX
    75 0C                     ; JNE 0x401045 (exception not caught = debugger)
    
    ; 0x40103D: All Checks Passed
    68 00 30 40 00            ; PUSH 0x403000 ("No Debugger")
    EB 05                     ; JMP 0x40104A (Show)
    
    ; 0x401045: Debugger Detected
    68 20 30 40 00            ; PUSH 0x403020 ("Debugger Found!")
    
    ; 0x40104A: Show Message
    6A 00                     ; PUSH 0
    FF 15 10 20 40 00         ; CALL DWORD PTR [MessageBoxA]
    6A 00                     ; PUSH 0
    FF 15 00 20 40 00         ; CALL DWORD PTR [ExitProcess]
    
    ; 0x401058: TLS Callback (executed BEFORE main entry)
    55                        ; PUSH EBP
    8B EC                     ; MOV EBP, ESP
    
    ; 0x40105A: PEB.BeingDebugged check
    64 A1 30 00 00 00         ; MOV EAX, FS:[0x30] (PEB)
    0F B6 40 02               ; MOVZX EAX, BYTE PTR [EAX+2] (BeingDebugged)
    85 C0                     ; TEST EAX, EAX
    75 19                     ; JNE 0x401080 (Set flag)
    
    ; 0x401068: PEB.NtGlobalFlag check (heap flags)
    64 A1 30 00 00 00         ; MOV EAX, FS:[0x30] (PEB)
    8B 40 68                  ; MOV EAX, [EAX+0x68] (NtGlobalFlag)
    25 70 00 00 00            ; AND EAX, 0x70 (debug heap flags)
    85 C0                     ; TEST EAX, EAX
    75 07                     ; JNE 0x401080 (Set flag)
    
    ; 0x40107B: No Debugger (TLS)
    5D                        ; POP EBP
    C2 0C 00                  ; RET 0x0C (stdcall with 3 params)
    
    ; 0x401080: Debugger Found (TLS)
    C6 05 00 1D 90 00 01      ; MOV BYTE PTR [0x901D00], 1
    5D                        ; POP EBP
    C2 0C 00                  ; RET 0x0C
  `);
  
  const dataSection = createDataSection(`
    4E 6F 20 44 65 62 75 67 67 65 72 00                       ; "No Debugger"
    44 65 62 75 67 67 65 72 20 46 6F 75 6E 64 21 00          ; "Debugger Found!"
    54 4C 53 20 43 61 6C 6C 62 61 63 6B 20 44 65 74 65 63 74 69 6F 6E 00  ; "TLS Callback Detection"
  `);
  
  const rsrcSection = createResourceSection();
  const imports = createCommonImports();
  imports.push({ dll: 'ntdll.dll', functions: [{ name: 'NtQueryInformationProcess', address: '0x00402018' }] });
  
  const strings: PEString[] = [
    { offset: '0x00403000', value: 'No Debugger', type: 'success_message' },
    { offset: '0x00403020', value: 'Debugger Found!', type: 'fail_message' },
    { offset: '0x00403040', value: 'TLS Callback Detection', type: 'technique' }
  ];
  
  const crackPoints: CrackPoint[] = [
    {
      type: 'code',
      address: '0x00401008',
      originalBytes: '75 3C',
      patchBytes: 'EB 00',
      description: 'JNE → NOP (bypass TLS detection)',
      hints: [
        'TLS callback check at 0x401008: Tests debuggerDetected flag.',
        'TLS callbacks execute BEFORE main entry point.',
        'Patch: 75 3C → EB 00 (JNE → JMP short, always continue).',
        'TLS callback location: 0x401058 (check PEB.BeingDebugged).',
        'Bypass: Patch main check OR patch TLS callback itself.'
      ]
    },
    {
      type: 'code',
      address: '0x00401018',
      originalBytes: '75 2E',
      patchBytes: 'EB 00',
      description: 'JNE → NOP (bypass NtQueryInformationProcess)',
      hints: [
        'NtQueryInformationProcess at 0x40100A: Checks ProcessDebugPort.',
        'Returns -1 if debugger attached (debug port exists).',
        'Patch: 75 2E → EB 00 (skip fail branch).',
        'Alternative: Hook NtQueryInformationProcess to return 0.',
        'ScyllaHide: Automatically hooks this API.'
      ]
    },
    {
      type: 'code',
      address: '0x0040102E',
      originalBytes: '77 18',
      patchBytes: 'EB 00',
      description: 'JA → NOP (bypass RDTSC timing)',
      hints: [
        'RDTSC timing at 0x40101C: Measures CPU ticks between instructions.',
        'Debugger slows execution → more ticks → detection.',
        'Patch: 77 18 → EB 00 (JA → NOP, ignore timing).',
        'RDTSC: Hardware instruction, hard to spoof.',
        'Lena: Timing checks detect single-stepping.'
      ]
    },
    {
      type: 'code',
      address: '0x0040103B',
      originalBytes: '75 0C',
      patchBytes: 'EB 00',
      description: 'JNE → NOP (bypass CloseHandle exception)',
      hints: [
        'CloseHandle(0) at 0x401031: Invalid handle triggers exception.',
        'Debugger catches exception → CloseHandle returns success.',
        'Patch: 75 0C → EB 00 (ignore result).',
        'Exception-based detection: Relies on debugger SEH handling.',
        'Hide debugger: Use exception pass-through settings.'
      ]
    },
    {
      type: 'data',
      address: '0x901D00',
      originalBytes: '00',
      patchBytes: '00',
      description: 'debuggerDetected flag (set by TLS)',
      hints: [
        'TLS callback sets flag at 0x901D00 if debugger found.',
        'Keep at 0 to pass main entry check.',
        'TLS callbacks: Execute before main, hard to catch.',
        'BP on TLS: Set breakpoint at 0x401058 (TLS entry).',
        'Tools: OllyDbg TLS plugin, x64dbg auto-detects TLS.'
      ]
    }
  ];
  
  return {
    pe: header,
    sections: [textSection, dataSection, rsrcSection],
    imports,
    strings,
    crackPoints,
    memory: new Map([
      [0x901D00, 0x00] // debuggerDetected flag
    ]),
    lena: {
      tutorialNumber: 38,
      title: 'Advanced anti-debug: TLS callbacks, RDTSC, NtQueryInformationProcess',
      difficulty: 8,
      techniques: ['TLS Callbacks', 'RDTSC Timing', 'NtQueryInformationProcess', 'PEB Checks', 'Exception Anti-Debug', 'CloseHandle Trick'],
      solutionHints: [
        'TLS callbacks: Execute before main entry, check PEB.BeingDebugged and NtGlobalFlag.',
        'Main checks: NtQueryInformationProcess (ProcessDebugPort), RDTSC timing, CloseHandle exception.',
        'RDTSC: Read timestamp counter - measures CPU cycles, slow under debugger.',
        'CloseHandle(0): Invalid handle causes exception, caught by debugger.',
        'Bypass: Patch all checks OR use anti-anti-debug plugins (ScyllaHide, TitanHide).'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 39: Blowfish Cryptography Protection
 * Technique: Symmetric encryption algorithm reversal
 * Scenario: Blowfish-encrypted license validation
 */
export function createTutorial39(): LenaExecutable {
  const header = createBasicPEHeader();
  
  const textSection = createTextSection(`
    ; 0x401000: Entry Point
    55                        ; PUSH EBP
    8B EC                     ; MOV EBP, ESP
    
    ; 0x401002: Initialize Blowfish with key
    68 00 30 40 00            ; PUSH 0x403000 (key: "SECRET_KEY_2024")
    68 10 00 00 00            ; PUSH 16 (key length)
    E8 50 00 00 00            ; CALL 0x40105D (BlowfishInit)
    
    ; 0x40100F: Decrypt license data
    68 20 30 40 00            ; PUSH 0x403020 (encrypted license)
    68 08 00 00 00            ; PUSH 8 (block size)
    E8 70 00 00 00            ; CALL 0x401089 (BlowfishDecrypt)
    
    ; 0x40101C: Check decrypted license
    A1 00 1E 90 00            ; MOV EAX, [0x901E00] (decrypted data)
    3D 4C 49 43 45            ; CMP EAX, 0x4543494C ("LICE" part of "LICENSE")
    75 19                     ; JNE 0x40103C (Invalid) <- CRACK #1
    
    ; 0x401027: Check second part
    A1 04 1E 90 00            ; MOV EAX, [0x901E04]
    3D 4E 53 45 00            ; CMP EAX, 0x0045534E ("NSE\0")
    75 0F                     ; JNE 0x40103C (Invalid) <- CRACK #2
    
    ; 0x401032: Valid License
    68 40 30 40 00            ; PUSH 0x403040 ("Valid License!")
    EB 05                     ; JMP 0x401041 (Show)
    
    ; 0x40103C: Invalid License
    68 60 30 40 00            ; PUSH 0x403060 ("Invalid License")
    
    ; 0x401041: Show Message
    6A 00                     ; PUSH 0
    FF 15 10 20 40 00         ; CALL DWORD PTR [MessageBoxA]
    6A 00                     ; PUSH 0
    FF 15 00 20 40 00         ; CALL DWORD PTR [ExitProcess]
    
    ; 0x40105D: BlowfishInit (simplified simulation)
    55                        ; PUSH EBP
    8B EC                     ; MOV EBP, ESP
    ; [Key expansion would be here - simplified for simulation]
    8B 45 0C                  ; MOV EAX, [EBP+0x0C] (key ptr)
    8B 00                     ; MOV EAX, [EAX] (first 4 bytes)
    A3 10 1E 90 00            ; MOV [0x901E10], EAX (P-array)
    5D                        ; POP EBP
    C3                        ; RET
    
    ; 0x401089: BlowfishDecrypt (simplified Feistel network)
    55                        ; PUSH EBP
    8B EC                     ; MOV EBP, ESP
    
    ; 0x40108B: Load encrypted block
    8B 45 0C                  ; MOV EAX, [EBP+0x0C] (encrypted ptr)
    8B 18                     ; MOV EBX, [EAX] (left half)
    8B 48 04                  ; MOV ECX, [EAX+4] (right half)
    
    ; 0x401092: Feistel rounds (16 rounds, simplified to 1 for simulation)
    33 1D 10 1E 90 00         ; XOR EBX, [0x901E10] (P-array XOR)
    33 CB                     ; XOR ECX, EBX (Feistel function)
    
    ; 0x40109C: Store decrypted
    89 1D 00 1E 90 00         ; MOV [0x901E00], EBX
    89 0D 04 1E 90 00         ; MOV [0x901E04], ECX
    
    ; 0x4010A8: Return
    5D                        ; POP EBP
    C3                        ; RET
  `);
  
  const dataSection = createDataSection(`
    53 45 43 52 45 54 5F 4B 45 59 5F 32 30 32 34 00           ; "SECRET_KEY_2024"
    A7 2C 8F 45 B3 19 6E D2                                    ; Encrypted license (Blowfish encrypted "LICENSE\0")
    56 61 6C 69 64 20 4C 69 63 65 6E 73 65 21 00              ; "Valid License!"
    49 6E 76 61 6C 69 64 20 4C 69 63 65 6E 73 65 00           ; "Invalid License"
    42 6C 6F 77 66 69 73 68 20 41 6C 67 6F 72 69 74 68 6D 00  ; "Blowfish Algorithm"
  `);
  
  const rsrcSection = createResourceSection();
  const imports = createCommonImports();
  
  const strings: PEString[] = [
    { offset: '0x00403000', value: 'SECRET_KEY_2024', type: 'crypto_key' },
    { offset: '0x00403020', value: '[Encrypted Data]', type: 'encrypted_license' },
    { offset: '0x00403040', value: 'Valid License!', type: 'success_message' },
    { offset: '0x00403060', value: 'Invalid License', type: 'fail_message' },
    { offset: '0x00403080', value: 'Blowfish Algorithm', type: 'technique' }
  ];
  
  const crackPoints: CrackPoint[] = [
    {
      type: 'code',
      address: '0x00401024',
      originalBytes: '75 19',
      patchBytes: 'EB 00',
      description: 'JNE → NOP (bypass first comparison)',
      hints: [
        'License check at 0x401024: CMP decrypted vs "LICE".',
        'Patch: 75 19 → EB 00 (skip invalid branch).',
        'Lazy crack: Bypass checks without understanding crypto.',
        'Better: Understand Blowfish to forge licenses.',
        'Lena: Patching works, but reversing crypto teaches more.'
      ]
    },
    {
      type: 'code',
      address: '0x00401030',
      originalBytes: '75 0F',
      patchBytes: 'EB 00',
      description: 'JNE → NOP (bypass second comparison)',
      hints: [
        'Second check at 0x401030: CMP decrypted vs "NSE\\0".',
        'Patch: 75 0F → EB 00.',
        'Both checks must pass for valid license.',
        'Decrypted plaintext: "LICENSE\\0" (8 bytes, Blowfish block).',
        'Understanding: Reversing encryption reveals expected plaintext.'
      ]
    },
    {
      type: 'data',
      address: '0x00403000',
      originalBytes: '53 45 43 52 45 54 5F 4B 45 59 5F 32 30 32 34',
      patchBytes: '',
      description: 'Blowfish key: "SECRET_KEY_2024"',
      hints: [
        'Blowfish key at 0x403000: "SECRET_KEY_2024" (16 bytes).',
        'Key expansion: P-array and S-boxes initialized from key.',
        'Finding key: Search strings, or trace BlowfishInit call.',
        'With key: Can decrypt license OR encrypt own data.',
        'Lena: Symmetric crypto keys often stored in binary.'
      ]
    },
    {
      type: 'data',
      address: '0x00403020',
      originalBytes: 'A7 2C 8F 45 B3 19 6E D2',
      patchBytes: '',
      description: 'Encrypted license data',
      hints: [
        'Encrypted data at 0x403020: 8 bytes (Blowfish block size).',
        'Decrypts to: "LICENSE\\0" with key "SECRET_KEY_2024".',
        'Blowfish: 64-bit blocks, Feistel network, 16 rounds.',
        'Reverse engineering: Identify algorithm by constants/structure.',
        'Tools: Crypto-API tracer, manual algorithm recognition.'
      ]
    },
    {
      type: 'code',
      address: '0x00401092',
      originalBytes: '33 1D 10 1E 90 00 33 CB',
      patchBytes: '',
      description: 'Feistel network core (XOR operations)',
      hints: [
        'Feistel structure at 0x401092: XOR with P-array.',
        'Blowfish: 18 P-array elements, 4 S-boxes (256 entries each).',
        'Simplified here: Single round shown (real has 16).',
        'Recognizing: XOR patterns, round loops, key mixing.',
        'Lena: Identifying crypto algorithms crucial for license systems.'
      ]
    }
  ];
  
  return {
    pe: header,
    sections: [textSection, dataSection, rsrcSection],
    imports,
    strings,
    crackPoints,
    memory: new Map([
      [0x901E00, 0x00000000], // Decrypted license part 1
      [0x901E04, 0x00000000], // Decrypted license part 2
      [0x901E10, 0x00000000]  // P-array (key schedule)
    ]),
    lena: {
      tutorialNumber: 39,
      title: 'Blowfish cryptography - symmetric encryption reversal',
      difficulty: 8,
      techniques: ['Blowfish Algorithm', 'Symmetric Encryption', 'Feistel Network', 'Key Expansion', 'Crypto Reversal', 'P-array/S-box'],
      solutionHints: [
        'Blowfish: Symmetric block cipher (64-bit blocks, variable key up to 448 bits).',
        'Key at 0x403000: "SECRET_KEY_2024" (16 bytes).',
        'Encrypted license at 0x403020 decrypts to "LICENSE\\0".',
        'Algorithm: 16 Feistel rounds, P-array (18 elements), S-boxes (4x256).',
        'Crack: Patch checks OR extract key to decrypt/encrypt own licenses. Reversing crypto > blind patching.'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * TUTORIAL 40: Control Flow Flattening (Advanced Obfuscation)
 * Technique: CFG restoration, dispatcher analysis
 * Scenario: Control flow flattening with state machine dispatcher
 */
export function createTutorial40(): LenaExecutable {
  const header = createBasicPEHeader();
  
  const textSection = createTextSection(`
    ; 0x401000: Entry Point (Flattened Control Flow)
    55                        ; PUSH EBP
    8B EC                     ; MOV EBP, ESP
    
    ; 0x401002: State variable initialization
    C7 45 FC 00 00 00 00      ; MOV DWORD PTR [EBP-4], 0 (state = 0)
    
    ; 0x401009: Main Dispatcher Loop
    8B 45 FC                  ; MOV EAX, [EBP-4] (load state)
    83 F8 00                  ; CMP EAX, 0
    74 1A                     ; JE 0x401027 (State 0)
    83 F8 01                  ; CMP EAX, 1
    74 26                     ; JE 0x40103D (State 1)
    83 F8 02                  ; CMP EAX, 2
    74 32                     ; JE 0x401053 (State 2)
    83 F8 03                  ; CMP EAX, 3
    74 3E                     ; JE 0x401069 (State 3)
    83 F8 04                  ; CMP EAX, 4
    74 4A                     ; JE 0x40107F (State 4 - Exit)
    
    ; 0x401022: Invalid state (shouldn't reach)
    EB E5                     ; JMP 0x401009 (loop)
    
    ; 0x401027: State 0 - Check Initial Flag
    A0 00 1F 90 00            ; MOV AL, [0x901F00] (flag1)
    84 C0                     ; TEST AL, AL
    74 05                     ; JE 0x401032 (fail)
    C7 45 FC 01 00 00 00      ; MOV DWORD PTR [EBP-4], 1 (next state = 1)
    EB D2                     ; JMP 0x401009 (dispatcher)
    
    ; 0x401032: State 0 Fail
    C7 45 FC 04 00 00 00      ; MOV DWORD PTR [EBP-4], 4 (exit state)
    EB CC                     ; JMP 0x401009
    
    ; 0x40103D: State 1 - Check Second Flag
    A0 01 1F 90 00            ; MOV AL, [0x901F01] (flag2)
    84 C0                     ; TEST AL, AL
    74 05                     ; JE 0x40104C (fail)
    C7 45 FC 02 00 00 00      ; MOV DWORD PTR [EBP-4], 2 (next state = 2)
    EB BC                     ; JMP 0x401009
    
    ; 0x40104C: State 1 Fail
    C7 45 FC 04 00 00 00      ; MOV DWORD PTR [EBP-4], 4
    EB B6                     ; JMP 0x401009
    
    ; 0x401053: State 2 - Check Third Flag
    A0 02 1F 90 00            ; MOV AL, [0x901F02] (flag3)
    84 C0                     ; TEST AL, AL
    74 05                     ; JE 0x401062 (fail)
    C7 45 FC 03 00 00 00      ; MOV DWORD PTR [EBP-4], 3 (next state = 3)
    EB A6                     ; JMP 0x401009
    
    ; 0x401062: State 2 Fail
    C7 45 FC 04 00 00 00      ; MOV DWORD PTR [EBP-4], 4
    EB A0                     ; JMP 0x401009
    
    ; 0x401069: State 3 - Success Path
    C6 05 03 1F 90 00 01      ; MOV BYTE PTR [0x901F03], 1 (allChecksPassed)
    68 00 30 40 00            ; PUSH 0x403000 ("All Checks Passed!")
    C7 45 FC 04 00 00 00      ; MOV DWORD PTR [EBP-4], 4 (exit)
    EB 05                     ; JMP 0x401082
    
    ; 0x40107F: State 4 - Exit
    ; Check if we passed all checks
    A0 03 1F 90 00            ; MOV AL, [0x901F03]
    
    ; 0x401082: Show result
    84 C0                     ; TEST AL, AL
    75 05                     ; JNE 0x40108D (show success)
    68 30 30 40 00            ; PUSH 0x403030 ("Failed!")
    
    ; 0x40108D: Show message
    6A 00                     ; PUSH 0
    FF 15 10 20 40 00         ; CALL DWORD PTR [MessageBoxA]
    6A 00                     ; PUSH 0
    FF 15 00 20 40 00         ; CALL DWORD PTR [ExitProcess]
  `);
  
  const dataSection = createDataSection(`
    41 6C 6C 20 43 68 65 63 6B 73 20 50 61 73 73 65 64 21 00     ; "All Checks Passed!"
    46 61 69 6C 65 64 21 00                                        ; "Failed!"
    43 6F 6E 74 72 6F 6C 20 46 6C 6F 77 20 46 6C 61 74 74 65 6E 69 6E 67 00  ; "Control Flow Flattening"
  `);
  
  const rsrcSection = createResourceSection();
  const imports = createCommonImports();
  
  const strings: PEString[] = [
    { offset: '0x00403000', value: 'All Checks Passed!', type: 'success_message' },
    { offset: '0x00403030', value: 'Failed!', type: 'fail_message' },
    { offset: '0x00403050', value: 'Control Flow Flattening', type: 'technique' }
  ];
  
  const crackPoints: CrackPoint[] = [
    {
      type: 'code',
      address: '0x00401009',
      originalBytes: '8B 45 FC 83 F8 00 74 1A',
      patchBytes: '',
      description: 'Main dispatcher (state machine)',
      hints: [
        'Dispatcher at 0x401009: Loads state, jumps to handler.',
        'Control flow flattening: Linear state checks instead of normal flow.',
        'State variable at [EBP-4]: 0→1→2→3→4 (success path).',
        'Obfuscation purpose: Hide real control flow, confuse IDA/decompilers.',
        'Lena: Flattening common in commercial protectors (VMProtect, Themida).'
      ]
    },
    {
      type: 'code',
      address: '0x00401027',
      originalBytes: '74 05',
      patchBytes: 'EB 05',
      description: 'State 0 check bypass',
      hints: [
        'State 0 at 0x401027: Checks flag1 at 0x901F00.',
        'Patch: 74 05 → EB 05 (JE → JMP, always advance to state 1).',
        'Flattening makes patching harder: Must find all state checks.',
        'Alternative: Set all flags (0x901F00, 0x901F01, 0x901F02) to 1.',
        'CFG restoration: Trace states to rebuild original flow graph.'
      ]
    },
    {
      type: 'data',
      address: '0x901F00',
      originalBytes: '00',
      patchBytes: '01',
      description: 'flag1 (State 0 requirement)',
      hints: [
        'flag1 at 0x901F00: Must be 1 to pass State 0.',
        'Set all flags: 0x901F00, 0x901F01, 0x901F02 to 1.',
        'Flattened control flow: 3 flags checked sequentially.',
        'Original flow (before flattening): IF (flag1 && flag2 && flag3) SUCCESS.',
        'Analysis: Trace state transitions, rebuild logic.'
      ]
    },
    {
      type: 'data',
      address: '0x901F01',
      originalBytes: '00',
      patchBytes: '01',
      description: 'flag2 (State 1 requirement)',
      hints: [
        'flag2 at 0x901F01: Must be 1 to pass State 1.',
        'State machine: Each state checks one flag.',
        'Flattening effect: Obscures AND logic (all flags required).',
        'Deobfuscation: Manually trace or use symbolic execution.',
        'Tools: Miasm, angr (CFG recovery from flattened code).'
      ]
    },
    {
      type: 'data',
      address: '0x901F02',
      originalBytes: '00',
      patchBytes: '01',
      description: 'flag3 (State 2 requirement)',
      hints: [
        'flag3 at 0x901F02: Must be 1 to pass State 2.',
        'Final check before success state (State 3).',
        'allChecksPassed flag set at 0x901F03 in State 3.',
        'Control flow flattening: Defeats automated analysis.',
        'Lena: Manual analysis + dynamic tracing beats flattening.'
      ]
    },
    {
      type: 'code',
      address: '0x00401002',
      originalBytes: 'C7 45 FC 00 00 00 00',
      patchBytes: 'C7 45 FC 03 00 00 00',
      description: 'Force initial state to 3 (success)',
      hints: [
        'State initialization at 0x401002: Sets state = 0.',
        'Patch: Change 0 to 3 (skip to success state directly).',
        'Bypass: Jump directly to winning state.',
        'Requires: allChecksPassed flag also set (or patch exit check).',
        'Lena: State machine bypass - change initial state.'
      ]
    }
  ];
  
  return {
    pe: header,
    sections: [textSection, dataSection, rsrcSection],
    imports,
    strings,
    crackPoints,
    memory: new Map([
      [0x901F00, 0x00], // flag1
      [0x901F01, 0x00], // flag2
      [0x901F02, 0x00], // flag3
      [0x901F03, 0x00]  // allChecksPassed
    ]),
    lena: {
      tutorialNumber: 40,
      title: 'Control flow flattening - advanced obfuscation reversal',
      difficulty: 9,
      techniques: ['Control Flow Flattening', 'State Machine', 'Dispatcher Analysis', 'CFG Restoration', 'Obfuscation Reversal'],
      solutionHints: [
        'Control flow flattening: Converts normal branches to state machine dispatcher.',
        'Dispatcher at 0x401009: Loads state variable, jumps to handlers.',
        'States: 0 (check flag1) → 1 (check flag2) → 2 (check flag3) → 3 (success) → 4 (exit).',
        'Crack: Set all flags (0x901F00-02) to 1 OR patch state checks OR force initial state to 3.',
        'Lena: Flattening in VMProtect/Themida. Defeat with dynamic tracing + CFG reconstruction. Hardest obfuscation technique.'
      ]
    },
    appliedPatches: new Set()
  };
}

/**
 * Factory function to create any tutorial by number
 */
export function createTutorial(tutorialNumber: number): LenaExecutable | null {
  switch (tutorialNumber) {
    case 1: return createTutorial1();
    case 2: return createTutorial2();
    case 3: return createTutorial3();
    case 4: return createTutorial4();
    case 5: return createTutorial5();
    case 6: return createTutorial6();
    case 7: return createTutorial7();
    case 8: return createTutorial8();
    case 9: return createTutorial9();
    case 10: return createTutorial10();
    case 11: return createTutorial11();
    case 12: return createTutorial12();
    case 13: return createTutorial13();
    case 14: return createTutorial14();
    case 15: return createTutorial15();
    case 16: return createTutorial16();
    case 17: return createTutorial17();
    case 18: return createTutorial18();
    case 19: return createTutorial19();
    case 20: return createTutorial20();
    case 21: return createTutorial21();
    case 22: return createTutorial22();
    case 23: return createTutorial23();
    case 24: return createTutorial24();
    case 25: return createTutorial25();
    case 26: return createTutorial26();
    case 27: return createTutorial27();
    case 28: return createTutorial28();
    case 29: return createTutorial29();
    case 30: return createTutorial30();
    case 31: return createTutorial31();
    case 32: return createTutorial32();
    case 33: return createTutorial33();
    case 34: return createTutorial34();
    case 35: return createTutorial35();
    case 36: return createTutorial36();
    case 37: return createTutorial37();
    case 38: return createTutorial38();
    case 39: return createTutorial39();
    case 40: return createTutorial40();
    default: return null;
  }
}

/**
 * Get metadata for all tutorials (for UI display)
 */
export function getAllTutorialMetadata() {
  return [
    { number: 1, title: 'Olly + assembler + basic reverseme', difficulty: 1, implemented: true },
    { number: 2, title: 'Keyfiling + assembler', difficulty: 1, implemented: true },
    { number: 3, title: 'Basic nag removal + header problems', difficulty: 1, implemented: true },
    { number: 4, title: 'Basic + aesthetic patching', difficulty: 1, implemented: true },
    { number: 5, title: 'Conditional jumps, animate over/in, breakpoints', difficulty: 1, implemented: true },
    // ... (would continue for all 40 tutorials)
  ];
}
