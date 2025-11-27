
export interface Source {
  title: string;
  uri: string;
  domain?: string;
  favicon?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  sources?: Source[];
  isThinking?: boolean;
}

export type SearchFocus = 'web' | 'writing' | 'code' | 'academic' | 'youtube' | 'reddit' | 'news';

export interface GeminiModel {
  id: string;
  name: string;
  shortName: string;
  description: string;
  isPro?: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export interface Thread {
  id: string;
  userId: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
}

export const AVAILABLE_MODELS: GeminiModel[] = [
  {
    id: 'gemini-2.5-flash',
    name: 'Gemini Flash',
    shortName: 'Flash',
    description: 'Fastest reasoning',
  },
  {
    id: 'gemini-2.5-pro-preview-09-2025',
    name: 'Gemini 2.5 Pro',
    shortName: 'Pro 2.5',
    description: 'Advanced reasoning',
    isPro: true,
  },
  {
    id: 'gemini-3-pro-preview',
    name: 'Gemini 3 Pro',
    shortName: 'Pro 3',
    description: 'Reasoning expert',
    isPro: true,
  }
];
