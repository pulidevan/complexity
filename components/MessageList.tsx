import React from 'react';
import ReactMarkdown from 'react-markdown';
import { ChatMessage } from '../types';
import { SourceCard } from './SourceCard';
import { Icons } from './Icons';

interface MessageListProps {
  messages: ChatMessage[];
  isLoading: boolean;
}

export const MessageList: React.FC<MessageListProps> = ({ messages, isLoading }) => {
  return (
    <div className="flex flex-col pb-32">
      {messages.map((msg) => (
        <div key={msg.id} className="py-8 border-b border-zinc-800/50 last:border-0">
          {/* User Message */}
          {msg.role === 'user' && (
            <div className="max-w-3xl mx-auto px-4">
              <h2 className="text-3xl font-medium text-zinc-100 tracking-tight leading-snug">
                {msg.content}
              </h2>
            </div>
          )}

          {/* AI Message */}
          {msg.role === 'model' && (
            <div className="max-w-3xl mx-auto px-4 mt-6">
              
              {/* Sources Section */}
              {msg.sources && msg.sources.length > 0 && (
                <div className="mb-8 animate-fade-in">
                  <div className="flex items-center gap-2 mb-3 text-zinc-400">
                    <Icons.Layers className="w-4 h-4" />
                    <span className="text-sm font-medium uppercase tracking-wider">Sources</span>
                  </div>
                  <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
                    {msg.sources.map((source, idx) => (
                      <SourceCard key={idx} source={source} index={idx} />
                    ))}
                  </div>
                </div>
              )}

              {/* Answer Section */}
              <div className="flex items-center gap-2 mb-3 text-zinc-400">
                <Icons.Brain className="w-4 h-4" />
                <span className="text-sm font-medium uppercase tracking-wider">Answer</span>
              </div>
              <div className="prose prose-invert prose-zinc max-w-none text-zinc-300 leading-7">
                {msg.isThinking ? (
                  <div className="flex items-center gap-2 text-zinc-500 animate-pulse">
                     <span className="w-2 h-2 bg-cyan-500 rounded-full animate-bounce" />
                     Thinking...
                  </div>
                ) : (
                  <ReactMarkdown
                    components={{
                      a: ({ node, ...props }) => <a {...props} className="text-cyan-400 hover:underline" target="_blank" />,
                      code: ({ node, ...props }) => <code {...props} className="bg-zinc-800 rounded px-1 py-0.5 text-sm" />,
                      pre: ({ node, ...props }) => <pre {...props} className="bg-zinc-900 p-4 rounded-lg overflow-x-auto border border-zinc-800 my-4" />,
                      h1: ({ node, ...props }) => <h1 {...props} className="text-xl font-bold text-zinc-100 mt-6 mb-3" />,
                      h2: ({ node, ...props }) => <h2 {...props} className="text-lg font-bold text-zinc-100 mt-5 mb-2" />,
                      h3: ({ node, ...props }) => <h3 {...props} className="text-base font-bold text-zinc-100 mt-4 mb-2" />,
                      ul: ({ node, ...props }) => <ul {...props} className="list-disc list-outside ml-4 space-y-1 mb-4" />,
                      ol: ({ node, ...props }) => <ol {...props} className="list-decimal list-outside ml-4 space-y-1 mb-4" />,
                    }}
                  >
                    {msg.content}
                  </ReactMarkdown>
                )}
              </div>

              {/* Action Buttons (Visual) */}
              {!msg.isThinking && (
                <div className="flex items-center gap-4 mt-6 pt-4 border-t border-zinc-800/50">
                  <button className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-300 transition-colors">
                    <Icons.Copy className="w-3.5 h-3.5" /> Copy
                  </button>
                  <button className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-300 transition-colors">
                    <Icons.Share className="w-3.5 h-3.5" /> Share
                  </button>
                  <div className="flex-1" />
                   <button className="p-1 text-zinc-500 hover:text-zinc-300 transition-colors">
                    <Icons.ThumbsUp className="w-3.5 h-3.5" />
                  </button>
                  <button className="p-1 text-zinc-500 hover:text-zinc-300 transition-colors">
                    <Icons.ThumbsDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      ))}
      
      {isLoading && messages.length > 0 && messages[messages.length - 1].role === 'user' && (
         <div className="max-w-3xl mx-auto px-4 mt-6">
            <div className="flex items-center gap-2 mb-3 text-zinc-400">
                <Icons.Brain className="w-4 h-4" />
                <span className="text-sm font-medium uppercase tracking-wider">Answer</span>
            </div>
            <div className="flex items-center gap-2 text-zinc-500">
                <span className="w-2 h-2 bg-cyan-500 rounded-full animate-bounce" />
                <span className="w-2 h-2 bg-cyan-500 rounded-full animate-bounce delay-75" />
                <span className="w-2 h-2 bg-cyan-500 rounded-full animate-bounce delay-150" />
            </div>
         </div>
      )}
    </div>
  );
};
