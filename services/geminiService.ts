import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { ChatMessage, Source, SearchFocus } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

interface StreamResponse {
  text: string;
  sources: Source[];
}

export async function* streamGeminiResponse(
  prompt: string,
  modelId: string,
  history: ChatMessage[],
  focus: SearchFocus = 'web'
): AsyncGenerator<StreamResponse> {
  
  // Configure tools based on focus
  // 'web' | 'academic' | 'youtube' | 'reddit' | 'news' -> Use Search
  // 'writing' | 'code' -> No Search (Pure model) unless explicitly needed, but standard 'Code' mode usually implies generation.
  // However, for "Code Generator" sometimes looking up docs is good. 
  // Perplexity's 'Code' often uses search for libraries, but 'Writing' does not.
  // We will enable search for 'code' only if it seems to be a query, but the user requested "ad code generator".
  // Let's keep search enabled for 'code' to be smart, but instructions will prioritize generation.
  
  const useSearch = ['web', 'academic', 'youtube', 'reddit', 'news'].includes(focus);
  
  const tools = useSearch ? [{ googleSearch: {} }] : [];

  // Construct System Instruction based on focus
  let systemInstruction = "You are Complexity, a capable and helpful AI assistant.";
  
  switch(focus) {
    case 'writing':
      systemInstruction += " Focus on creative writing, style, and tone. Do not use internet search unless explicitly requested. Output clean, well-structured text.";
      break;
    case 'code':
      systemInstruction += " You are an expert code generation engine. Your primary goal is to write clean, efficient, and bug-free code. Output the code inside markdown code blocks. Provide brief, clear explanations only if necessary. Assume the role of a Senior Software Engineer. If the user asks for a specific script or function, generate the complete code immediately.";
      break;
    case 'academic':
      systemInstruction += " Search for academic papers and research. Prioritize sources from .edu, .gov, and reputable journals. Be rigorous and cite sources.";
      break;
    case 'youtube':
      systemInstruction += " Focus on finding videos and visual content from YouTube.";
      break;
    case 'reddit':
      systemInstruction += " Search for discussions and opinions from Reddit/forums.";
      break;
    case 'news':
      systemInstruction += " You are a news browser. Search for the latest, most relevant news stories and headlines. Summarize the key facts objectively. Prioritize reputable news sources and recent events.";
      break;
    default:
      systemInstruction += " Provide accurate, up-to-date information citing sources where appropriate. Use Google Search to find real-time information.";
  }

  const chat = ai.chats.create({
    model: modelId,
    config: {
      temperature: focus === 'writing' ? 0.9 : 0.7,
      tools: tools,
      systemInstruction: systemInstruction,
    },
    history: history.filter(h => h.role !== 'model' || !h.isThinking).map(h => ({
      role: h.role,
      parts: [{ text: h.content }],
    })),
  });

  try {
    // If specific focus that needs prompt engineering with search:
    let finalPrompt = prompt;
    if (focus === 'youtube') finalPrompt += " (site:youtube.com)";
    if (focus === 'reddit') finalPrompt += " (site:reddit.com)";

    const resultStream = await chat.sendMessageStream({ message: finalPrompt });
    
    let accumulatedText = "";
    let accumulatedSources: Source[] = [];

    for await (const chunk of resultStream) {
      const c = chunk as GenerateContentResponse;
      
      const textChunk = c.text || "";
      accumulatedText += textChunk;

      if (c.candidates?.[0]?.groundingMetadata?.groundingChunks) {
        const chunks = c.candidates[0].groundingMetadata.groundingChunks;
        
        chunks.forEach((groundingChunk: any) => {
          if (groundingChunk.web) {
            const { uri, title } = groundingChunk.web;
            if (!accumulatedSources.find(s => s.uri === uri)) {
              try {
                const domain = new URL(uri).hostname.replace('www.', '');
                accumulatedSources.push({ uri, title, domain });
              } catch (e) {
                accumulatedSources.push({ uri, title, domain: 'web' });
              }
            }
          }
        });
      }

      yield {
        text: accumulatedText,
        sources: accumulatedSources
      };
    }
  } catch (error) {
    console.error("Gemini API Error:", error);
    yield {
      text: "I encountered an error while processing your request. Please try again.",
      sources: []
    };
  }
}