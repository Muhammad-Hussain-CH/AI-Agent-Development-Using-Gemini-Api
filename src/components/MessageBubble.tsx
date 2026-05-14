import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { motion } from 'motion/react';
import { Message } from '@/src/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { User, Sparkles } from 'lucide-react';

interface MessageBubbleProps {
  message: Message;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isAssistant = message.role === 'assistant';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "flex w-full gap-4 mb-6",
        isAssistant ? "justify-start" : "justify-end flex-row-reverse"
      )}
    >
      <Avatar className={cn(
        "h-10 w-10 border shadow-sm",
        isAssistant ? "bg-[var(--primary-muted)]" : "bg-[var(--card)]"
      )}>
        {isAssistant ? (
          <>
            <AvatarImage src="/nova-avatar.png" />
            <AvatarFallback className="bg-[var(--accent)] text-white">
              <Sparkles className="h-5 w-5" />
            </AvatarFallback>
          </>
        ) : (
          <AvatarFallback className="bg-[var(--muted)]/20">
            <User className="h-5 w-5 text-[var(--muted)]" />
          </AvatarFallback>
        )}
      </Avatar>

      <div className={cn(
        "max-w-[80%] flex flex-col gap-2",
        isAssistant ? "items-start" : "items-end"
      )}>
        <div
          className={cn(
            "px-5 py-3.5 shadow-xl text-sm leading-relaxed transition-colors duration-300",
            isAssistant
              ? "bg-[var(--card)] border border-[var(--border)] text-[var(--text-main)] rounded-[20px] rounded-bl-none backdrop-blur-sm"
              : "bg-[var(--secondary)] text-[var(--foreground)] rounded-[20px] rounded-br-none border border-[var(--border)]"
          )}
        >
          <div className="markdown-content prose prose-sm prose-zinc dark:prose-invert max-w-none">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {message.content}
            </ReactMarkdown>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
