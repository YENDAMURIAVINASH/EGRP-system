import { GoogleGenAI } from "@google/genai";
import { Grievance } from "../types";

// Initialize Gemini Client
const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

/**
 * Helps a student draft a professional grievance description based on rough notes.
 */
export const refineGrievanceDescription = async (roughNotes: string, subject: string, type: string): Promise<string> => {
  if (!apiKey) return "API Key not configured. Using raw input.";

  try {
    const prompt = `You are an assistant for a university exam grievance portal. 
    A student is submitting a grievance of type "${type}" for the subject "${subject}".
    Here are their rough notes: "${roughNotes}".
    
    Please rewrite this into a clear, professional, and concise formal grievance description (max 150 words). 
    Do not add made-up facts. Just polish the tone and structure.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || roughNotes;
  } catch (error) {
    console.error("Gemini Error:", error);
    return roughNotes;
  }
};

/**
 * Summarizes the grievance history and status for an Admin/Faculty to quickly grasp the context.
 */
export const summarizeGrievanceContext = async (grievance: Grievance): Promise<string> => {
  if (!apiKey) return "AI Summary unavailable.";

  try {
    const context = `
      Subject: ${grievance.subjectName} (${grievance.subjectCode})
      Type: ${grievance.type}
      Description: ${grievance.description}
      Current Status: ${grievance.status}
      Timeline Events: ${grievance.timeline.map(t => `${t.date}: ${t.action} by ${t.actorName} (${t.note || ''})`).join('\n')}
    `;

    const prompt = `Analyze the following exam grievance case. Provide a 2-sentence summary of the core issue and its current bottleneck or next required action.
    
    Case Data:
    ${context}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Summary generation failed.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "AI Summary currently unavailable.";
  }
};