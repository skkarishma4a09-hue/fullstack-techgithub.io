export interface User {
  id: string;
  username: string;
  name: string;
  email: string;
  avatar: string;
  coverImage?: string;
  bio: string;
  location?: string;
  website?: string;
  joinedDate: string;
  followers: string[]; // User IDs
  following: string[]; // User IDs
  badges?: string[];
  isVerified?: boolean;
  statusText?: string;
  isOnline?: boolean;
}

export interface PollOption {
  id: string;
  text: string;
  votes: string[]; // user IDs who voted
}

export interface Poll {
  question: string;
  options: PollOption[];
  totalVotes?: number;
}

export interface CodeSnippet {
  language: string;
  code: string;
  title?: string;
}

export interface AudioNote {
  duration: number; // in seconds
  waveform: number[]; // relative bar heights 10-100
  title?: string;
}

export type ReactionType = 'like' | 'love' | 'fire' | 'insight' | 'rocket' | 'laugh';

export interface QuotePost {
  id: string;
  userId: string;
  userName: string;
  userHandle: string;
  userAvatar: string;
  content: string;
  createdAt: string;
  image?: string;
}

export interface Post {
  id: string;
  userId: string;
  user: User;
  content: string;
  image?: string;
  tags: string[];
  likes: string[]; // User IDs who liked
  reactions?: Record<ReactionType, string[]>; // User IDs per reaction
  commentsCount: number;
  repostsCount?: number;
  repostedBy?: string[];
  quotePost?: QuotePost;
  poll?: Poll;
  codeSnippet?: CodeSnippet;
  audioNote?: AudioNote;
  createdAt: string;
  isSaved?: boolean;
  viewsCount?: number;
}

export interface Comment {
  id: string;
  postId: string;
  userId: string;
  user: User;
  text: string;
  likes: string[];
  createdAt: string;
}

export interface Story {
  id: string;
  userId: string;
  user: User;
  mediaUrl?: string;
  backgroundGradient?: string;
  text?: string;
  tag?: string;
  createdAt: string;
  seenBy: string[]; // User IDs
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  receiverId: string;
  text: string;
  mediaUrl?: string;
  isVoice?: boolean;
  audioDuration?: number;
  reaction?: string;
  createdAt: string;
  isRead: boolean;
}

export interface Conversation {
  id: string;
  participantId: string; // the other user ID
  participant: User;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  isOnline?: boolean;
}

export interface Notification {
  id: string;
  userId: string;
  sender: User;
  type: 'like' | 'comment' | 'follow' | 'mention' | 'repost' | 'message';
  postId?: string;
  postSnippet?: string;
  text: string;
  isRead: boolean;
  createdAt: string;
}

export interface Trend {
  tag: string;
  category: string;
  postsCount: number;
}

export type PageType =
  | 'feed'
  | 'explore'
  | 'messages'
  | 'analytics'
  | 'notifications'
  | 'bookmarks'
  | 'profile'
  | 'post-details'
  | 'settings'
  | 'login'
  | 'register'
  | 'thank-you';

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

export interface CreatorStats {
  impressions7d: number;
  impressionsGrowth: number;
  profileVisits: number;
  engagementRate: number;
  totalLikesReceived: number;
  totalCommentsReceived: number;
  topPerformingPostId?: string;
  dailyViews: { day: string; views: number; likes: number }[];
}

