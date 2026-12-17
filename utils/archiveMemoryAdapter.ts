/**
 * ARCHIVE MEMORY ADAPTER
 * 
 * Bridges LenaExecutable system with the existing game components:
 * - MemoryScanner
 * - HexEditor
 * - Process Monitor
 * 
 * This adapter allows existing tools to work with both:
 * 1. Simple key-value memory (original system)
 * 2. PE executable memory (new Lena151 system)
 */

import { LenaExecutable, readMemory, writeMemory, searchBytes, searchString, disassemble } from './lenaExecutableLoader';
import { GameState, SideQuest } from '../types';

export interface MemoryScanResult {
  address: string;
  value: any;
  type: 'int' | 'float' | 'byte' | 'string' | 'pointer';
  section?: string;
}

export interface MemoryRegion {
  name: string;
  start: string;
  end: string;
  size: number;
  permissions: string;
  type: 'CODE' | 'DATA' | 'RESOURCE' | 'STACK' | 'HEAP';
}

/**
 * Determines if the current side quest uses PE loader or simple memory
 */
export function isPEBasedSideQuest(sideQuest: SideQuest): boolean {
  return sideQuest.usePELoader === true && sideQuest.peExecutableFactory !== undefined;
}

/**
 * Initialize archive memory for a side quest
 */
export function initializeArchiveMemory(sideQuest: SideQuest, gameState: GameState): void {
  if (isPEBasedSideQuest(sideQuest)) {
    // Load PE executable
    const executable = sideQuest.peExecutableFactory!();
    gameState.archivePEState = {
      executable,
      snapshot: null // Will be used for undo/reset
    };
  } else {
    // Use simple memory (existing behavior)
    gameState.archiveMemory = { ...sideQuest.initialState };
    gameState.archivePEState = undefined;
  }
}

/**
 * Scan memory for a specific value (works with both simple and PE memory)
 */
export function scanArchiveMemory(
  gameState: GameState,
  sideQuest: SideQuest,
  searchValue: any,
  searchType: 'exact' | 'greater' | 'less' | 'changed' | 'unchanged'
): MemoryScanResult[] {
  if (isPEBasedSideQuest(sideQuest) && gameState.archivePEState) {
    return scanPEMemory(gameState.archivePEState.executable, searchValue, searchType);
  } else {
    return scanSimpleMemory(gameState.archiveMemory, searchValue, searchType);
  }
}

/**
 * Scan simple key-value memory (original system)
 */
function scanSimpleMemory(
  memory: Record<string, any>,
  searchValue: any,
  searchType: 'exact' | 'greater' | 'less' | 'changed' | 'unchanged'
): MemoryScanResult[] {
  const results: MemoryScanResult[] = [];
  
  Object.entries(memory).forEach(([key, value], index) => {
    let match = false;
    
    switch (searchType) {
      case 'exact':
        match = value === searchValue || (typeof value === 'number' && value === Number(searchValue));
        break;
      case 'greater':
        match = typeof value === 'number' && value > Number(searchValue);
        break;
      case 'less':
        match = typeof value === 'number' && value < Number(searchValue);
        break;
      // changed/unchanged would require tracking previous state
    }
    
    if (match) {
      results.push({
        address: `[${key}]`,
        value,
        type: typeof value === 'number' ? 'int' : typeof value === 'string' ? 'string' : 'byte'
      });
    }
  });
  
  return results;
}

/**
 * Scan PE executable memory
 */
