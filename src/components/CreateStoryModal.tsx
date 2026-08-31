import React, { useState } from 'react';
import { useSocial } from '../context/SocialContext';
import { X, Image as ImageIcon, Palette, Sparkles, Send } from 'lucide-react';

const GRADIENTS = [
  'from-indigo-600 via-purple-600 to-pink-500',
  'from-amber-500 via-orange-600 to-rose-600',
  'from-emerald-500 via-teal-600 to-cyan-700',
  'from-violet-600 via-indigo-600 to-purple-800',
  'from-rose-500 via-pink-600 to-purple-600',
  'from-slate-900 via-indigo-950 to-neutral-900'
];

const PRESET_TAGS = ['Moment', 'Coding', 'Design', 'Life', 'BehindTheScenes', 'Announcement'];

export const CreateStoryModal: React.FC = () => {
  const { isCreateStoryOpen, setIsCreateStoryOpen, createStory, isLoading } = useSocial();

  const [text, setText] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [selectedGradient, setSelectedGradient] = useState(GRADIENTS[0]);
  const [selectedTag, setSelectedTag] = useState('Moment');
  const [isPhotoTab, setIsPhotoTab] = useState(false);

  if (!isCreateStoryOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() && !mediaUrl.trim()) return;

    await createStory(
      mediaUrl.trim() || undefined,
      isPhotoTab && mediaUrl ? undefined : selectedGradient,
      text.trim() || undefined,
      selectedTag
    );

    setText('');
    setMediaUrl('');
  };

  return (
    <div
      id="create-story-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
      onClick={() => setIsCreateStoryOpen(false)}
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-neutral-900 rounded-3xl overflow-hidden shadow-2xl border border-neutral-200 dark:border-neutral-800"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="font-bold text-neutral-900 dark:text-neutral-100 text-lg">
              Create 24h Story
            </h3>
          </div>
          <button
            onClick={() => setIsCreateStoryOpen(false)}
            className="p-1.5 rounded-full text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Story Live Preview Box */}
        <div className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <button
              type="button"
              onClick={() => setIsPhotoTab(false)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                !isPhotoTab
                  ? 'bg-indigo-600 text-white'
                  : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
              }`}
            >
              <Palette className="w-3.5 h-3.5" />
              Gradient Card
            </button>
            <button
              type="button"
              onClick={() => setIsPhotoTab(true)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                isPhotoTab
                  ? 'bg-indigo-600 text-white'
                  : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              Photo Story
            </button>
          </div>

          {/* Interactive Preview Canvas */}
          <div
            className={`w-full h-56 rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden transition-all shadow-inner ${
              isPhotoTab && mediaUrl
                ? 'bg-cover bg-center'
                : `bg-gradient-to-br ${selectedGradient}`
            }`}
            style={isPhotoTab && mediaUrl ? { backgroundImage: `url(${mediaUrl})` } : {}}
          >
            {isPhotoTab && mediaUrl && <div className="absolute inset-0 bg-black/40" />}

            <div className="relative z-10 flex justify-between items-center">
              <span className="text-xs font-bold text-white/90 bg-black/30 px-2.5 py-1 rounded-full backdrop-blur-xs">
                #{selectedTag}
              </span>
              <span className="text-[11px] text-white/80 font-mono">Live Preview</span>
            </div>

            <div className="relative z-10 text-center my-auto">
              <p className="text-white font-semibold text-lg drop-shadow-md">
                {text || 'Type your message below...'}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                Story Text / Caption
              </label>
              <textarea
                rows={2}
                maxLength={140}
                placeholder="What's happening right now? (Max 140 chars)"
                value={text}
                onChange={e => setText(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {isPhotoTab ? (
              <div>
                <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                  Image URL
                </label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/photo-..."
                  value={mediaUrl}
                  onChange={e => setMediaUrl(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                  Choose Atmosphere Gradient
                </label>
                <div className="flex items-center gap-2 overflow-x-auto py-1">
                  {GRADIENTS.map((g, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setSelectedGradient(g)}
                      className={`w-9 h-9 rounded-xl flex-shrink-0 bg-gradient-to-br ${g} transition-transform ${
                        selectedGradient === g ? 'ring-2 ring-indigo-500 ring-offset-2 scale-110' : 'opacity-80 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Tag Selection */}
            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                Sticker Badge
              </label>
              <div className="flex flex-wrap gap-1.5">
                {PRESET_TAGS.map(t => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setSelectedTag(t)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                      selectedTag === t
                        ? 'bg-indigo-600 text-white'
                        : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                    }`}
                  >
                    #{t}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-neutral-200 dark:border-neutral-800">
              <button
                type="button"
                onClick={() => setIsCreateStoryOpen(false)}
                className="px-4 py-2.5 rounded-xl text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-sm font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={(!text.trim() && !mediaUrl.trim()) || isLoading}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-md shadow-indigo-500/20 disabled:opacity-50 transition-all"
              >
                <Send className="w-4 h-4" />
                Share Story (24h)
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
