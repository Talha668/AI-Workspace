import React, { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { apiService } from '../../services/api';
import { PaperAirplaneIcon } from '@heroicons/react/24/solid';

type ChatMessage = { role: 'user' | 'ai'; text: string };


export default function ChatBar({ conversationId }: { conversationId: number }) {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const queryClient = useQueryClient();

  // Scroll container ref
  const scrollRef = useRef<HTMLDivElement>(null);

  // Chat history from the backend (same query key as ConversationPage — shared cache)
  const historyQuery = useQuery({
    queryKey: ['conversation', conversationId],
    queryFn: () => apiService.getConversation(conversationId),
  });

  // Seed local messages from the backend history
  useEffect(() => {
    const data: any = historyQuery.data;
    if (!data) return;
    const history: ChatMessage[] = (data.messages ?? []).map((m: any) => ({
      role: m.message_type === 'user' ? 'user' : 'ai',
      text: m.content ?? '',
    }));
    setMessages(history);
  }, [historyQuery.data]);

  // Clear local messages when switching conversations
  useEffect(() => {
    setMessages([]);
  }, [conversationId]);

  const sendMutation = useMutation({
    mutationFn: (content: string) => apiService.sendMessage(conversationId, content),
    onSuccess: (data: any) => {
      const aiText = data?.ai_message?.content;
      if (aiText) {
        setMessages((prev) => [...prev, { role: 'ai', text: aiText }]);
      } else {
        // Response shape differs from what we expect — pull the saved reply from history
        historyQuery.refetch();
      }
      queryClient.invalidateQueries({ queryKey: ['conversation', conversationId] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
    onError: () => {
      setMessages((prev) => [
        ...prev,
        { role: 'ai', text: 'Error: Failed to get response from AI.' },
      ]);
    },
  });

  // Scrolls the container directly to the bottom whenever messages or pending state changes
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, sendMutation.isPending]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || sendMutation.isPending) return;
    const userText = query;
    setMessages((prev) => [...prev, { role: 'user', text: userText }]);
    setQuery('');
    sendMutation.mutate(userText);
  };

  return (
    // 1. Outermost full-height container
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-white dark:bg-slate-900">
      {/* 2. Messages — the ONLY scrollable region */}
      <div
        ref={scrollRef}
        className="flex-1 min-h-0 overflow-y-auto bg-slate-50 dark:bg-slate-950/60"
      >
        <div className="mx-auto max-w-3xl space-y-4 px-4 py-6">
          {historyQuery.isLoading && (
            <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
              Loading chat...
            </p>
          )}
          {!historyQuery.isLoading && messages.length === 0 && (
            <div className="py-16 text-center">
              <p className="text-base font-medium text-slate-700 dark:text-slate-300">
                Ask anything about your documents
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                AI answers using the documents uploaded to this workspace.
              </p>
            </div>
          )}
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[70%] rounded-2xl px-4 py-2 text-sm ${
                  msg.role === 'user'
                    ? 'bg-indigo-600 text-white'
                    : 'border border-slate-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100'
                }`}
              >
                {msg.role === 'user' ? (
                  msg.text
                ) : (
                  <div className="prose prose-sm max-w-none dark:prose-invert">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.text}</ReactMarkdown>
                  </div>
                )}
              </div>
            </div>
          ))}
          {sendMutation.isPending && (
            <div className="flex justify-start">
              <div className="animate-pulse rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
                AI is thinking...
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 3. Composer — pinned to the bottom */}
      <div className="shrink-0 border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/60">
        <form
          onSubmit={handleSend}
          className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask AI about your documents..."
            className="flex-1 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            disabled={sendMutation.isPending}
          />
          <button
            type="submit"
            disabled={sendMutation.isPending || !query.trim()}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm transition-colors hover:bg-indigo-500 disabled:opacity-50"
          >
            <PaperAirplaneIcon className="h-5 w-5" />
          </button>
        </form>
      </div>
    </div>
  );
}
