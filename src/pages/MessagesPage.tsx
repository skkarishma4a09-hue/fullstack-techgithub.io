import React, { useState, useEffect, useRef } from 'react';
import { useSocial } from '../context/SocialContext';
import {
  Send,
  Search,
  Mic,
  Image as ImageIcon,
  CheckCheck,
  Phone,
  Video,
  Info,
  Sparkles,
  Smile,
  Circle,
  Play,
  Square
} from 'lucide-react';

export const MessagesPage: React.FC = () => {
  const {
    currentUser,
    users,
    conversations,
    messagesMap,
    activeConversationId,
    setActiveConversationId,
    sendMessage,
    navigateTo,
    addFlash
  } = useSocial();

  const [inputMessage, setInputMessage] = useState('');
  const [searchContact, setSearchContact] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [mediaAttachmentUrl, setMediaAttachmentUrl] = useState('');
  const [showMediaInput, setShowMediaInput] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recordingTimerRef = useRef<any>(null);

  // Auto-select first conversation if none selected
  useEffect(() => {
    if (!activeConversationId && conversations.length > 0) {
      setActiveConversationId(conversations[0].id);
    }
  }, [conversations, activeConversationId, setActiveConversationId]);

  // Scroll to bottom on message change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConversationId, messagesMap]);

  // Voice recording simulation timer
  useEffect(() => {
    if (isRecording) {
      setRecordSeconds(0);
      recordingTimerRef.current = setInterval(() => {
        setRecordSeconds(s => s + 1);
      }, 1000);
    } else {
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
    }
    return () => {
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
    };
  }, [isRecording]);

  if (!currentUser) {
    return (
      <div className="p-8 text-center bg-white dark:bg-neutral-900 rounded-3xl border border-neutral-200 dark:border-neutral-800 my-6">
        <h3 className="text-xl font-bold text-neutral-900 dark:text-neutral-100 mb-2">
          Direct Messages
        </h3>
        <p className="text-neutral-500 dark:text-neutral-400 mb-4">
          Please sign in to connect and chat with creators in real time.
        </p>
        <button
          onClick={() => navigateTo('login')}
          className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
        >
          Sign In
        </button>
      </div>
    );
  }

  // Find active conversation participant
  const activeConversation = conversations.find(c => c.id === activeConversationId);
  const activeParticipant = activeConversation
    ? activeConversation.participant
    : users.find(u => u.id === 'user-2') || users[1];

  const activeMessages = activeConversationId ? messagesMap[activeConversationId] || [] : [];

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!activeParticipant) return;

    if (isRecording) {
      setIsRecording(false);
      await sendMessage(activeParticipant.id, `🎙️ Voice message (${recordSeconds}s)`, {
        isVoice: true,
        audioDuration: recordSeconds || 5
      });
      return;
    }

    if (!inputMessage.trim() && !mediaAttachmentUrl.trim()) return;

    await sendMessage(activeParticipant.id, inputMessage.trim(), {
      mediaUrl: mediaAttachmentUrl.trim() || undefined
    });

    setInputMessage('');
    setMediaAttachmentUrl('');
    setShowMediaInput(false);
  };

  const filteredConversations = conversations.filter(c =>
    c.participant.name.toLowerCase().includes(searchContact.toLowerCase()) ||
    c.participant.username.toLowerCase().includes(searchContact.toLowerCase())
  );

  return (
    <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl overflow-hidden shadow-xs h-[calc(100vh-140px)] min-h-[580px] flex">
      {/* Left Conversations Sidebar */}
      <div className="w-full sm:w-80 md:w-96 border-r border-neutral-200 dark:border-neutral-800 flex flex-col flex-shrink-0">
        {/* Header & Search */}
        <div className="p-4 border-b border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xl font-bold text-neutral-900 dark:text-neutral-100">
              Messages
            </h2>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
              {conversations.length} Active
            </span>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search chats & creators..."
              value={searchContact}
              onChange={e => setSearchContact(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm bg-neutral-50 dark:bg-neutral-800/80 border border-neutral-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto divide-y divide-neutral-100 dark:divide-neutral-800/60">
          {filteredConversations.length === 0 ? (
            <div className="p-8 text-center text-neutral-400 text-sm">
              No conversations found.
            </div>
          ) : (
            filteredConversations.map(conv => {
              const isActive = conv.id === activeConversationId;
              return (
                <button
                  key={conv.id}
                  id={`conv-item-${conv.id}`}
                  onClick={() => setActiveConversationId(conv.id)}
                  className={`w-full p-4 flex items-center gap-3 text-left transition-colors ${
                    isActive
                      ? 'bg-indigo-50/70 dark:bg-indigo-950/40 border-l-4 border-indigo-600'
                      : 'hover:bg-neutral-50 dark:hover:bg-neutral-800/40'
                  }`}
                >
                  <div className="relative flex-shrink-0">
                    <img
                      src={conv.participant.avatar}
                      alt={conv.participant.name}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                    {conv.participant.isOnline && (
                      <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white dark:border-neutral-900" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <h4 className="text-sm font-bold text-neutral-900 dark:text-neutral-100 truncate">
                        {conv.participant.name}
                      </h4>
                      <span className="text-[11px] text-neutral-400 flex-shrink-0">
                        {new Date(conv.lastMessageTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                      {conv.lastMessage}
                    </p>
                  </div>

                  {conv.unreadCount > 0 && (
                    <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[11px] font-bold flex items-center justify-center flex-shrink-0">
                      {conv.unreadCount}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Right Active Chat Workspace */}
      <div className="hidden sm:flex flex-1 flex-col h-full bg-neutral-50/50 dark:bg-neutral-900/50">
        {activeParticipant ? (
          <>
            {/* Top Chat Header */}
            <div className="px-6 py-3.5 bg-white dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
              <div
                className="flex items-center gap-3 cursor-pointer"
                onClick={() => navigateTo('profile', { userId: activeParticipant.id })}
              >
                <div className="relative">
                  <img
                    src={activeParticipant.avatar}
                    alt={activeParticipant.name}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  {activeParticipant.isOnline && (
                    <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white dark:border-neutral-900" />
                  )}
                </div>
                <div>
                  <h3 className="font-bold text-neutral-900 dark:text-neutral-100 text-sm">
                    {activeParticipant.name}
                  </h3>
                  <p className="text-xs text-neutral-400">
                    {activeParticipant.isOnline ? 'Online now' : `@${activeParticipant.username}`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-neutral-500">
                <button
                  onClick={() => addFlash('Audio call feature is in preview mode 📞', 'info')}
                  className="p-2 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800"
                >
                  <Phone className="w-4 h-4" />
                </button>
                <button
                  onClick={() => addFlash('Video rooms preview connecting... 📹', 'info')}
                  className="p-2 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800"
                >
                  <Video className="w-4 h-4" />
                </button>
                <button
                  onClick={() => navigateTo('profile', { userId: activeParticipant.id })}
                  className="p-2 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800"
                >
                  <Info className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Chat Messages List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {/* Creator Intro Banner */}
              <div className="text-center py-6 border-b border-neutral-200/60 dark:border-neutral-800/60 mb-6">
                <img
                  src={activeParticipant.avatar}
                  alt={activeParticipant.name}
                  className="w-16 h-16 rounded-full mx-auto mb-2 object-cover border-2 border-indigo-500 shadow-md"
                />
                <h4 className="font-bold text-neutral-900 dark:text-neutral-100">
                  {activeParticipant.name}
                </h4>
                <p className="text-xs text-neutral-500 max-w-sm mx-auto mt-1">
                  {activeParticipant.bio}
                </p>
                <span className="inline-block mt-2 text-[11px] font-medium bg-neutral-100 dark:bg-neutral-800 px-3 py-1 rounded-full text-neutral-600 dark:text-neutral-400">
                  End-to-End Encrypted Instant Direct Messaging
                </span>
              </div>

              {activeMessages.map((msg) => {
                const isMine = msg.senderId === currentUser.id;

                return (
                  <div
                    key={msg.id}
                    className={`flex items-end gap-2 ${isMine ? 'justify-end' : 'justify-start'}`}
                  >
                    {!isMine && (
                      <img
                        src={activeParticipant.avatar}
                        alt="avatar"
                        className="w-7 h-7 rounded-full object-cover flex-shrink-0"
                      />
                    )}

                    <div
                      className={`max-w-md rounded-2xl px-4 py-2.5 text-sm shadow-xs ${
                        isMine
                          ? 'bg-indigo-600 text-white rounded-br-xs'
                          : 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 border border-neutral-200/80 dark:border-neutral-700/80 rounded-bl-xs'
                      }`}
                    >
                      {msg.mediaUrl && (
                        <img
                          src={msg.mediaUrl}
                          alt="Attachment"
                          className="rounded-xl mb-2 max-h-48 w-full object-cover"
                        />
                      )}

                      {msg.isVoice ? (
                        <div className="flex items-center gap-2 py-1 font-medium">
                          <Mic className="w-4 h-4 text-rose-300 animate-pulse" />
                          <span>Voice message ({msg.audioDuration || 5}s)</span>
                        </div>
                      ) : (
                        <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                      )}

                      <div
                        className={`flex items-center justify-end gap-1 text-[10px] mt-1 ${
                          isMine ? 'text-indigo-200' : 'text-neutral-400'
                        }`}
                      >
                        <span>
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        {isMine && <CheckCheck className="w-3 h-3 text-indigo-200" />}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick AI Response Suggestions */}
            <div className="px-6 py-2 bg-white dark:bg-neutral-900 border-t border-neutral-100 dark:border-neutral-800/80 flex items-center gap-2 overflow-x-auto">
              <span className="text-[11px] font-semibold text-neutral-400 flex items-center gap-1 flex-shrink-0">
                <Sparkles className="w-3 h-3 text-indigo-500" /> AI Suggestions:
              </span>
              {[
                'Love this design direction! 🎨',
                'Let’s schedule a review call 📆',
                'Sent you the repo link! 🚀'
              ].map((s, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setInputMessage(s)}
                  className="text-xs px-2.5 py-1 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 hover:text-indigo-600 transition-colors whitespace-nowrap"
                >
                  {s}
                </button>
              ))}
            </div>

            {/* Attachment URL popover */}
            {showMediaInput && (
              <div className="px-6 py-2 bg-neutral-100 dark:bg-neutral-800 border-t border-neutral-200 dark:border-neutral-700 flex items-center gap-2">
                <input
                  type="url"
                  placeholder="Paste image URL (https://images.unsplash.com/...)"
                  value={mediaAttachmentUrl}
                  onChange={e => setMediaAttachmentUrl(e.target.value)}
                  className="flex-1 px-3 py-1.5 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-600 text-xs text-neutral-900 dark:text-neutral-100"
                />
                <button
                  onClick={() => setShowMediaInput(false)}
                  className="text-xs font-semibold text-neutral-500 hover:text-neutral-700"
                >
                  Close
                </button>
              </div>
            )}

            {/* Bottom Message Input Bar */}
            <div className="p-4 bg-white dark:bg-neutral-900 border-t border-neutral-200 dark:border-neutral-800">
              <form onSubmit={handleSend} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowMediaInput(!showMediaInput)}
                  className={`p-2.5 rounded-xl transition-colors ${
                    showMediaInput || mediaAttachmentUrl
                      ? 'bg-indigo-100 dark:bg-indigo-900/60 text-indigo-600'
                      : 'hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-500'
                  }`}
                  title="Attach Photo"
                >
                  <ImageIcon className="w-5 h-5" />
                </button>

                {isRecording ? (
                  <div className="flex-1 flex items-center justify-between px-4 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-ping" />
                      <span className="font-semibold text-sm">Recording Voice Note... ({recordSeconds}s)</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsRecording(false)}
                      className="text-xs font-bold text-neutral-500 hover:text-neutral-700"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <input
                    type="text"
                    placeholder={`Message @${activeParticipant.username}...`}
                    value={inputMessage}
                    onChange={e => setInputMessage(e.target.value)}
                    className="flex-1 px-4 py-2.5 bg-neutral-100 dark:bg-neutral-800 rounded-xl text-sm text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                )}

                <button
                  type="button"
                  onClick={() => setIsRecording(!isRecording)}
                  className={`p-2.5 rounded-xl transition-colors ${
                    isRecording
                      ? 'bg-rose-600 text-white animate-pulse'
                      : 'hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-500'
                  }`}
                  title="Record Voice Note"
                >
                  <Mic className="w-5 h-5" />
                </button>

                <button
                  type="submit"
                  disabled={!inputMessage.trim() && !mediaAttachmentUrl.trim() && !isRecording}
                  className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white transition-colors"
                >
                  <Send className="w-5 h-5" />
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-neutral-400">
            <Smile className="w-12 h-12 mb-3 text-indigo-400" />
            <h3 className="text-lg font-bold text-neutral-800 dark:text-neutral-200">
              Select a Conversation
            </h3>
            <p className="text-sm mt-1">
              Choose a contact from the left list to start messaging.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
