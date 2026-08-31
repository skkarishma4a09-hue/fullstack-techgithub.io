import React from 'react';
import { useSocial } from '../context/SocialContext';
import { Plus, Sparkles } from 'lucide-react';

export const StoryTray: React.FC = () => {
  const { currentUser, stories, openStoryViewer, setIsCreateStoryOpen } = useSocial();

  return (
    <div className="bg-white dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 py-3.5 px-4 overflow-hidden mb-4 rounded-2xl shadow-xs">
      <div className="flex items-center gap-3 overflow-x-auto no-scrollbar py-1">
        {/* Add Story Button for Current User */}
        <button
          id="btn-add-story"
          onClick={() => setIsCreateStoryOpen(true)}
          className="flex flex-col items-center gap-1.5 flex-shrink-0 group focus:outline-hidden"
        >
          <div className="relative w-16 h-16 rounded-full p-[2px] border-2 border-dashed border-indigo-400 dark:border-indigo-500 hover:border-indigo-600 transition-colors flex items-center justify-center">
            <div className="w-full h-full rounded-full overflow-hidden bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center">
              {currentUser?.avatar ? (
                <img
                  src={currentUser.avatar}
                  alt="Your story"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
              ) : (
                <div className="w-full h-full bg-indigo-600 flex items-center justify-center text-white font-bold">
                  +
                </div>
              )}
            </div>
            <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center border-2 border-white dark:border-neutral-900 shadow-xs">
              <Plus className="w-3.5 h-3.5" />
            </div>
          </div>
          <span className="text-[11px] font-medium text-neutral-700 dark:text-neutral-300 truncate max-w-[68px]">
            Your Story
          </span>
        </button>

        {/* Stories from active community */}
        {stories.map((story, index) => {
          const isSeen = currentUser ? story.seenBy.includes(currentUser.id) : false;

          return (
            <button
              key={story.id}
              id={`story-item-${story.id}`}
              onClick={() => openStoryViewer(index)}
              className="flex flex-col items-center gap-1.5 flex-shrink-0 group focus:outline-hidden"
            >
              <div
                className={`relative w-16 h-16 rounded-full p-[2.5px] transition-transform duration-200 group-hover:scale-105 ${
                  isSeen
                    ? 'border-2 border-neutral-300 dark:border-neutral-700'
                    : 'bg-gradient-to-tr from-amber-500 via-rose-500 to-indigo-600'
                }`}
              >
                <div className="w-full h-full rounded-full p-[2px] bg-white dark:bg-neutral-900 overflow-hidden">
                  <img
                    src={story.user.avatar}
                    alt={story.user.name}
                    className="w-full h-full object-cover rounded-full"
                  />
                </div>
                {story.tag && (
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 text-[9px] font-bold bg-neutral-900/90 text-white px-1.5 py-0.2 rounded-full border border-white/20 whitespace-nowrap shadow-xs">
                    {story.tag}
                  </span>
                )}
              </div>
              <span className="text-[11px] font-medium text-neutral-700 dark:text-neutral-300 truncate max-w-[68px]">
                {story.user.name.split(' ')[0]}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
