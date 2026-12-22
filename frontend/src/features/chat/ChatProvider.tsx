import { useMemo, useState, type ReactNode } from 'react';

import { ChatContext } from '@/features/chat/ChatContext';
import { ChatWidget } from '@/features/chat/ChatWidget';
import type { ChatResult } from '@/features/chat/postChat';

/** Owns the corner chat and lets scan results open it. Conversations live in memory only. */
export function ChatProvider({ children }: { readonly children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [result, setResult] = useState<ChatResult | null>(null);

  const value = useMemo(
    () => ({
      askAbout: (next: ChatResult) => {
        setResult(next);
        setIsOpen(true);
      },
    }),
    [],
  );

  return (
    <ChatContext.Provider value={value}>
      {children}
      <ChatWidget
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        result={result}
        onDetachResult={() => setResult(null)}
      />
    </ChatContext.Provider>
  );
}