function scanPEMemory(
  executable: LenaExecutable,
  searchValue: any,
  searchType: 'exact' | 'greater' | 'less' | 'changed' | 'unchanged'
): MemoryScanResult[] {
  const results: MemoryScanResult[] = [];
  
  // Convert search value to number if possible
  const numValue = Number(searchValue);
  const isNumeric = !isNaN(numValue);
  
  // Scan each section
  for (const section of executable.sections) {
    const sectionStart = parseInt(section.virtualAddress.substring(2), 16);
    const baseAddr = parseInt(executable.pe.imageBase.substring(2), 16);
    
    // Scan for 32-bit integers (DWORD)
    if (isNumeric && searchType !== 'unchanged') {
      for (let i = 0; i <= section.rawData.length - 4; i += 1) {
        const dword = section.rawData[i] |
                      (section.rawData[i + 1] << 8) |
                      (section.rawData[i + 2] << 16) |
                      (section.rawData[i + 3] << 24);
        
        let match = false;
        switch (searchType) {
          case 'exact':
            match = dword === numValue;
            break;
          case 'greater':
            match = dword > numValue;
            break;
          case 'less':
            match = dword < numValue;
            break;
        }
        
        if (match) {
          const va = baseAddr + sectionStart + i;
          results.push({
            address: `0x${va.toString(16).padStart(8, '0').toUpperCase()}`,
            value: dword,
            type: 'int',
            section: section.name
          });
        }
      }
    }
    
    // Scan for bytes
    if (isNumeric && numValue >= 0 && numValue <= 255) {
      for (let i = 0; i < section.rawData.length; i++) {
        if (section.rawData[i] === numValue) {
          const va = baseAddr + sectionStart + i;
          results.push({
            address: `0x${va.toString(16).padStart(8, '0').toUpperCase()}`,
            value: section.rawData[i],
            type: 'byte',
            section: section.name
          });
        }
      }
    }
    
    // Scan for strings
    if (typeof searchValue === 'string') {
      const stringResults = searchString(executable, searchValue, false);
      stringResults.forEach(result => {
        results.push({
          address: result.address,
          value: result.value,
          type: 'string',
          section: result.section
        });
      });
    }
  }
  
  return results;
}

/**
 * Read a value from archive memory
 */
export function readArchiveMemory(
  gameState: GameState,
  sideQuest: SideQuest,
  address: string
): any {
  if (isPEBasedSideQuest(sideQuest) && gameState.archivePEState) {
    // Read from PE memory
    const bytes = readMemory(gameState.archivePEState.executable, address, 4);
    if (!bytes) return null;
    
    // Interpret as DWORD (little-endian)
    return bytes[0] | (bytes[1] << 8) | (bytes[2] << 16) | (bytes[3] << 24);
  } else {
    // Read from simple memory
    const key = address.replace(/[\[\]]/g, '');
    return gameState.archiveMemory[key];
  }
}

/**
 * Write a value to archive memory
 */
export function writeArchiveMemory(
  gameState: GameState,
  sideQuest: SideQuest,
  address: string,
  value: any
): boolean {
  if (isPEBasedSideQuest(sideQuest) && gameState.archivePEState) {
    // Write to PE memory
    let bytes: Uint8Array;
    
    if (typeof value === 'number') {
      // Convert number to bytes (little-endian DWORD)
      bytes = new Uint8Array([
        value & 0xFF,
        (value >> 8) & 0xFF,
        (value >> 16) & 0xFF,
        (value >> 24) & 0xFF
      ]);
    } else if (typeof value === 'string') {
      // Convert hex string to bytes
      const hexStr = value.replace(/\s/g, '');
      bytes = new Uint8Array(hexStr.length / 2);
      for (let i = 0; i < hexStr.length; i += 2) {
        bytes[i / 2] = parseInt(hexStr.substr(i, 2), 16);
      }
    } else {
      return false;
    }
    
    return writeMemory(gameState.archivePEState.executable, address, bytes);
  } else {
    // Write to simple memory
    const key = address.replace(/[\[\]]/g, '');
    gameState.archiveMemory[key] = value;
    return true;
  }
}

/**
 * Get memory regions for Process Monitor display
 */
export function getArchiveMemoryRegions(
  gameState: GameState,
  sideQuest: SideQuest
): MemoryRegion[] {
  if (isPEBasedSideQuest(sideQuest) && gameState.archivePEState) {
    const executable = gameState.archivePEState.executable;
    const baseAddr = parseInt(executable.pe.imageBase.substring(2), 16);
    
    return executable.sections.map(section => {
      const start = parseInt(section.virtualAddress.substring(2), 16);
      const va = baseAddr + start;
      
      let type: 'CODE' | 'DATA' | 'RESOURCE' | 'STACK' | 'HEAP' = 'DATA';
      let perms = '';
      
      if (section.characteristics.includes('CODE')) {
        type = 'CODE';
        perms = 'R-X';
      } else if (section.name === '.rsrc') {
        type = 'RESOURCE';
        perms = 'R--';
      } else if (section.characteristics.includes('WRITE')) {
        perms = 'RW-';
      } else {
        perms = 'R--';
      }
      
      return {
        name: section.name,
        start: `0x${va.toString(16).padStart(8, '0').toUpperCase()}`,
        end: `0x${(va + section.virtualSize).toString(16).padStart(8, '0').toUpperCase()}`,
        size: section.virtualSize,
        permissions: perms,
        type
      };
    });
  } else {
    // Simple memory doesn't have regions
    return [
      {
        name: 'Archive Data',
        start: '[Variables]',
        end: '[Variables]',
        size: Object.keys(gameState.archiveMemory).length * 4,
        permissions: 'RW-',
        type: 'DATA'
      }
    ];
  }
}

