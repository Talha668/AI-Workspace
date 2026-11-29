import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { apiService } from '../services/api';
import ChatBar from '../components/ai/ChatBar';


export default function ConversationPage() {
  const { id } = useParams();
  const conversationId = Number(id);

  // Same query key ChatBar uses — shared cache, one fetch
  const conversationQuery = useQuery({
    queryKey: ['conversation', conversationId],
    queryFn: () => apiService.getConversation(conversationId),
    enabled: !!conversationId,
  });
  const conversation: any = conversationQuery.data;

  if (!conversationId) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-slate-500 dark:text-slate-400">
        Invalid conversation.
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      {/* Header */}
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
          to={conversation?.workspace ? `/workspaces/${conversation.workspace}` : '/workspaces'}
          className="shrink-0 text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
        >
          Back to workspace
        </Link>
      </div>

      {/* Chat body — fills the rest, ChatBar handles scroll + composer */}
      <div className="min-h-0 flex-1">
        <ChatBar conversationId={conversationId} />
      </div>
    </div>
  );
}