import { create } from 'zustand';
import { Article } from './types';

interface GeneratorState {
  selectedKeywords: string[];
  generatedArticle: Article | null;
  isGenerating: boolean;
  publishStatus: 'idle' | 'publishing' | 'published' | 'error';
  publishError?: string;
  
  setSelectedKeywords: (keywords: string[]) => void;
  setGeneratedArticle: (article: Article | null) => void;
  setIsGenerating: (generating: boolean) => void;
  setPublishStatus: (status: GeneratorState['publishStatus']) => void;
  setPublishError: (error?: string) => void;
  reset: () => void;
}

export const useGeneratorStore = create<GeneratorState>((set) => ({
  selectedKeywords: [],
  generatedArticle: null,
  isGenerating: false,
  publishStatus: 'idle',
  publishError: undefined,
  
  setSelectedKeywords: (keywords) => set({ selectedKeywords: keywords }),
  setGeneratedArticle: (article) => set({ generatedArticle: article }),
  setIsGenerating: (generating) => set({ isGenerating: generating }),
  setPublishStatus: (status) => set({ publishStatus: status }),
  setPublishError: (error) => set({ publishError: error }),
  reset: () => set({
    selectedKeywords: [],
    generatedArticle: null,
    isGenerating: false,
    publishStatus: 'idle',
    publishError: undefined,
  }),
}));

interface UIState {
  sidebarOpen: boolean;
  selectedDate?: string;
  
  setSidebarOpen: (open: boolean) => void;
  setSelectedDate: (date?: string) => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  selectedDate: undefined,
  
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setSelectedDate: (date) => set({ selectedDate: date }),
}));
