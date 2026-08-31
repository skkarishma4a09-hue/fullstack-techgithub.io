import React, { useState, useEffect, useRef } from 'react';
import { useSocial } from '../context/SocialContext';
import { X, ChevronLeft, ChevronRight, Send, Heart, Eye } from 'lucide-react';

export const StoryViewerModal: React.FC = () => {
  const {
    isStoryViewerOpen,
    closeStoryViewer,
    stories,
    activeStoryIndex,
    openStoryViewer,
    sendMessage,
    currentUser,
    addFlash
  } = useSocial();

  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [hasLikedStory, setHasLikedStory] = useState(false);

  const currentStory = stories[activeStoryIndex];
  const timerRef = useRef<any>(null);

  // Auto-advance progress timer
  useEffect(() => {
    if (!isStoryViewerOpen || !currentStory) return;

    setProgress(0);
    setHasLikedStory(false);

    if (timerRef.current) clearInterval(timerRef.current);

    const DURATION = 5000; // 5 seconds per story
    const INTERVAL = 50;
    const step = (INTERVAL / DURATION) * 100;

    timerRef.current = setInterval(() => {
      if (!isPaused) {
        setProgress(prev => {
          if (prev >= 100) {
            handleNext();
            return 0;
          }
          return prev + step;
        });
      }
    }, INTERVAL);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isStoryViewerOpen, activeStoryIndex, isPaused]);

  if (!isStoryViewerOpen || !currentStory) return null;

  const handleNext = () => {
    if (activeStoryIndex < stories.length - 1) {
      openStoryViewer(activeStoryIndex + 1);
    } else {
      closeStoryViewer();
    }
  };

  const handlePrev = () => {
    if (activeStoryIndex > 0) {
      openStoryViewer(activeStoryIndex - 1);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !currentUser) return;

    await sendMessage(currentStory.userId, `Replied to your story: "${replyText.trim()}"`);
    setReplyText('');
    addFlash('Reply sent as direct message! 💬', 'success');
  };

  const toggleStoryLike = () => {
    setHasLikedStory(!hasLikedStory);
    if (!hasLikedStory && currentUser) {
      sendMessage(currentStory.userId, `Liked your story ❤️`);
      addFlash('Sent reaction to story!', 'success');
    }
  };

  return (
    <div
      id="story-viewer-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md"
      onClick={closeStoryViewer}
    >
      {/* Container sizing matches mobile screen proportion */}
      <div
        className="relative w-full max-w-md h-[88vh] max-h-[780px] bg-neutral-900 rounded-3xl overflow-hidden shadow-2xl flex flex-col justify-between select-none border border-neutral-800"
        onClick={e => e.stopPropagation()}
        onMouseDown={() => setIsPaused(true)}
        onMouseUp={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
      >
        {/* Progress bars header */}
        <div className="absolute top-0 inset-x-0 z-20 p-4 bg-gradient-to-b from-black/80 via-black/40 to-transparent">
          <div className="flex items-center gap-1.5 mb-3">
            {stories.map((s, idx) => (
              <div
                key={s.id}
                className="flex-1 h-1 rounded-full bg-white/30 overflow-hidden"
              >
                <div
                  className="h-full bg-white transition-all duration-75"
                  style={{
                    width:
                      idx < activeStoryIndex
                        ? '100%'
                        : idx === activeStoryIndex
                        ? `${progress}%`
                        : '0%'
                  }}
                />
              </div>
            ))}
          </div>

          {/* User info & close */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <img
                src={currentStory.user.avatar}
                alt={currentStory.user.name}
                className="w-9 h-9 rounded-full object-cover border-2 border-white/80"
              />
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-bold text-white leading-none">
                    {currentStory.user.name}
                  </span>
                  {currentStory.tag && (
                    <span className="text-[10px] font-semibold bg-indigo-500/80 text-white px-2 py-0.5 rounded-full">
                      {currentStory.tag}
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-white/70">
                  {new Date(currentStory.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>

            <button
              onClick={closeStoryViewer}
              className="p-1.5 rounded-full bg-black/40 hover:bg-black/60 text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Media Background & Story Text Body */}
        <div className="relative flex-1 w-full h-full flex items-center justify-center overflow-hidden">
          {currentStory.mediaUrl ? (
            <img
              src={currentStory.mediaUrl}
              alt="Story media"
              className="w-full h-full object-cover"
            />
          ) : (
            <div
              className={`w-full h-full bg-gradient-to-br ${currentStory.backgroundGradient || 'from-indigo-600 to-purple-800'} flex items-center justify-center p-8`}
            />
          )}

          {/* Overlay gradient for legibility */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />

          {/* Story Text */}
          {currentStory.text && (
            <div className="absolute inset-x-6 bottom-24 text-center z-10">
              <p className="text-white text-lg sm:text-xl font-semibold leading-snug drop-shadow-md bg-black/30 backdrop-blur-xs p-4 rounded-2xl border border-white/10">
                {currentStory.text}
              </p>
            </div>
          )}

          {/* Left / Right Nav tap regions */}
          <div
            className="absolute inset-y-0 left-0 w-1/3 z-10 cursor-pointer flex items-center justify-start pl-2 opacity-0 hover:opacity-80 transition-opacity"
            onClick={handlePrev}
          >
            <ChevronLeft className="w-8 h-8 text-white drop-shadow-md" />
          </div>
          <div
            className="absolute inset-y-0 right-0 w-1/3 z-10 cursor-pointer flex items-center justify-end pr-2 opacity-0 hover:opacity-80 transition-opacity"
            onClick={handleNext}
          >
            <ChevronRight className="w-8 h-8 text-white drop-shadow-md" />
          </div>
        </div>

        {/* Story Bottom Reply Controls */}
        <div className="relative z-20 p-4 bg-gradient-to-t from-black via-black/70 to-transparent">
          <div className="flex items-center justify-between text-xs text-white/70 mb-2 px-1">
            <div className="flex items-center gap-1">
              <Eye className="w-3.5 h-3.5" />
              <span>{currentStory.seenBy?.length || 1} views</span>
            </div>
            <span className="italic">Hold screen to pause</span>
          </div>

          <form onSubmit={handleSendReply} className="flex items-center gap-2">
            <input
              type="text"
              placeholder={`Reply to @${currentStory.user.username}...`}
              value={replyText}
              onChange={e => setReplyText(e.target.value)}
              className="flex-1 bg-white/15 border border-white/20 rounded-full px-4 py-2.5 text-sm text-white placeholder-white/60 focus:outline-hidden focus:ring-2 focus:ring-white/50"
            />
            <button
              type="button"
              onClick={toggleStoryLike}
              className={`p-2.5 rounded-full border border-white/20 transition-transform active:scale-90 ${
                hasLikedStory ? 'bg-rose-600 text-white' : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <Heart className={`w-5 h-5 ${hasLikedStory ? 'fill-current' : ''}`} />
            </button>
            <button
              type="submit"
              disabled={!replyText.trim()}
              className="p-2.5 rounded-full bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-40 transition-colors"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
