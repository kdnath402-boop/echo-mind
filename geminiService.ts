
import { GoogleGenAI, Type, FunctionDeclaration, GenerateContentResponse, Modality } from "@google/genai";
import { ReminderType } from "./types";

// Always initialize GoogleGenAI using a named parameter with the API key from environment variables
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const setReminderDeclaration: FunctionDeclaration = {
  name: 'set_reminder',
  parameters: {
    type: Type.OBJECT,
    description: 'Schedules a new reminder for the user.',
    properties: {
      text: {
        type: Type.STRING,
        description: 'The specific task or message the user wants to be reminded of.',
      },
      delayMinutes: {
        type: Type.NUMBER,
        description: 'The number of minutes from now to set the reminder for.',
      },
      type: {
        type: Type.STRING,
        description: 'The notification type: "voice" or "text". If not specified, default to "text".',
        enum: ['voice', 'text'],
      },
    },
    required: ['text', 'delayMinutes'],
  },
};

export const chatWithAI = async (
  message: string,
  history: { role: 'user' | 'assistant', content: string }[]
) => {
  const model = 'gemini-3-flash-preview';
  
  const contents = history.map(h => ({
    role: h.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: h.content }]
  }));
  
  // Add the current user message
  contents.push({ role: 'user', parts: [{ text: message }] });

  const response = await ai.models.generateContent({
    model,
    contents,
    config: {
      systemInstruction: "You are EchoMind, an advanced AI Assistant focused on memory and productivity. Your goal is to help users set reminders naturally. When a user wants a reminder, use the 'set_reminder' tool. Be friendly, concise, and professional. If they don't specify if it should be voice or text, ask them or assume text based on context.",
      tools: [{ functionDeclarations: [setReminderDeclaration] }],
    },
  });

  return response;
};

export const generateTTS = async (text: string): Promise<string | undefined> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Announce this reminder clearly: ${text}` }] }],
      config: {
        // responseModalities must be an array with a single Modality.AUDIO element
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  } catch (error) {
    console.error("TTS Generation Error:", error);
    return undefined;
  }
};
