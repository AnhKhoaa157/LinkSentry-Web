import { createContext, useContext } from 'react';

import type { ChatResult } from '@/features/chat/postChat';

export interface ChatContextValue {
  /** Opens the chat with a scan result attached. */
  readonly askAbout: (result: ChatResult) => void;
}

export const ChatContext = createContext<ChatContextValue | null>(null);

/** Null where no chat is mounted, so shared result components can hide their button. */
export function useChat(): ChatContextValue | null {
  return useContext(ChatContext);
}
