import { GoogleGenAI, Type } from "@google/genai";
import { VideoScript, Task, SubTask } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function planTask(command: string): Promise<Task> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `You are the SoloOS Super Agent. Decompose the following user command into a sequence of actionable sub-tasks.
    Command: "${command}"
    
    Modules available:
    - FILE: File organization, searching, moving (simulated).
    - MEDIA: Video scripting, image generation prompts, voiceover text.
    - WEB: Searching, finding download links, comparing AI tools.
    - AI: Direct AI generation or reasoning.
    - SYSTEM: Internal OS operations.
    
    Return a JSON with a list of sub-tasks. Each sub-task must have a 'module' and a 'description'.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          plan: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                module: { type: Type.STRING, enum: ['FILE', 'MEDIA', 'WEB', 'AI', 'SYSTEM'] },
                description: { type: Type.STRING }
              },
              required: ["module", "description"]
            }
          }
        },
        required: ["plan"]
      }
    }
  });

  const data = JSON.parse(response.text || "{}");
  const plan: SubTask[] = (data.plan || []).map((st: any) => ({
    ...st,
    id: crypto.randomUUID(),
    status: 'pending'
  }));

  return {
    id: crypto.randomUUID(),
    command,
    plan,
    status: 'planning',
    createdAt: new Date().toISOString()
  };
}

export async function generateVideoScript(topic: string): Promise<VideoScript> {
// ... existing code ...
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate a short video script for a 30-60 second video about: ${topic}. 
    Return a structured JSON with a title and a list of scenes. 
    Each scene should have text (for voiceover), a visualPrompt (for AI image/video generation), and duration in seconds.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          scenes: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                text: { type: Type.STRING },
                visualPrompt: { type: Type.STRING },
                duration: { type: Type.NUMBER }
              },
              required: ["text", "visualPrompt", "duration"]
            }
          }
        },
        required: ["title", "scenes"]
      }
    }
  });

  const data = JSON.parse(response.text || "{}");
  return {
    id: crypto.randomUUID(),
    title: data.title || "Untitled Video",
    scenes: (data.scenes || []).map((s: any) => ({ ...s, id: crypto.randomUUID() })),
    createdAt: new Date().toISOString()
  };
}
