
import { GoogleGenAI, Modality, Type, FunctionDeclaration } from '@google/genai';

// Initialize with a named parameter using the process.env.API_KEY environment variable
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const setReminderDeclaration: FunctionDeclaration = {
  name: 'set_reminder',
  parameters: {
    type: Type.OBJECT,
    description: 'Schedules a new reminder for the user.',
    properties: {
      text: {
        type: Type.STRING,
        description: 'The specific task the user wants to be reminded of.',
      },
      delayMinutes: {
        type: Type.NUMBER,
        description: 'Minutes from now to set the reminder.',
      },
      type: {
        type: Type.STRING,
        description: 'The notification type: "voice" or "text".',
        enum: ['voice', 'text'],
      },
    },
    required: ['text', 'delayMinutes'],
  },
};

export const decodeBase64 = (base64: string) => {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
};

export const encodeBase64 = (bytes: Uint8Array) => {
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
};

export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number = 24000,
  numChannels: number = 1,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

// createPcmBlob prepares raw PCM audio data for streaming to the Live API
export function createPcmBlob(data: Float32Array): { data: string; mimeType: string } {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    // Scaling to Int16 range as per Live API requirements
    int16[i] = data[i] * 32768;
  }
  return {
    data: encodeBase64(new Uint8Array(int16.buffer)),
    mimeType: 'audio/pcm;rate=16000',
  };
}