/**
 * Get imports for Process Monitor display
 */
export function getArchiveImports(
  gameState: GameState,
  sideQuest: SideQuest
): Array<{ dll: string; functions: string[] }> {
  if (isPEBasedSideQuest(sideQuest) && gameState.archivePEState) {
    const executable = gameState.archivePEState.executable;
    return executable.imports.map(imp => ({
      dll: imp.dll,
      functions: imp.functions.map(f => f.name)
    }));
  }
  return [];
}

/**
 * Get strings for Process Monitor display
 */
export function getArchiveStrings(
  gameState: GameState,
  sideQuest: SideQuest
): Array<{ address: string; value: string }> {
  if (isPEBasedSideQuest(sideQuest) && gameState.archivePEState) {
    const executable = gameState.archivePEState.executable;
    return executable.strings.map(s => ({
      address: s.offset,
      value: s.value
    }));
  }
  return [];
}

/**
 * Get disassembly for HexEditor/Debug view
 */
export function getArchiveDisassembly(
  gameState: GameState,
  sideQuest: SideQuest,
  address: string,
  count: number = 20
): Array<{ address: string; bytes: string; instruction: string }> {
  if (isPEBasedSideQuest(sideQuest) && gameState.archivePEState) {
    const executable = gameState.archivePEState.executable;
    return disassemble(executable, address, count);
  }
  return [];
}

/**
 * Get crack points for hint system
 */
export function getArchiveCrackPoints(
  gameState: GameState,
  sideQuest: SideQuest
): Array<{
  id: string;
  address: string;
  description: string;
  hints: string[];
  applied: boolean;
}> {
  if (isPEBasedSideQuest(sideQuest) && gameState.archivePEState) {
    const executable = gameState.archivePEState.executable;
    return executable.crackPoints.map(cp => ({
      id: cp.id,
      address: cp.address,
      description: cp.description,
      hints: cp.hints,
      applied: executable.appliedPatches.has(cp.id)
    }));
  }
  return [];
}

/**
 * Check if side quest objective is complete
 */
export function checkArchiveObjective(
  gameState: GameState,
  sideQuest: SideQuest
): boolean {
  if (isPEBasedSideQuest(sideQuest) && gameState.archivePEState) {
    const executable = gameState.archivePEState.executable;
    
    // For PE-based quests, check if required crack points are applied
    // This is a simplified check - actual implementation would use crack point validation
    const requiredPatches = executable.crackPoints
      .filter(cp => cp.type !== 'patch') // Main crack points (not alternative solutions)
      .map(cp => cp.id);
    
    // At least one main crack point must be applied
    return requiredPatches.some(id => executable.appliedPatches.has(id));
  } else {
    // Use the side quest's objective function
    return sideQuest.objective(gameState);
  }
}

/**
 * Export archive state for persistence
 */
export function exportArchiveState(
  gameState: GameState,
  sideQuest: SideQuest
): any {
  if (isPEBasedSideQuest(sideQuest) && gameState.archivePEState) {
    const executable = gameState.archivePEState.executable;
    return {
      type: 'pe',
      tutorialNumber: executable.lena.tutorialNumber,
      appliedPatches: Array.from(executable.appliedPatches),
      modifiedSections: executable.sections.map(s => ({
        name: s.name,
        data: Array.from(s.rawData)
      }))
    };
  } else {
    return {
      type: 'simple',
      memory: gameState.archiveMemory
    };
  }
}

/**
 * Import archive state from persistence
 */
export function importArchiveState(
  gameState: GameState,
  sideQuest: SideQuest,
  savedState: any
): void {
  if (savedState.type === 'pe' && isPEBasedSideQuest(sideQuest)) {
    // Recreate executable and restore state
    const executable = sideQuest.peExecutableFactory!();
    
    if (savedState.appliedPatches) {
      executable.appliedPatches = new Set(savedState.appliedPatches);
    }
    
    if (savedState.modifiedSections) {
      savedState.modifiedSections.forEach((modified: any) => {
        const section = executable.sections.find(s => s.name === modified.name);
        if (section && modified.data) {
          section.rawData = new Uint8Array(modified.data);
        }
      });
    }
    
    gameState.archivePEState = { executable, snapshot: null };
  } else if (savedState.type === 'simple') {
    gameState.archiveMemory = savedState.memory;
    gameState.archivePEState = undefined;
  }
}
