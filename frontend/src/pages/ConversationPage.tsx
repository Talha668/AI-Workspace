import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../services/api';
import ChatBar from '../components/ai/ChatBar';


export default function ConversationPage() {
  const { id } = useParams();
  const conversationId = Number(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [creating, setCreating] = useState(false);

  // Same query key ChatBar uses — shared cache, one fetch
  const conversationQuery = useQuery({
    queryKey: ['conversation', conversationId],
    queryFn: () => apiService.getConversation(conversationId),
    enabled: !!conversationId,
  });
  const conversation: any = conversationQuery.data;
  const workspaceId: number | undefined = conversation?.workspace;

  // All conversations (paginated envelope -> results array)
  const conversationsQuery = useQuery({
    queryKey: ['conversations'],
    queryFn: async () => {
      const res: any = await apiService.getConversations();
      return Array.isArray(res) ? res : res.results ?? [];
    },
  });
  const conversations: any[] = conversationsQuery.data ?? [];
  const visible = workspaceId
    ? conversations.filter((c) => c.workspace === workspaceId)
    : conversations;

  const handleNewChat = () => {
    if (!workspaceId) return;
    setCreating(true);
    apiService.api.post('/conversations/', { workspace: workspaceId, title: 'New Chat' })
      .then((res) => {
        queryClient.invalidateQueries({ queryKey: ['conversations'] });
        navigate(`/conversations/${res.data.id}`);
      })
      .catch(() => alert('Could not create a new chat. Please try again.'))
      .finally(() => setCreating(false));
  };

  if (!conversationId) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-slate-500 dark:text-slate-400">
        Invalid conversation.
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 overflow-hidden bg-slate-100 dark:bg-slate-950">
      {/* Conversations sidebar — matches the workspace page style */}
      <aside className="flex w-64 shrink-0 flex-col border-r border-blue-100 bg-blue-50 dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-blue-100 px-4 py-4 dark:border-slate-800">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Conversations
          </p>
          <button
            onClick={handleNewChat}
            disabled={creating || !workspaceId}
            className="mt-3 inline-flex w-full items-center justify-center rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-500 disabled:opacity-50"
          >
            {creating ? 'Creating...' : '+ New Chat'}
          </button>
        </div>
        <nav className="min-h-0 flex-1 overflow-y-auto p-3">
          {visible.length === 0 && (
            <p className="px-2 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
              No chats yet.
            </p>
          )}
          <div className="space-y-1">
            {visible.map((c) => (
              <button
                key={c.id}
                onClick={() => navigate(`/conversations/${c.id}`)}
                className={`w-full rounded-lg px-3 py-2 text-left transition-colors ${
                  c.id === conversationId
                    ? 'bg-blue-100 dark:bg-slate-800'
                    : 'hover:bg-blue-100 dark:hover:bg-slate-800'
                }`}
              >
                <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-200">
                  {c.title || 'New Chat'}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {c.message_count ?? 0} message{(c.message_count ?? 0) === 1 ? '' : 's'}
                </p>
              </button>
            ))}
          </div>
        </nav>
      </aside>

      {/* Chat area */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-white px-6 py-3 dark:border-slate-800 dark:bg-slate-900">
          <div className="min-w-0">
            <h1 className="truncate text-lg font-semibold text-slate-900 dark:text-white">
              {conversation?.title || 'New Chat'}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {conversation?.message_count ?? 0} message{conversation?.message_count === 1 ? '' : 's'}
            </p>
          </div>
          <Link
            to={workspaceId ? `/workspaces/${workspaceId}` : '/workspaces'}
            className="shrink-0 text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
          >
            Back to workspace
          </Link>
        </div>

        <div className="min-h-0 flex-1">
          <ChatBar conversationId={conversationId} />
        </div>
      </div>
    </div>
  );
}