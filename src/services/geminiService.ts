import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface SlideData {
  title: string;
  content: string | string[];
  type?: 'title' | 'bullet' | 'text' | 'two-column';
  column2?: string | string[];
}

export interface PresentationData {
  presentationTitle: string;
  slides: SlideData[];
}

export async function structureJsonToSlides(jsonContent: string): Promise<PresentationData> {
  const prompt = `Analyze the following JSON content and transform it into a professional slide-by-slide presentation structure. 
  Each slide should have a clear title and content. 
  Decide on the best layout for each slide based on the data.
  
  JSON content:
  ${jsonContent}`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      systemInstruction: "You are an expert presentation designer. Your task is to extract meaningful insights from JSON data and organize them into a coherent PowerPoint presentation structure. Use varied slide types (Title, Bullet points, Two Column) to make it engaging.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          presentationTitle: { type: Type.STRING },
          slides: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                content: { 
                  type: Type.ARRAY, 
                  items: { type: Type.STRING },
                  description: "A list of bullet points or sentences for the main content area."
                },
                type: { 
                  type: Type.STRING, 
                  enum: ["title", "bullet", "text", "two-column"],
                  description: "The layout type of the slide."
                },
                column2: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Content for the second column if type is 'two-column'."
                }
              },
              required: ["title", "content"]
            }
          }
        },
        required: ["presentationTitle", "slides"]
      }
    }
  });

  return JSON.parse(response.text || '{}') as PresentationData;
}
