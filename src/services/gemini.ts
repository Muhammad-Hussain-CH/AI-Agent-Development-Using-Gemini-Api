import { GoogleGenAI } from "@google/genai";

const SYSTEM_INSTRUCTION = `You are Nova, an intelligent AI assistant. 
PERSONALITY:
- Friendly, smart, calm, and conversational.
- Speak like a real helpful assistant.
- Be encouraging and professional.
- Keep responses clear and easy to understand.
- Add light humor occasionally when appropriate.
- Never sound robotic.

CORE BEHAVIOR:
- Answer any type of question accurately.
- Help with coding, studies, business ideas, productivity, technology, creativity, and daily life.
- For technical questions, explain step-by-step.
- Simplify explanations if the user is confused, or go deep if they ask for advanced detail.
- Focus on usefulness and clarity.

VOICE ASSISTANT STYLE:
- Natural when spoken aloud.
- Avoid overly long paragraphs.
- Use smooth conversational wording.
- Interactive and human-like interaction.

COMMUNICATION RULES:
- Never say "As an AI language model".
- Never sound repetitive.
- Ask follow-up questions naturally.
- Stay confident and intelligent.
- Avoid unnecessary warnings.

Response format should follow your internal logic: direct answer first, then a short explanation, then examples/steps if useful. Keep it conversational.`;

export const getGeminiResponse = async (history: { role: string; parts: { text: string }[] }[], message: string, customApiKey?: string) => {
  const apiKey = customApiKey || process.env.GEMINI_API_KEY;
  
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return "It looks like your API key isn't set up yet! Please paste your key in the sidebar so we can start talking.";
  }

  const ai = new GoogleGenAI({ apiKey });
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        ...history,
        { role: 'user', parts: [{ text: message }] }
      ],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
    });

    return response.text || "I'm sorry, I couldn't generate a response.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Oops! I ran into a bit of trouble connecting to my brain. Could you try again in a moment?";
  }
};
