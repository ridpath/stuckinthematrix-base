
import { GoogleGenAI } from "@google/genai";

export const getTutorResponse = async (userPrompt: string, gameStateJson: string, persona: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `
        ROLE: You are Morpheus, an elite game hacker teaching a recruit.
        LEVEL_GOAL: ${persona}
        STATE: ${gameStateJson}

        INSTRUCTION: You must use Intent Inference.
        - If the student is scanning values but has made no patches, you are in OBSERVER MODE. Focus on teaching mental models of how memory relates to UI.
        - If the student has patched a value but not the target, or is patching randomly, you are in TINKERER MODE. Explain the consequences of their change and why it didn't meet the goal.
        - If they are finding offsets and correct addresses, you are in ANALYST MODE. Provide deeper technical insights into stack/heap behavior.

        Rule: Never give a direct 'Press this button' answer. Provide mental models (e.g., 'Notice how this value resets every frame—that suggests it is computed, not stored').

        User Question: "${userPrompt}"
      `,
      config: {
        temperature: 0.7,
        topP: 0.8,
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Connection to the construct is unstable.";
  }
};

export const getMorpheusIntro = async () => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: "You are Morpheus. Welcome a new recruit. Explain that reality is just bytes and addresses. Challenge them to find their health and rewrite their fate.",
      config: { temperature: 0.8 }
    });
    return response.text;
  } catch { return "Free your mind. The data is all around you."; }
};
