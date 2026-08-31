import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import {
  User,
  Post,
  Comment,
  Notification,
  Trend,
  PageType,
  Story,
  Conversation,
  ChatMessage,
  ReactionType,
  CreatorStats,
  Poll
} from '../types';
import {
  INITIAL_USERS,
  INITIAL_STORIES,
  INITIAL_POSTS,
  INITIAL_COMMENTS,
  INITIAL_CONVERSATIONS,
  INITIAL_MESSAGES,
  INITIAL_NOTIFICATIONS,
  INITIAL_CREATOR_STATS,
  INITIAL_TRENDS
} from '../data/mockData';

interface FlashMessage {
  id: string;
  text: string;
  type: 'success' | 'error' | 'info';
}

interface SocialContextType {
  currentUser: User | null;
  users: User[];
  posts: Post[];
  stories: Story[];
  conversations: Conversation[];
  messagesMap: Record<string, ChatMessage[]>;
  notifications: Notification[];
  bookmarks: string[];
  trends: Trend[];

  // Navigation & View State
  activePage: PageType;
  activePostId: string | null;
  activeProfileUserId: string | null;
  activeConversationId: string | null;
  activeTag: string | null;
  searchQuery: string;
  feedFilter: 'all' | 'following';
  theme: 'dark' | 'light';
  accentColor: string;

  // Modals & Drawers
  isCreatePostOpen: boolean;
  isCreateStoryOpen: boolean;
  isStoryViewerOpen: boolean;
  activeStoryIndex: number;
  isLogoutModalOpen: boolean;
  isEditProfileOpen: boolean;
  isFollowListOpen: boolean;
  followListType: 'followers' | 'following';
  followListUserId: string | null;
  flashMessages: FlashMessage[];
  isLoading: boolean;
  unreadMessagesCount: number;

  // Core Actions
  login: (emailOrUsername: string, password?: string) => Promise<boolean>;
  register: (username: string, name: string, email: string, password?: string, bio?: string, avatar?: string) => Promise<boolean>;
  logout: () => void;
  quickSwitchAccount: (username: string) => void;
  createPost: (content: string, image?: string, tags?: string[], extras?: { poll?: { question: string; options: string[] }; codeSnippet?: { language: string; code: string; title?: string }; audioNote?: { duration: number; waveform: number[]; title?: string } }) => Promise<boolean>;
  editPost: (postId: string, content: string, image?: string, tags?: string[]) => Promise<boolean>;
  deletePost: (postId: string) => Promise<boolean>;
  toggleLike: (postId: string) => Promise<void>;
  reactToPost: (postId: string, reactionType: ReactionType) => Promise<void>;
  votePoll: (postId: string, optionId: string) => Promise<void>;
  repostPost: (postId: string, quoteText?: string) => Promise<boolean>;
  toggleBookmark: (postId: string) => Promise<void>;
  addComment: (postId: string, text: string) => Promise<boolean>;
  deleteComment: (commentId: string, postId: string) => Promise<boolean>;
  toggleFollow: (userId: string) => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<boolean>;
  markNotificationsRead: (notifId?: string) => Promise<void>;

  // Stories
  openStoryViewer: (storyIndex: number) => void;
  closeStoryViewer: () => void;
  createStory: (mediaUrl?: string, backgroundGradient?: string, text?: string, tag?: string) => Promise<boolean>;
  viewStory: (storyId: string) => Promise<void>;

  // Chat & Messages
  setActiveConversationId: (id: string | null) => void;
  openChatWithUser: (userId: string) => void;
  sendMessage: (receiverId: string, text: string, options?: { mediaUrl?: string; isVoice?: boolean; audioDuration?: number }) => Promise<boolean>;

  // AI Assistant
  generatePostWithAI: (topic: string, tone?: string) => Promise<string | null>;

  // Creator Analytics
  getCreatorStats: (userId: string) => Promise<CreatorStats>;

