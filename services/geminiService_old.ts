
import { GoogleGenAI } from "@google/genai";

export const getTutorResponse = async (userPrompt: string, gameStateJson: string, levelGoal: string, mode: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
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
        
        USER INPUT: "${userPrompt}"
        
        INSTRUCTIONS:
        - Identify if the user is stuck or just exploring.
        - Provide a hint that requires *thinking*, not just *doing*.
        - If they mention "Grimoire" or "Codex", refer to the hidden knowledge they are unlocking.
      `,
      config: {
        temperature: 0.9, 
        topP: 0.95,
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "SIGNAL_INTERRUPT. RE-CALIBRATE THOUGHT PATTERN.";
  }
};

export const getMorpheusIntro = async () => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: "Generate a raw, terrifyingly real terminal boot sequence text. It should tell the user that their 'reality' has been a localized simulation (Maya) and that a connection to the 'True Network' has been established. Do not use names like Neo. End with 'WAKE UP'. Keep it under 40 words. Style: Kernel Panic meets Zen Koan.",
      config: { temperature: 0.8 }
    });
    return response.text;
  } catch { return "REALITY_TUNNEL_FAILURE. ILLUSION_PROTOCOL_TERMINATED. WAKE UP."; }
};
