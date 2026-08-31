import React, { useState } from 'react';
import { Poll } from '../types';
import { useSocial } from '../context/SocialContext';
import { CheckCircle2, BarChart2 } from 'lucide-react';

interface PollComponentProps {
  postId: string;
  poll: Poll;
}

export const PollComponent: React.FC<PollComponentProps> = ({ postId, poll }) => {
  const { currentUser, votePoll } = useSocial();
  const [isVoting, setIsVoting] = useState(false);

  const totalVotes = poll.totalVotes || poll.options.reduce((acc, opt) => acc + opt.votes.length, 0);
  const userVotedOptionId = currentUser
    ? poll.options.find(opt => opt.votes.includes(currentUser.id))?.id
    : undefined;
  const hasVoted = Boolean(userVotedOptionId);

  const handleVote = async (e: React.MouseEvent, optionId: string) => {
    e.stopPropagation();
    if (isVoting) return;
    setIsVoting(true);
    await votePoll(postId, optionId);
    setIsVoting(false);
  };

  return (
    <div
      id={`poll-${postId}`}
      className="my-3.5 p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-900/90 border border-neutral-200 dark:border-neutral-800"
      onClick={e => e.stopPropagation()}
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <BarChart2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <h4 className="font-semibold text-neutral-900 dark:text-neutral-100 text-sm">
            {poll.question}
          </h4>
        </div>
        <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400 bg-neutral-200/60 dark:bg-neutral-800 px-2 py-0.5 rounded-full">
          {totalVotes} {totalVotes === 1 ? 'vote' : 'votes'}
        </span>
      </div>

      <div className="space-y-2.5">
        {poll.options.map((option) => {
          const voteCount = option.votes.length;
          const percentage = totalVotes > 0 ? Math.round((voteCount / totalVotes) * 100) : 0;
          const isSelected = option.id === userVotedOptionId;

          return (
            <button
              key={option.id}
              id={`poll-opt-${option.id}`}
              disabled={isVoting}
              onClick={e => handleVote(e, option.id)}
              className={`w-full relative overflow-hidden text-left p-3 rounded-xl border transition-all duration-200 group ${
                isSelected
                  ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40'
                  : 'border-neutral-200 dark:border-neutral-800 hover:border-indigo-300 dark:hover:border-neutral-700 bg-white dark:bg-neutral-900'
              }`}
            >
              {/* Animated fill bar */}
              {hasVoted && (
                <div
                  className={`absolute inset-y-0 left-0 transition-all duration-500 rounded-xl ${
                    isSelected
                      ? 'bg-indigo-500/20 dark:bg-indigo-500/30'
                      : 'bg-neutral-200/60 dark:bg-neutral-800/80'
                  }`}
                  style={{ width: `${percentage}%` }}
                />
              )}

              <div className="relative flex items-center justify-between gap-3 text-sm z-10">
                <div className="flex items-center gap-2">
                  {isSelected ? (
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400 flex-shrink-0" />
                  ) : (
                    <div className="w-4 h-4 rounded-full border border-neutral-300 dark:border-neutral-600 group-hover:border-indigo-400 flex-shrink-0" />
                  )}
                  <span className={`font-medium ${isSelected ? 'text-indigo-900 dark:text-indigo-200' : 'text-neutral-800 dark:text-neutral-200'}`}>
                    {option.text}
                  </span>
                </div>

                {hasVoted && (
                  <div className="flex items-center gap-1.5 flex-shrink-0 text-xs">
                    <span className="font-semibold text-neutral-900 dark:text-neutral-100">{percentage}%</span>
                    <span className="text-neutral-400 dark:text-neutral-500">({voteCount})</span>
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-2.5 flex items-center justify-between text-xs text-neutral-400 dark:text-neutral-500">
        <span>{hasVoted ? 'You have voted' : 'Click any option to vote'}</span>
        <span>• Real-time poll</span>
      </div>
    </div>
  );
};