  // Navigation & Filtering
  navigateTo: (page: PageType, options?: { postId?: string; userId?: string; tag?: string; convId?: string }) => void;
  setFeedFilter: (filter: 'all' | 'following') => void;
  setSearchQuery: (query: string) => void;
  setTag: (tag: string | null) => void;
  toggleTheme: () => void;
  setAccentColor: (color: string) => void;

  // Modal Controls
  setIsCreatePostOpen: (open: boolean) => void;
  setIsCreateStoryOpen: (open: boolean) => void;
  setIsLogoutModalOpen: (open: boolean) => void;
  setIsEditProfileOpen: (open: boolean) => void;
  openFollowListModal: (userId: string, type: 'followers' | 'following') => void;
  closeFollowListModal: () => void;
  addFlash: (text: string, type?: 'success' | 'error' | 'info') => void;
  removeFlash: (id: string) => void;

  // System & Export
  exportDatabaseData: () => void;
  resetDatabaseSeed: () => Promise<void>;

  // Helpers
  getPostById: (id: string) => Post | undefined;
  getUserById: (id: string) => User | undefined;
  getCommentsForPost: (postId: string) => Promise<Comment[]>;
}

const SocialContextRaw = createContext<SocialContextType | null>(null);

export const SocialProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem('socialconnect_user');
    if (savedUser) {
      try {
        return JSON.parse(savedUser);
      } catch {
        return INITIAL_USERS[0];
      }
    }
    return INITIAL_USERS[0];
  });

  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [posts, setPosts] = useState<Post[]>(INITIAL_POSTS);
  const [stories, setStories] = useState<Story[]>(INITIAL_STORIES);
  const [conversations, setConversations] = useState<Conversation[]>(INITIAL_CONVERSATIONS);
  const [messagesMap, setMessagesMap] = useState<Record<string, ChatMessage[]>>(INITIAL_MESSAGES);
  const [commentsMap, setCommentsMap] = useState<Record<string, Comment[]>>(INITIAL_COMMENTS);
  const [notifications, setNotifications] = useState<Notification[]>(INITIAL_NOTIFICATIONS);
  const [bookmarks, setBookmarks] = useState<string[]>(['post-2']);
  const [trends] = useState<Trend[]>(INITIAL_TRENDS);

  const [activePage, setActivePage] = useState<PageType>('feed');
  const [activePostId, setActivePostId] = useState<string | null>(null);
  const [activeProfileUserId, setActiveProfileUserId] = useState<string | null>(null);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [feedFilter, setFeedFilter] = useState<'all' | 'following'>('all');

  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    return (localStorage.getItem('socialconnect_theme') as 'dark' | 'light') || 'light';
  });
  const [accentColor, setAccentColorState] = useState<string>(() => {
    return localStorage.getItem('socialconnect_accent') || 'indigo';
  });

  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  const [isCreateStoryOpen, setIsCreateStoryOpen] = useState(false);
  const [isStoryViewerOpen, setIsStoryViewerOpen] = useState(false);
  const [activeStoryIndex, setActiveStoryIndex] = useState(0);

  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isFollowListOpen, setIsFollowListOpen] = useState(false);
  const [followListType, setFollowListType] = useState<'followers' | 'following'>('followers');
  const [followListUserId, setFollowListUserId] = useState<string | null>(null);

  const [flashMessages, setFlashMessages] = useState<FlashMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Sync theme
  useEffect(() => {
    localStorage.setItem('socialconnect_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // Sync accent
  const setAccentColor = (color: string) => {
    setAccentColorState(color);
    localStorage.setItem('socialconnect_accent', color);
  };

  // Persist user
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('socialconnect_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('socialconnect_user');
    }
  }, [currentUser]);

  const addFlash = useCallback((text: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = `flash-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setFlashMessages(prev => [...prev, { id, text, type }]);
    setTimeout(() => {
      setFlashMessages(prev => prev.filter(m => m.id !== id));
    }, 4500);
  }, []);

  const removeFlash = (id: string) => {
    setFlashMessages(prev => prev.filter(m => m.id !== id));
  };

  const setTag = (tag: string | null) => {
    setActiveTag(tag);
  };

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  const navigateTo = (page: PageType, options?: { postId?: string; userId?: string; tag?: string; convId?: string }) => {
    setActivePage(page);
    if (options?.postId) setActivePostId(options.postId);
    if (options?.userId) setActiveProfileUserId(options.userId);
    if (options?.tag) setActiveTag(options.tag);
    if (options?.convId) setActiveConversationId(options.convId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Helper getters
  const getPostById = (id: string) => posts.find(p => p.id === id);
  const getUserById = (id: string) => users.find(u => u.id === id);

  const getCommentsForPost = async (postId: string): Promise<Comment[]> => {
    if (commentsMap[postId]) return commentsMap[postId];
    try {
      const res = await fetch(`/api/posts/${postId}/comments`);
      if (res.ok) {
        const data = await res.json();
        setCommentsMap(prev => ({ ...prev, [postId]: data }));
        return data;
      }
    } catch {
      // ignore
    }
    return [];
  };

  // Unread messages count
  const unreadMessagesCount = conversations.reduce((acc, c) => acc + (c.unreadCount || 0), 0);

  // Authentication
  const login = async (emailOrUsername: string, password = 'password123'): Promise<boolean> => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emailOrUsername, password })
      });
      const data = await res.json();
      if (!res.ok) {
        addFlash(data.error || 'Login failed', 'error');
        return false;
      }

      setCurrentUser(data.user);
      addFlash(`Welcome back, @${data.user.username}!`, 'success');
      navigateTo('feed');
      return true;
    } catch {
      const search = emailOrUsername.replace('@', '').toLowerCase();
      const fallbackUser = users.find(u => u.username.toLowerCase() === search || u.email.toLowerCase() === search);
      if (fallbackUser) {
        setCurrentUser(fallbackUser);
        addFlash(`Logged in as @${fallbackUser.username}`, 'success');
        navigateTo('feed');
        return true;
      }
      addFlash('Network error during login', 'error');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (
    username: string,
    name: string,
    email: string,
    password = 'password123',
    bio?: string,
    avatar?: string
  ): Promise<boolean> => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, name, email, password, bio, avatar })
      });
      const data = await res.json();
      if (!res.ok) {
        addFlash(data.error || 'Registration failed', 'error');
        return false;
      }

      setUsers(prev => [data.user, ...prev]);
      setCurrentUser(data.user);
      addFlash(`Account @${data.user.username} created! Welcome to SocialConnect 🎉`, 'success');
      navigateTo('feed');
      return true;
    } catch {
      addFlash('Network error during registration', 'error');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setCurrentUser(null);
    setIsLogoutModalOpen(false);
    addFlash('You have logged out successfully.', 'info');
    navigateTo('feed');
  };

  const quickSwitchAccount = (username: string) => {
    const target = users.find(u => u.username.toLowerCase() === username.toLowerCase());
    if (target) {
      setCurrentUser(target);
      addFlash(`Switched active profile to @${target.username}`, 'success');
    }
  };

  // Posts
  const createPost = async (
    content: string,
    image?: string,
    tags?: string[],
    extras?: {
      poll?: { question: string; options: string[] };
      codeSnippet?: { language: string; code: string; title?: string };
      audioNote?: { duration: number; waveform: number[]; title?: string };
    }
  ): Promise<boolean> => {
    if (!currentUser) {
      addFlash('Please sign in to publish a post.', 'error');
      navigateTo('login');
      return false;
    }

    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          content,
          image,
          tags,
          poll: extras?.poll,
          codeSnippet: extras?.codeSnippet,
          audioNote: extras?.audioNote
        })
      });
      const data = await res.json();
      if (res.ok && data.post) {
        setPosts(prev => [data.post, ...prev]);
        addFlash('Your post is live on the global feed! 🚀', 'success');
        setIsCreatePostOpen(false);
        return true;
      }
    } catch {
      // Offline fallback
      let formattedPoll: Poll | undefined = undefined;
      if (extras?.poll && extras.poll.options.length >= 2) {
        formattedPoll = {
          question: extras.poll.question,
          totalVotes: 0,
          options: extras.poll.options.map((opt, i) => ({
            id: `opt-${Date.now()}-${i}`,
            text: opt,
            votes: []
          }))
        };
      }

      const fallbackPost: Post = {
        id: `post-${Date.now()}`,
        userId: currentUser.id,
        user: currentUser,
        content,
        image,
        tags: tags || [],
        likes: [],
        reactions: { like: [], love: [], fire: [], insight: [], rocket: [], laugh: [] },
        commentsCount: 0,
        repostsCount: 0,
        viewsCount: 1,
        poll: formattedPoll,
        codeSnippet: extras?.codeSnippet,
        audioNote: extras?.audioNote,
        createdAt: new Date().toISOString()
      };
      setPosts(prev => [fallbackPost, ...prev]);
      addFlash('Post published (local mode)!', 'success');
      setIsCreatePostOpen(false);
      return true;
    }
    return false;
  };

  const editPost = async (postId: string, content: string, image?: string, tags?: string[]): Promise<boolean> => {
    if (!currentUser) return false;
    try {
      const res = await fetch(`/api/posts/${postId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id, content, image, tags })
      });
      if (res.ok) {
        const data = await res.json();
        setPosts(prev => prev.map(p => (p.id === postId ? data.post : p)));
        addFlash('Post updated successfully.', 'success');
        return true;
      }
    } catch {
      setPosts(prev => prev.map(p => (p.id === postId ? { ...p, content, image, tags: tags || p.tags } : p)));
      addFlash('Post updated.', 'success');
      return true;
    }
    return false;
  };

  const deletePost = async (postId: string): Promise<boolean> => {
    if (!currentUser) return false;
    try {
      await fetch(`/api/posts/${postId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id })
      });
    } catch {
      // ignore
    }
    setPosts(prev => prev.filter(p => p.id !== postId));
    addFlash('Post has been deleted.', 'info');
    if (activePostId === postId) {
      navigateTo('feed');
    }
    return true;
  };

  const toggleLike = async (postId: string): Promise<void> => {
    if (!currentUser) {
      addFlash('Please sign in to like posts.', 'info');
      navigateTo('login');
      return;
    }

    const currentUserId = currentUser.id;
    setPosts(prev =>
      prev.map(post => {
        if (post.id === postId) {
          const hasLiked = post.likes.includes(currentUserId);
          const nextLikes = hasLiked
            ? post.likes.filter(id => id !== currentUserId)
            : [...post.likes, currentUserId];
          return { ...post, likes: nextLikes };
        }
        return post;
      })
    );

    try {
      await fetch(`/api/posts/${postId}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUserId })
      });
    } catch {
      // silent catch for optimistic UI
    }
  };

  const reactToPost = async (postId: string, reactionType: ReactionType): Promise<void> => {
    if (!currentUser) {
      addFlash('Please sign in to react.', 'info');
      navigateTo('login');
      return;
    }

    const currentUserId = currentUser.id;
    setPosts(prev =>
      prev.map(post => {
        if (post.id === postId) {
          const reactions = { ...(post.reactions || { like: [], love: [], fire: [], insight: [], rocket: [], laugh: [] }) };
          const list = reactions[reactionType] || [];
          const hasReacted = list.includes(currentUserId);
          reactions[reactionType] = hasReacted
            ? list.filter(id => id !== currentUserId)
            : [...list, currentUserId];

          const nextLikes = !hasReacted && !post.likes.includes(currentUserId)
            ? [...post.likes, currentUserId]
            : post.likes;

          return { ...post, reactions, likes: nextLikes };
        }
        return post;
      })
    );

    try {
      await fetch(`/api/posts/${postId}/react`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUserId, reactionType })
      });
    } catch {
      // optimistic
    }
  };

  const votePoll = async (postId: string, optionId: string): Promise<void> => {
    if (!currentUser) {
      addFlash('Please sign in to vote on this poll.', 'info');
      navigateTo('login');
      return;
    }

    const currentUserId = currentUser.id;
    setPosts(prev =>
      prev.map(post => {
        if (post.id === postId && post.poll) {
          const updatedOptions = post.poll.options.map(opt => {
            const clearedVotes = opt.votes.filter(uid => uid !== currentUserId);
            if (opt.id === optionId) {
              return { ...opt, votes: [...clearedVotes, currentUserId] };
            }
            return { ...opt, votes: clearedVotes };
          });
          const totalVotes = updatedOptions.reduce((acc, opt) => acc + opt.votes.length, 0);
          return { ...post, poll: { ...post.poll, options: updatedOptions, totalVotes } };
        }
        return post;
      })
    );

    addFlash('Vote recorded! 📊', 'success');

    try {
      await fetch(`/api/posts/${postId}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUserId, optionId })
      });
    } catch {
      // optimistic
    }
  };

  const repostPost = async (postId: string, quoteText?: string): Promise<boolean> => {
    if (!currentUser) {
      addFlash('Please sign in to reshare posts.', 'info');
      navigateTo('login');
      return false;
    }

    try {
      const res = await fetch(`/api/posts/${postId}/repost`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id, quoteText })
      });
      if (res.ok) {
        const data = await res.json();
        setPosts(prev => [data.post, ...prev]);
        addFlash('Post reshared to your profile! 🔄', 'success');
        return true;
      }
    } catch {
      const original = posts.find(p => p.id === postId);
      if (original) {
        const quotePost = {
          id: original.id,
          userId: original.userId,
          userName: original.user.name,
          userHandle: original.user.username,
          userAvatar: original.user.avatar,
          content: original.content,
          createdAt: original.createdAt,
          image: original.image
        };
        const newP: Post = {
          id: `post-${Date.now()}`,
          userId: currentUser.id,
          user: currentUser,
          content: quoteText || `Reshared @${original.user.username}'s post`,
          tags: original.tags,
          likes: [],
          commentsCount: 0,
          quotePost,
          createdAt: new Date().toISOString()
        };
        setPosts(prev => [newP, ...prev]);
        addFlash('Post reshared! 🔄', 'success');
        return true;
      }
    }
    return false;
  };

  const toggleBookmark = async (postId: string): Promise<void> => {
    if (!currentUser) {
      addFlash('Please sign in to save bookmarks.', 'info');
      navigateTo('login');
      return;
    }

    const isSaved = bookmarks.includes(postId);
    const next = isSaved ? bookmarks.filter(id => id !== postId) : [...bookmarks, postId];
    setBookmarks(next);
    addFlash(isSaved ? 'Removed from saved bookmarks.' : 'Post saved to your bookmarks!', 'success');

    try {
      await fetch(`/api/posts/${postId}/bookmark`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id })
      });
    } catch {
      // optimistic
    }
  };

  // Comments
  const addComment = async (postId: string, text: string): Promise<boolean> => {
    if (!currentUser) {
      addFlash('Please sign in to comment.', 'info');
      navigateTo('login');
      return false;
    }

    const newComment: Comment = {
      id: `comm-${Date.now()}`,
      postId,
      userId: currentUser.id,
      user: currentUser,
      text: text.trim(),
      likes: [],
      createdAt: new Date().toISOString()
    };

    setCommentsMap(prev => ({
      ...prev,
      [postId]: [...(prev[postId] || []), newComment]
    }));

    setPosts(prev =>
      prev.map(p => (p.id === postId ? { ...p, commentsCount: (p.commentsCount || 0) + 1 } : p))
    );

    addFlash('Comment posted! 💬', 'success');

    try {
      await fetch(`/api/posts/${postId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id, text })
      });
    } catch {
      // optimistic
    }

    return true;
  };

  const deleteComment = async (commentId: string, postId: string): Promise<boolean> => {
    if (!currentUser) return false;

    setCommentsMap(prev => ({
      ...prev,
      [postId]: (prev[postId] || []).filter(c => c.id !== commentId)
    }));

    setPosts(prev =>
      prev.map(p => (p.id === postId ? { ...p, commentsCount: Math.max(0, (p.commentsCount || 1) - 1) } : p))
    );

    addFlash('Comment deleted.', 'info');

    try {
      await fetch(`/api/comments/${commentId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id })
      });
    } catch {
      // optimistic
    }
    return true;
  };

  // Follow
  const toggleFollow = async (targetUserId: string): Promise<void> => {
    if (!currentUser) {
      addFlash('Please sign in to follow creators.', 'info');
      navigateTo('login');
      return;
    }

    const currentUserId = currentUser.id;
    const isFollowing = currentUser.following.includes(targetUserId);

    const updatedCurrentUser: User = {
      ...currentUser,
      following: isFollowing
        ? currentUser.following.filter(id => id !== targetUserId)
        : [...currentUser.following, targetUserId]
    };
    setCurrentUser(updatedCurrentUser);

    setUsers(prev =>
      prev.map(u => {
        if (u.id === targetUserId) {
          return {
            ...u,
            followers: isFollowing
              ? u.followers.filter(id => id !== currentUserId)
              : [...u.followers, currentUserId]
          };
        }
        if (u.id === currentUserId) {
          return updatedCurrentUser;
        }
        return u;
      })
    );

    const targetUser = users.find(u => u.id === targetUserId);
    addFlash(
      isFollowing ? `Unfollowed @${targetUser?.username}` : `You are now following @${targetUser?.username} 🎉`,
      'success'
    );

    try {
      await fetch(`/api/users/${targetUserId}/follow`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentUserId })
      });
    } catch {
      // optimistic
    }
  };

  // Profile
  const updateProfile = async (data: Partial<User>): Promise<boolean> => {
    if (!currentUser) return false;

    const updatedUser: User = { ...currentUser, ...data };
    setCurrentUser(updatedUser);
    setUsers(prev => prev.map(u => (u.id === currentUser.id ? updatedUser : u)));
    setPosts(prev => prev.map(p => (p.userId === currentUser.id ? { ...p, user: updatedUser } : p)));

    addFlash('Profile updated successfully! ✨', 'success');
    setIsEditProfileOpen(false);

    try {
      await fetch(`/api/users/${currentUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
    } catch {
      // optimistic
    }

    return true;
  };

  // Stories
  const openStoryViewer = (storyIndex: number) => {
    setActiveStoryIndex(storyIndex);
    setIsStoryViewerOpen(true);
    const story = stories[storyIndex];
    if (story && currentUser) {
      viewStory(story.id);
    }
  };

  const closeStoryViewer = () => {
    setIsStoryViewerOpen(false);
  };

  const createStory = async (
    mediaUrl?: string,
    backgroundGradient?: string,
    text?: string,
    tag?: string
  ): Promise<boolean> => {
    if (!currentUser) {
      addFlash('Please sign in to share a story.', 'error');
      navigateTo('login');
      return false;
    }

    const newStory: Story = {
      id: `story-${Date.now()}`,
      userId: currentUser.id,
      user: currentUser,
      mediaUrl,
      backgroundGradient: backgroundGradient || 'from-indigo-600 via-purple-600 to-pink-500',
      text: text?.trim(),
      tag: tag?.trim() || 'Moment',
      createdAt: new Date().toISOString(),
      seenBy: [currentUser.id]
    };

    setStories(prev => [newStory, ...prev]);
    setIsCreateStoryOpen(false);
    addFlash('Story published! Active for 24 hours ⏱️', 'success');

    try {
      await fetch('/api/stories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          mediaUrl,
          backgroundGradient,
          text,
          tag
        })
      });
    } catch {
      // optimistic
    }
    return true;
  };

  const viewStory = async (storyId: string): Promise<void> => {
    if (!currentUser) return;
    setStories(prev =>
      prev.map(s => (s.id === storyId && !s.seenBy.includes(currentUser.id) ? { ...s, seenBy: [...s.seenBy, currentUser.id] } : s))
    );
    try {
      await fetch(`/api/stories/${storyId}/view`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id })
      });
    } catch {
      // ignore
    }
  };

  // Direct Messaging / Chat
  const openChatWithUser = (targetUserId: string) => {
    if (!currentUser) {
      addFlash('Please sign in to chat.', 'info');
      navigateTo('login');
      return;
    }

    const convId = [currentUser.id, targetUserId].sort().join('-conv-');
    setActiveConversationId(convId);
    navigateTo('messages', { convId });
  };

  const sendMessage = async (
    receiverId: string,
    text: string,
    options?: { mediaUrl?: string; isVoice?: boolean; audioDuration?: number }
  ): Promise<boolean> => {
    if (!currentUser) return false;

    const convId = [currentUser.id, receiverId].sort().join('-conv-');
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      conversationId: convId,
      senderId: currentUser.id,
      receiverId,
      text: text.trim(),
      mediaUrl: options?.mediaUrl,
      isVoice: options?.isVoice,
      audioDuration: options?.audioDuration,
      createdAt: new Date().toISOString(),
      isRead: false
    };

    setMessagesMap(prev => ({
      ...prev,
      [convId]: [...(prev[convId] || []), newMsg]
    }));

    // Update conversation snippet
    setConversations(prev => {
      const receiver = users.find(u => u.id === receiverId);
      const existing = prev.find(c => c.id === convId);
      if (existing) {
        return prev.map(c =>
          c.id === convId
            ? { ...c, lastMessage: text, lastMessageTime: newMsg.createdAt, unreadCount: 0 }
            : c
        );
      }
      if (receiver) {
        return [
          {
            id: convId,
            participantId: receiverId,
            participant: receiver,
            lastMessage: text,
            lastMessageTime: newMsg.createdAt,
            unreadCount: 0,
            isOnline: receiver.isOnline
          },
          ...prev
        ];
      }
      return prev;
    });

    try {
      await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: currentUser.id,
          receiverId,
          text,
          mediaUrl: options?.mediaUrl,
          isVoice: options?.isVoice,
          audioDuration: options?.audioDuration
        })
      });

      // Simulate live incoming reply if chatting with a demo persona
      if (['user-1', 'user-2', 'user-3', 'user-4', 'user-5'].includes(receiverId) && receiverId !== currentUser.id) {
        setTimeout(() => {
          const autoReplies = [
            `Thanks for the note! Loved this idea 🚀`,
            `Sounds great, let's connect more on this later!`,
            `Awesome! Let me review this and get back to you shortly ✨`,
            `100% agree with your thoughts on that!`
          ];
          const replyMsg: ChatMessage = {
            id: `msg-${Date.now() + 2}`,
            conversationId: convId,
            senderId: receiverId,
            receiverId: currentUser.id,
            text: autoReplies[Math.floor(Math.random() * autoReplies.length)],
            createdAt: new Date().toISOString(),
            isRead: false
          };
          setMessagesMap(m => ({ ...m, [convId]: [...(m[convId] || []), replyMsg] }));
        }, 1200);
      }
    } catch {
      // optimistic
    }

    return true;
  };

  // AI Copilot
  const generatePostWithAI = async (topic: string, tone = 'engaging'): Promise<string | null> => {
    try {
      const res = await fetch('/api/ai/generate-post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, tone })
      });
      if (res.ok) {
        const data = await res.json();
        return data.content;
      }
    } catch {
      // fallback
    }
    return `Excited to announce our latest milestone in ${topic}! 🚀 Scaling modern architectures with speed, resilience, and clean design patterns.\n\nWhat are you working on today? #tech #innovation #coding`;
  };

  // Creator Analytics
  const getCreatorStats = async (userId: string): Promise<CreatorStats> => {
    try {
      const res = await fetch(`/api/stats/creator/${userId}`);
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // fallback
    }
    return INITIAL_CREATOR_STATS;
  };

  // Notifications Read
  const markNotificationsRead = async (notifId?: string): Promise<void> => {
    if (!currentUser) return;
    setNotifications(prev =>
      prev.map(n => {
        if (!notifId || n.id === notifId) {
          return { ...n, isRead: true };
        }
        return n;
      })
    );
    try {
      await fetch('/api/notifications/read', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id, notifId })
      });
    } catch {
      // ignore
    }
  };

  // Modals & Navigation
  const openFollowListModal = (userId: string, type: 'followers' | 'following') => {
    setFollowListUserId(userId);
    setFollowListType(type);
    setIsFollowListOpen(true);
  };

  const closeFollowListModal = () => {
    setIsFollowListOpen(false);
    setFollowListUserId(null);
  };

  // System & Export
  const exportDatabaseData = () => {
    const backup = {
      exportedAt: new Date().toISOString(),
      currentUser,
      users,
      posts,
      stories,
      commentsMap,
      notifications
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `socialconnect_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    addFlash('Data backup exported successfully! 💾', 'success');
  };

  const resetDatabaseSeed = async () => {
    try {
      await fetch('/api/system/reset-seed', { method: 'POST' });
    } catch {
      // ignore
    }
    setUsers(INITIAL_USERS);
    setPosts(INITIAL_POSTS);
    setStories(INITIAL_STORIES);
    setConversations(INITIAL_CONVERSATIONS);
    setMessagesMap(INITIAL_MESSAGES);
    setCommentsMap(INITIAL_COMMENTS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setCurrentUser(INITIAL_USERS[0]);
    addFlash('Database reset to fresh demo seed state! 🔄', 'info');
  };

  return (
    <SocialContextRaw.Provider
      value={{
        currentUser,
        users,
        posts,
        stories,
        conversations,
        messagesMap,
        notifications,
        bookmarks,
        trends,
        activePage,
        activePostId,
        activeProfileUserId,
        activeConversationId,
        activeTag,
        searchQuery,
        feedFilter,
        theme,
        accentColor,
        isCreatePostOpen,
        isCreateStoryOpen,
        isStoryViewerOpen,
        activeStoryIndex,
        isLogoutModalOpen,
        isEditProfileOpen,
        isFollowListOpen,
        followListType,
        followListUserId,
        flashMessages,
        isLoading,
        unreadMessagesCount,

        login,
        register,
        logout,
        quickSwitchAccount,
        createPost,
        editPost,
        deletePost,
        toggleLike,
        reactToPost,
        votePoll,
        repostPost,
        toggleBookmark,
        addComment,
        deleteComment,
        toggleFollow,
        updateProfile,
        markNotificationsRead,

        openStoryViewer,
        closeStoryViewer,
        createStory,
        viewStory,

        setActiveConversationId,
        openChatWithUser,
        sendMessage,
        generatePostWithAI,
        getCreatorStats,

        navigateTo,
        setFeedFilter,
        setSearchQuery,
        setTag,
        toggleTheme,
        setAccentColor,
        setIsCreatePostOpen,
        setIsCreateStoryOpen,
        setIsLogoutModalOpen,
        setIsEditProfileOpen,
        openFollowListModal,
        closeFollowListModal,
        addFlash,
        removeFlash,
        exportDatabaseData,
        resetDatabaseSeed,

        getPostById,
        getUserById,
        getCommentsForPost
      }}
    >
      {children}
    </SocialContextRaw.Provider>
  );
};

export const useSocial = () => {
  const context = useContext(SocialContextRaw);
  if (!context) {
    throw new Error('useSocial must be used within a SocialProvider');
  }
  return context;
};
