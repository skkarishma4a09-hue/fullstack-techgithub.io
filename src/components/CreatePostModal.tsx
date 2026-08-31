import React, { useState } from 'react';
import { useSocial } from '../context/SocialContext';
import { PRESET_IMAGES } from '../data/mockData';
import {
  X,
  Image as ImageIcon,
  Hash,
  Smile,
  Sparkles,
  BarChart2,
  Code2,
  Mic,
  Plus,
  Trash2,
  Send,
  Loader2,
  Check
} from 'lucide-react';

interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type TabType = 'standard' | 'poll' | 'code' | 'audio' | 'ai';

export const CreatePostModal: React.FC<CreatePostModalProps> = ({ isOpen, onClose }) => {
  const { currentUser, createPost, generatePostWithAI, isLoading, addFlash } = useSocial();

  const [activeTab, setActiveTab] = useState<TabType>('standard');
  const [content, setContent] = useState('');
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [customImageUrl, setCustomImageUrl] = useState('');
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  // Poll state
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState<string[]>(['', '']);

  // Code state
  const [codeSnippet, setCodeSnippet] = useState('');
  const [codeLanguage, setCodeLanguage] = useState('typescript');
  const [codeTitle, setCodeTitle] = useState('');

  // Audio state
  const [audioDuration, setAudioDuration] = useState(25);
  const [audioTitle, setAudioTitle] = useState('');

  // AI Prompt Copilot state
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiTone, setAiTone] = useState('tech-visionary');
  const [isAiGenerating, setIsAiGenerating] = useState(false);

  if (!isOpen) return null;

  const quickEmojis = ['🚀', '✨', '💡', '🔥', '☕️', '🎨', '💻', '🧠', '❤️', '🙌', '🎉', '📊'];

  const handleAddTag = () => {
    if (tagInput.trim()) {
      const clean = tagInput.replace(/[^a-zA-Z0-9_]/g, '').toLowerCase();
      if (clean && !tags.includes(clean)) {
        setTags([...tags, clean]);
      }
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  const handleAddPollOption = () => {
    if (pollOptions.length < 4) {
      setPollOptions([...pollOptions, '']);
    }
  };

  const handleRemovePollOption = (index: number) => {
    if (pollOptions.length > 2) {
      setPollOptions(pollOptions.filter((_, i) => i !== index));
    }
  };

  const handleUpdatePollOption = (index: number, val: string) => {
    const updated = [...pollOptions];
    updated[index] = val;
    setPollOptions(updated);
  };

  // AI Copilot Generator
  const handleGenerateAI = async () => {
    if (!aiPrompt.trim()) return;
    setIsAiGenerating(true);
    const result = await generatePostWithAI(aiPrompt, aiTone);
    setIsAiGenerating(false);
    if (result) {
      setContent(result);
      setActiveTab('standard');
      addFlash('Post drafted by AI Copilot! Feel free to edit ✨', 'success');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !customImageUrl && !selectedImage && activeTab === 'standard') {
      return;
    }

    const imgToUse = customImageUrl.trim() || selectedImage || undefined;

    let extras: any = {};
    if (activeTab === 'poll' && pollQuestion.trim() && pollOptions.filter(o => o.trim()).length >= 2) {
      extras.poll = {
        question: pollQuestion.trim(),
        options: pollOptions.filter(o => o.trim())
      };
    } else if (activeTab === 'code' && codeSnippet.trim()) {
      extras.codeSnippet = {
        code: codeSnippet.trim(),
        language: codeLanguage,
        title: codeTitle.trim() || `snippet.${codeLanguage}`
      };
    } else if (activeTab === 'audio') {
      extras.audioNote = {
        duration: audioDuration,
        title: audioTitle.trim() || 'Voice Memo Note',
        waveform: [25, 60, 45, 80, 95, 30, 70, 85, 40, 90, 60, 35, 75, 95, 50, 65, 80, 45, 90, 30]
      };
    }

    const success = await createPost(content, imgToUse, tags, extras);
    if (success) {
      setContent('');
      setSelectedImage('');
      setCustomImageUrl('');
      setTags([]);
      setPollQuestion('');
      setPollOptions(['', '']);
      setCodeSnippet('');
      onClose();
    }
  };

  return (
    <div
      id="create-post-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-neutral-900 rounded-3xl max-w-xl w-full border border-neutral-200 dark:border-neutral-800 shadow-2xl overflow-hidden my-6"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <h2 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
              Create New Post
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Media / Feature Type Tabs */}
        <div className="px-6 pt-3 flex items-center gap-1.5 overflow-x-auto border-b border-neutral-100 dark:border-neutral-800/80 pb-2">
          {[
            { id: 'standard', label: 'Post / Image', icon: ImageIcon },
            { id: 'poll', label: 'Poll', icon: BarChart2 },
            { id: 'code', label: 'Code Snippet', icon: Code2 },
            { id: 'audio', label: 'Voice Note', icon: Mic },
            { id: 'ai', label: 'AI Copilot', icon: Sparkles }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Body Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* User Info Header */}
          {currentUser && (
            <div className="flex items-center gap-3">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-10 h-10 rounded-full object-cover ring-2 ring-indigo-500/30"
              />
              <div>
                <p className="text-xs font-bold text-neutral-900 dark:text-neutral-100">{currentUser.name}</p>
                <p className="text-[11px] text-neutral-400">Posting to public community feed</p>
              </div>
            </div>
          )}

          {/* AI Copilot Tab View */}
          {activeTab === 'ai' ? (
            <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/80 space-y-3">
              <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300 font-bold text-sm">
                <Sparkles className="w-4 h-4 text-indigo-500" />
                Gemini 2.5 Post Copilot
              </div>
              <p className="text-xs text-indigo-600 dark:text-indigo-400">
                Enter any topic, architecture design, or announcement and let AI craft an engaging post for you!
              </p>
              <textarea
                rows={2}
                placeholder="E.g., Released zero-downtime WebSocket streaming for our Express backend..."
                value={aiPrompt}
                onChange={e => setAiPrompt(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-indigo-200 dark:border-indigo-800 text-sm text-neutral-900 dark:text-neutral-100 focus:ring-2 focus:ring-indigo-500"
              />
              <div className="flex items-center justify-between gap-2">
                <select
                  value={aiTone}
                  onChange={e => setAiTone(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-white dark:bg-neutral-900 border border-indigo-200 dark:border-indigo-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300"
                >
                  <option value="tech-visionary">Tech Visionary</option>
                  <option value="storytelling">Inspiring Story</option>
                  <option value="witty-punchy">Witty &amp; Punchy</option>
                  <option value="educational">Educational / Tutorial</option>
                </select>
                <button
                  type="button"
                  onClick={handleGenerateAI}
                  disabled={!aiPrompt.trim() || isAiGenerating}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm disabled:opacity-50 transition-all"
                >
                  {isAiGenerating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  Generate Draft
                </button>
              </div>
            </div>
          ) : null}

          {/* Main Textarea */}
          <textarea
            rows={4}
            placeholder={
              activeTab === 'poll'
                ? 'Introduce your poll or question...'
                : activeTab === 'code'
                ? 'Explain what this code snippet does...'
                : activeTab === 'audio'
                ? 'Add notes about this voice recording...'
                : 'What are you building or thinking about today? Use #tags and @mentions!'
            }
            value={content}
            onChange={e => setContent(e.target.value)}
            className="w-full px-4 py-3 rounded-2xl bg-neutral-50 dark:bg-neutral-800/80 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 text-sm placeholder-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
          />

          {/* Poll Options Fields */}
          {activeTab === 'poll' && (
            <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700 space-y-2.5">
              <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300">
                Poll Question &amp; Choices
              </label>
              <input
                type="text"
                placeholder="Ask a community question..."
                value={pollQuestion}
                onChange={e => setPollQuestion(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-xs font-semibold text-neutral-900 dark:text-neutral-100"
              />

              {pollOptions.map((opt, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder={`Option ${i + 1}`}
                    value={opt}
                    onChange={e => handleUpdatePollOption(i, e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-xs text-neutral-900 dark:text-neutral-100"
                  />
                  {pollOptions.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemovePollOption(i)}
                      className="p-1.5 text-neutral-400 hover:text-rose-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}

              {pollOptions.length < 4 && (
                <button
                  type="button"
                  onClick={handleAddPollOption}
                  className="flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline pt-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Choice
                </button>
              )}
            </div>
          )}

          {/* Code Snippet Inputs */}
          {activeTab === 'code' && (
            <div className="p-4 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-2.5 text-neutral-200 font-mono text-xs">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="File name (e.g. server.ts)"
                  value={codeTitle}
                  onChange={e => setCodeTitle(e.target.value)}
                  className="flex-1 px-3 py-1.5 rounded-lg bg-neutral-800 border border-neutral-700 text-xs text-neutral-100"
                />
                <select
                  value={codeLanguage}
                  onChange={e => setCodeLanguage(e.target.value)}
                  className="px-3 py-1.5 rounded-lg bg-neutral-800 border border-neutral-700 text-xs text-neutral-100 font-sans font-bold"
                >
                  <option value="typescript">TypeScript</option>
                  <option value="javascript">JavaScript</option>
                  <option value="python">Python</option>
                  <option value="rust">Rust</option>
                  <option value="sql">SQL</option>
                  <option value="css">CSS / Tailwind</option>
                </select>
              </div>
              <textarea
                rows={5}
                placeholder="Paste code snippet here..."
                value={codeSnippet}
                onChange={e => setCodeSnippet(e.target.value)}
                className="w-full p-3 rounded-lg bg-[#0b0f17] border border-neutral-800 text-xs text-indigo-200 focus:ring-1 focus:ring-indigo-500 font-mono leading-relaxed"
              />
            </div>
          )}

          {/* Voice Note Simulator */}
          {activeTab === 'audio' && (
            <div className="p-4 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/60 space-y-2">
              <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300">
                Voice Note Title
              </label>
              <input
                type="text"
                placeholder="e.g., Morning Thoughts &amp; Design Architecture"
                value={audioTitle}
                onChange={e => setAudioTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-xs text-neutral-900 dark:text-neutral-100"
              />
              <div className="flex items-center justify-between text-xs text-neutral-500 pt-1">
                <span>Synthetic Audio Waveform: 25 seconds</span>
                <span className="text-indigo-600 dark:text-indigo-400 font-semibold">Ready to attach 🎙️</span>
              </div>
            </div>
          )}

          {/* Preset Images Drawer */}
          {showImagePicker && (
            <div className="space-y-2 pt-2 border-t border-neutral-100 dark:border-neutral-800">
              <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300">
                Choose Sample Photography or Paste Custom URL
              </label>
              <div className="grid grid-cols-4 gap-2">
                {PRESET_IMAGES.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setSelectedImage(img.url);
                      setCustomImageUrl('');
                    }}
                    className={`relative rounded-xl overflow-hidden aspect-video border-2 transition-all ${
                      selectedImage === img.url ? 'border-indigo-600 scale-95 shadow-md' : 'border-transparent opacity-80 hover:opacity-100'
                    }`}
                  >
                    <img src={img.url} alt={img.label} className="w-full h-full object-cover" />
                    <span className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[9px] py-0.5 truncate text-center">
                      {img.label}
                    </span>
                  </button>
                ))}
              </div>
              <input
                type="url"
                placeholder="Or paste any custom image URL (https://...)"
                value={customImageUrl}
                onChange={e => {
                  setCustomImageUrl(e.target.value);
                  setSelectedImage('');
                }}
                className="w-full px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-xs text-neutral-900 dark:text-neutral-100"
              />
            </div>
          )}

          {/* Hashtags row */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Hash className="w-4 h-4 text-neutral-400" />
              <input
                type="text"
                placeholder="Add tags (press Enter)..."
                value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                className="flex-1 px-3 py-1.5 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-xs text-neutral-900 dark:text-neutral-100"
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="px-3 py-1.5 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 text-xs font-semibold rounded-xl text-neutral-700 dark:text-neutral-300"
              >
                Add
              </button>
            </div>

            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {tags.map(tag => (
                  <span
                    key={tag}
                    className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400"
                  >
                    #{tag}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="hover:text-rose-500 ml-0.5"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Footer Controls */}
          <div className="flex items-center justify-between pt-4 border-t border-neutral-200 dark:border-neutral-800">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setShowImagePicker(!showImagePicker)}
                className={`p-2 rounded-xl text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors ${
                  showImagePicker || selectedImage || customImageUrl ? 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950' : ''
                }`}
                title="Add Image"
              >
                <ImageIcon className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                className="p-2 rounded-xl text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                title="Emojis"
              >
                <Smile className="w-5 h-5" />
              </button>
            </div>

            {showEmojiPicker && (
              <div className="flex items-center gap-1 bg-white dark:bg-neutral-800 p-1.5 rounded-2xl border border-neutral-200 dark:border-neutral-700 shadow-md">
                {quickEmojis.map(emoji => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => {
                      setContent(prev => prev + emoji);
                      setShowEmojiPicker(false);
                    }}
                    className="p-1 text-base hover:scale-125 transition-transform"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading || (!content.trim() && !customImageUrl && !selectedImage && activeTab === 'standard')}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-500/20 disabled:opacity-40 transition-all"
              >
                <Send className="w-4 h-4" />
                Publish Post
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
