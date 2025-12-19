
import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import { AgentRole, Message, AnalysisSummary } from "../types";
import { AGENTS } from "../constants";

export type ImageSize = "1K" | "2K" | "4K";

export class GeminiService {
  private getAI() {
    const apiKey = process.env.API_KEY;
    return new GoogleGenAI({ apiKey: apiKey || '' });
  }

  async generateResponse(
    prompt: string,
    role: AgentRole,
    history: Message[] = [],
    customSystemInstruction?: string,
    attachment?: { mimeType: string; data: string },
    useMaps: boolean = false
  ): Promise<{ text: string; urls: Array<{ uri: string; title: string }> }> {
    const ai = this.getAI();
    const agent = AGENTS.find(a => a.role === role);
    // Maps grounding is only supported in Gemini 2.5 series
    const modelName = useMaps ? 'gemini-2.5-flash' : 'gemini-3-flash-preview';
    const useSearch = role === AgentRole.RESEARCHER || role === AgentRole.BUSINESS_STRATEGIST;
    
    const contents: any[] = history.slice(-10).map(h => ({
      role: h.role === 'user' ? 'user' : 'model',
      parts: [{ text: h.content }, ...(h.fileData ? [{ inlineData: h.fileData }] : [])]
    }));

    const currentParts: any[] = [{ text: prompt }];
    if (attachment) {
      currentParts.push({ inlineData: attachment });
    }
    contents.push({ role: 'user', parts: currentParts });

    const tools: any[] = [];
    if (useMaps) tools.push({ googleMaps: {} });
    else if (useSearch) tools.push({ googleSearch: {} });

    let toolConfig: any = undefined;
    if (useMaps) {
      try {
        const pos = await new Promise<GeolocationPosition>((res, rej) => 
          navigator.geolocation.getCurrentPosition(res, rej)
        );
        toolConfig = {
          retrievalConfig: {
            latLng: {
              latitude: pos.coords.latitude,
              longitude: pos.coords.longitude
            }
          }
        };
      } catch (e) {
        console.warn("Location access denied for Maps grounding.");
      }
    }

    try {
      const response: GenerateContentResponse = await ai.models.generateContent({
        model: modelName,
        contents: contents,
        config: {
          systemInstruction: customSystemInstruction || agent?.systemInstruction,
          tools: tools.length > 0 ? tools : undefined,
          toolConfig,
          temperature: 0.7,
        },
      });

      const text = response.text || "I apologize, but I couldn't generate a response.";
      const urls: Array<{ uri: string; title: string }> = [];
      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      
      if (groundingChunks) {
        groundingChunks.forEach((chunk: any) => {
          if (chunk.web) urls.push({ uri: chunk.web.uri, title: chunk.web.title });
          if (chunk.maps) urls.push({ uri: chunk.maps.uri, title: chunk.maps.title || 'View on Maps' });
        });
      }

      return { text, urls };
    } catch (error) {
      console.error("Gemini API Error:", error);
      throw error;
    }
  }

  async analyzeSessionSummary(messages: Message[]): Promise<AnalysisSummary> {
    const ai = this.getAI();
    const conversationText = messages.map(m => `${m.role}: ${m.content}`).join('\n');

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Summarize this analytical session:\n${conversationText}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            keyFindings: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendedActions: { type: Type.ARRAY, items: { type: Type.STRING } },
            sentiment: { type: Type.STRING, description: 'Overall project health' }
          },
          required: ["keyFindings", "recommendedActions", "sentiment"]
        }
      }
    });

    return JSON.parse(response.text);
  }

  async generateImage(prompt: string, isPro: boolean = false, size: ImageSize = "1K"): Promise<{ imageUrl: string; text?: string }> {
    const ai = this.getAI();
    const model = isPro ? 'gemini-3-pro-image-preview' : 'gemini-2.5-flash-image';
    
    const response = await ai.models.generateContent({
      model: model,
      contents: { parts: [{ text: prompt }] },
      config: { 
        imageConfig: { 
          aspectRatio: "1:1",
          ...(isPro ? { imageSize: size } : {})
        } 
      }
    });

    let imageUrl = '';
    let text = '';
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) imageUrl = `data:image/png;base64,${part.inlineData.data}`;
      else if (part.text) text = part.text;
    }
    return { imageUrl, text };
  }

  async editImage(prompt: string, imageBase64: string, mimeType: string): Promise<{ imageUrl: string; text?: string }> {
    const ai = this.getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { data: imageBase64, mimeType: mimeType } },
          { text: prompt }
        ]
      }
    });

    let imageUrl = '';
    let text = '';
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) imageUrl = `data:image/png;base64,${part.inlineData.data}`;
      else if (part.text) text = part.text;
    }
    return { imageUrl, text };
  }

  async *generateCollaborativeResponse(prompt: string, roles: AgentRole[], history: Message[] = []) {
    let currentContext = prompt;
    for (const role of roles) {
      const agent = AGENTS.find(a => a.role === role)!;
      const instruction = `${agent.systemInstruction}\nYou are building on existing data.`;
      const result = await this.generateResponse(currentContext, role, history, instruction);
      yield { agentRole: role, agentName: agent.name, text: result.text, urls: result.urls };
      currentContext += `\n\n[Response from ${agent.name}]:\n${result.text}`;
    }
  }
}

export const geminiService = new GeminiService();
