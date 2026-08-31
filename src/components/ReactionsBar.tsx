import React, { useState } from 'react';
import { ReactionType } from '../types';
import { useSocial } from '../context/SocialContext';

interface ReactionsBarProps {
  postId: string;
  reactions?: Record<ReactionType, string[]>;
  onReactionSelect?: (type: ReactionType) => void;
}

const REACTION_CONFIG: { type: ReactionType; emoji: string; label: string; color: string }[] = [
  { type: 'like', emoji: '👍', label: 'Like', color: 'text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-950/30' },
  { type: 'love', emoji: '❤️', label: 'Love', color: 'text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30' },
  { type: 'fire', emoji: '🔥', label: 'Fire', color: 'text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/30' },
  { type: 'insight', emoji: '💡', label: 'Insight', color: 'text-yellow-500 hover:bg-yellow-50 dark:hover:bg-yellow-950/30' },
  { type: 'rocket', emoji: '🚀', label: 'Rocket', color: 'text-purple-500 hover:bg-purple-50 dark:hover:bg-purple-950/30' },
  { type: 'laugh', emoji: '😂', label: 'Funny', color: 'text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/30' }
];

export const ReactionsBar: React.FC<ReactionsBarProps> = ({ postId, reactions, onReactionSelect }) => {
  const { currentUser, reactToPost } = useSocial();
  const [activeFloatEmoji, setActiveFloatEmoji] = useState<string | null>(null);

  const handleReact = (type: ReactionType, emoji: string) => {
    setActiveFloatEmoji(emoji);
    setTimeout(() => setActiveFloatEmoji(null), 800);
    reactToPost(postId, type);
    if (onReactionSelect) onReactionSelect(type);
  };

  return (
    <div
      className="relative flex items-center gap-1 p-1 bg-white dark:bg-neutral-900 rounded-full border border-neutral-200 dark:border-neutral-800 shadow-xl"
      onClick={e => e.stopPropagation()}
    >
      {activeFloatEmoji && (
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 text-2xl animate-bounce pointer-events-none">
          {activeFloatEmoji}
        </div>
      )}

      {REACTION_CONFIG.map(({ type, emoji, label, color }) => {
        const count = reactions?.[type]?.length || 0;
        const hasReacted = currentUser ? reactions?.[type]?.includes(currentUser.id) : false;

        return (
          <button
            key={type}
            id={`reaction-btn-${type}-${postId}`}
            onClick={() => handleReact(type, emoji)}
            title={`${label} (${count})`}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full transition-all duration-150 active:scale-125 ${
              hasReacted
                ? 'bg-neutral-100 dark:bg-neutral-800 ring-1 ring-indigo-500/50 scale-105'
                : color
            }`}
          >
            <span className="text-base select-none">{emoji}</span>
            {count > 0 && (
              <span className={`text-xs font-semibold ${hasReacted ? 'text-indigo-600 dark:text-indigo-400' : 'text-neutral-600 dark:text-neutral-400'}`}>
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
