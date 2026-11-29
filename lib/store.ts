// lib/store.ts
import create from 'zustand';
import { persist } from 'zustand/middleware';

interface SimplifyState {
  input: string;
  result: string;
  setInput: (value: string) => void;
  setResult: (value: string) => void;
  clear: () => void;
}

export const useSimplifyStore = create<SimplifyState>()(
  persist(
    (set) => ({
      input: '',
      result: '',
      setInput: (value) => set({ input: value }),
      setResult: (value) => set({ result: value }),
      clear: () => set({ input: '', result: '' }),
    }),
    { name: 'simplify-storage' }
  )
);
