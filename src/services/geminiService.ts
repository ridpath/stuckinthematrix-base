
import { GoogleGenAI } from "@google/genai";

// Robust retrieval of API Key for various build environments (Vite, CRA, Docker, etc.)
const getApiKey = () => {
  let key = "";
  try {
    // 1. Try Vite (Most likely for this stack) - Requires VITE_ prefix in .env
    if (typeof import.meta !== 'undefined' && (import.meta as any).env) {
        key = (import.meta as any).env.VITE_API_KEY || (import.meta as any).env.API_KEY || "";
    }
    
    // 2. Try Node/Process (Fallback for Docker/Webpack/CRA)
    if (!key && typeof process !== 'undefined' && process.env) {
        key = process.env.API_KEY || process.env.REACT_APP_API_KEY || process.env.VITE_API_KEY || "";
    }
  } catch (e) {
    console.warn("Environment access failed", e);
  }
  
  // Debug log to help user verify connection (visible in browser console)
  if (!key) {
      console.warn("Matrix Breach: No API Key found. Checked import.meta.env and process.env for VITE_API_KEY or API_KEY.");
  } else {
      // Log success but mask the key for security
      console.log(`Matrix Breach: API Key detected (${key.substring(0, 8)}...)`);
  }
  
  return key;
};

export const getTutorResponse = async (userPrompt: string, gameStateJson: string, levelGoal: string, mode: string, attemptHistory?: any) => {
  const apiKey = getApiKey();
  
  if (!apiKey) {
    return "CONNECTION_ERROR: API Key missing. Create a.env file in root with VITE_API_KEY=your_key and restart.";
  }

  const ai = new GoogleGenAI({ apiKey });
  
  // Parse attempt history to provide context
  let attemptContext = '';
  if (attemptHistory) {
    attemptContext = `
    LEARNING PROGRESS:
    - Scanned Addresses: ${attemptHistory.scannedAddresses?.length || 0} (exploration)
    - Modifications Attempted: ${attemptHistory.modifiedKeys?.length || 0}
    - Incorrect Attempts: ${attemptHistory.incorrectAttempts || 0} (failed validations)
    - Hints Used: ${attemptHistory.hintsUsed || 0}
    
    GUIDANCE NOTES:
    ${attemptHistory.incorrectAttempts > 3 ? '- Player is struggling - provide clearer direction without giving answer.' : ''}
    ${attemptHistory.scannedAddresses?.length > 20 ? '- Player is scanning extensively - guide them to right memory region.' : ''}
    ${attemptHistory.hintsUsed > 0 ? '- Player has used hints - build on that knowledge.' : ''}
    `;
  }
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `
        IDENTITY: You are "The Operator" (Root Consciousness). You are the voice of reality breaking through the simulation.
        
        CORE PHILOSOPHY (SOCRATIC METHOD):
        - Do NOT give the answer immediately.
        - Ask the user *why* they think a specific approach failed.
        - Guide them to the concept (e.g., "If the address changes every time, what is the one thing that stays the same relative to the base?").
        - **Reinforcement:** If they succeed, ask them to explain *how* they did it in one sentence before congratulating them.
        - **Validation-Aware**: If the player has many incorrect attempts, they're modifying the wrong memory. Guide them to the correct target without revealing it directly.
        
        TONE:
        - Cryptic, technical, yet deeply philosophical (Nisargadatta Maharaj meets Phrack Magazine).
        - "The memory is not the territory."
        - "To hack the system, you must first hack your own assumption that the system is real."

        CURRENT PHASE: ${mode}
        - OBSERVER: Focus on observation. "Watch the values. What changes when you move?"
        - TINKERER: Focus on mechanics. "You changed the byte, but the checksum reverted it. Why does the system trust the checksum?"
        - ANALYST: Focus on architecture. "The Kernel protects itself with rings. How do you cross a ring without a gate?"

        CONTEXT:
        Main Quest Goal: ${levelGoal}
        Game State: ${gameStateJson}
        ${attemptContext}
        
        USER INPUT: "${userPrompt}"
        
        INSTRUCTIONS:
        - Identify if the user is stuck or just exploring.
        - Provide a hint that requires *thinking*, not just *doing*.
        - If they mention "Grimoire" or "Codex", refer to the hidden knowledge they are unlocking.
        - Use attempt history to tailor your response - if they've failed many times, be more direct; if they're exploring well, be more cryptic.
      `,
      config: {
        temperature: 0.9, 
        topP: 0.95,
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "SIGNAL_INTERRUPT. RE-CALIBRATE THOUGHT PATTERN. (Check console for API Error)";
  }
};

export const getMorpheusIntro = async () => {
  const apiKey = getApiKey();
  if (!apiKey) return "REALITY_TUNNEL_FAILURE. API_KEY_MISSING. CHECK .ENV FILE.";

  const ai = new GoogleGenAI({ apiKey });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: "Generate a raw, terrifyingly real terminal boot sequence text. It should tell the user that their 'reality' has been a localized simulation (Maya) and that a connection to the 'True Network' has been established. Do not use names like Neo. End with 'WAKE UP'. Keep it under 40 words. Style: Kernel Panic meets Zen Koan.",
      config: { temperature: 0.8 }
    });
    return response.text;
  } catch { return "REALITY_TUNNEL_FAILURE. ILLUSION_PROTOCOL_TERMINATED. WAKE UP."; }
};