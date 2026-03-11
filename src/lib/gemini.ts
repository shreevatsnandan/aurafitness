import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || 'dummy-key-for-local' });

export async function parseLogWithGemini(userText: string) {
  const prompt = `
You are an AI fitness tracking assistant. 
The user is providing a natural language log of their workout, food, or weight entry.
Convert the text into structured JSON.
If a data point (like timeOfDay or details) is not explicitly mentioned, omit it or set it to null.
Do your best to estimate calories and macros (protein, carbs, fat in grams) for food if not explicitly stated.

Output STRICTLY valid JSON matching the following structure:
{
  "type": "daily_log",
  "workouts": [
    {
      "activity": "string", // e.g. "running", "bench press"
      "distanceKm": 2.7, // number or null
      "durationMinutes": 23, // number or null
      "timeOfDay": "string", // "morning", "afternoon", "evening", or null
      "details": "string" // sets/reps if applicable, or null text
    }
  ],
  "food": [
    {
      "name": "string",
      "quantity": 1, 
      "ingredients": ["string", "string"], 
      "estimatedCalories": 300, 
      "proteinG": 20,
      "carbsG": 10,
      "fatG": 15
    }
  ],
  "weightEntry": 76.4 // number in kg, or null if not mentioned
}

User text: """
${userText}
"""
`;

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
        }
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("No text returned from Gemini");
    return JSON.parse(jsonText);
  } catch (error) {
    console.error("Gemini Parse Error:", error);
    throw new Error("Failed to process input with Gemini API");
  }
}
