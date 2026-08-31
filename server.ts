import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

// ==========================================
// DATA MODELS & INTERFACES
// ==========================================
interface User {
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
  followers: string[];
  following: string[];
  badges?: string[];
  password?: string;
  isVerified?: boolean;
  statusText?: string;
  isOnline?: boolean;
}

interface PollOption {
  id: string;
  text: string;
  votes: string[];
}

interface Poll {
  question: string;
  options: PollOption[];
  totalVotes?: number;
}

interface CodeSnippet {
  language: string;
  code: string;
  title?: string;
}

interface AudioNote {
  duration: number;
  waveform: number[];
  title?: string;
}

type ReactionType = 'like' | 'love' | 'fire' | 'insight' | 'rocket' | 'laugh';

interface QuotePost {
  id: string;
  userId: string;
  userName: string;
  userHandle: string;
  userAvatar: string;
  content: string;
  createdAt: string;
  image?: string;
}

interface Post {
  id: string;
  userId: string;
  user: User;
  content: string;
  image?: string;
  tags: string[];
  likes: string[];
  reactions?: Record<ReactionType, string[]>;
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

interface Comment {
  id: string;
  postId: string;
  userId: string;
  user: User;
  text: string;
  likes: string[];
  createdAt: string;
}

interface Story {
  id: string;
  userId: string;
  user: User;
  mediaUrl?: string;
  backgroundGradient?: string;
  text?: string;
  tag?: string;
  createdAt: string;
  seenBy: string[];
}

interface ChatMessage {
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

interface Conversation {
  id: string;
  participantId: string;
  participant: User;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  isOnline?: boolean;
}

interface Notification {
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

// ==========================================
// SEED DATA GENERATOR
// ==========================================
function getInitialSeed() {
  const seedUsers: User[] = [
    {
      id: 'user-1',
      username: 'sarah_tech',
      name: 'Sarah Chen',
      email: 'sarah@socialconnect.io',
      password: 'password123',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
      coverImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80',
      bio: 'Senior Full Stack Engineer & Cloud Architect 🚀 Building modern scalable web apps with React 19, Node.js, and AI. Coffee lover ☕️',
      location: 'San Francisco, CA',
      website: 'https://sarahchen.dev',
      joinedDate: '2024-01-15',
      followers: ['user-2', 'user-3', 'user-4', 'user-5'],
      following: ['user-2', 'user-3'],
      badges: ['Staff Pick', 'Top Creator', 'Core Contributor'],
      isVerified: true,
      statusText: '⚡️ Shipping SocialConnect v2.0',
      isOnline: true
    },
    {
      id: 'user-2',
      username: 'alex_dev',
      name: 'Alex Rivera',
      email: 'alex@socialconnect.io',
      password: 'password123',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80',
      coverImage: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1200&auto=format&fit=crop&q=80',
      bio: 'Product Designer & Frontend Hacker 🎨 Exploring typography, 3D web graphics, and intuitive micro-interactions.',
      location: 'Berlin, Germany',
      website: 'https://alexrivera.design',
      joinedDate: '2024-02-10',
      followers: ['user-1', 'user-3', 'user-5'],
      following: ['user-1', 'user-4'],
      badges: ['Design Lead', 'Verified Pro'],
      isVerified: true,
      statusText: '🎨 Crafting new UI tokens',
      isOnline: true
    },
    {
      id: 'user-3',
      username: 'elena_design',
      name: 'Elena Rostova',
      email: 'elena@socialconnect.io',
      password: 'password123',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&auto=format&fit=crop&q=80',
      coverImage: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=1200&auto=format&fit=crop&q=80',
      bio: 'UI/UX Visual Artist & Creative Technologist. Sharing daily design inspiration, design systems, and Figma tokens.',
      location: 'London, UK',
      website: 'https://elenarostova.art',
      joinedDate: '2024-03-01',
      followers: ['user-1', 'user-2'],
      following: ['user-1', 'user-2', 'user-4'],
      badges: ['Visual Master'],
      isVerified: true,
      statusText: '☕️ London coffee walk',
      isOnline: false
    },
    {
      id: 'user-4',
      username: 'marcus_ai',
      name: 'Marcus Vance',
      email: 'marcus@socialconnect.io',
      password: 'password123',
      avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=200&auto=format&fit=crop&q=80',
      coverImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&auto=format&fit=crop&q=80',
      bio: 'AI Researcher & Data Engineer. Prompt engineer, LLM fine-tuner, and open-source models explorer 🤖',
      location: 'Austin, TX',
      website: 'https://marcusai.io',
      joinedDate: '2024-03-15',
      followers: ['user-1', 'user-2', 'user-3'],
      following: ['user-1'],
      badges: ['AI Specialist', 'Pioneer'],
      isVerified: true,
      statusText: '🧠 Fine-tuning local models',
      isOnline: true
    },
    {
      id: 'user-5',
      username: 'chloe_art',
      name: 'Chloe Monet',
      email: 'chloe@socialconnect.io',
      password: 'password123',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
      coverImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&auto=format&fit=crop&q=80',
      bio: 'Digital nomad, photographer & creative director 📸 Documenting aesthetic workspaces and street photography across Asia.',
      location: 'Tokyo, Japan',
      website: 'https://chloemonet.com',
      joinedDate: '2024-04-01',
      followers: ['user-2', 'user-1'],
      following: ['user-1', 'user-2', 'user-3'],
      badges: ['Pro Photographer'],
      isVerified: false,
      statusText: '📸 Night shoot in Shibuya',
      isOnline: false
    }
  ];

  const seedStories: Story[] = [
    {
      id: 'story-1',
      userId: 'user-1',
      user: seedUsers[0],
      mediaUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80',
      backgroundGradient: 'from-violet-600 via-indigo-600 to-purple-800',
      text: 'Code review session live! Who wants to peek at the new WebSocket streaming pipe? 💻⚡️',
      tag: 'Coding Live',
      createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
      seenBy: []
    },
    {
      id: 'story-2',
      userId: 'user-2',
      user: seedUsers[1],
      mediaUrl: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800&auto=format&fit=crop&q=80',
      backgroundGradient: 'from-amber-500 via-orange-600 to-rose-600',
      text: 'Testing smooth cubic-bezier spring physics for navigation tabs! Loving the micro-feel ✨',
      tag: 'UI Motion',
      createdAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
      seenBy: ['user-1']
    },
    {
      id: 'story-3',
      userId: 'user-3',
      user: seedUsers[2],
      mediaUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=800&auto=format&fit=crop&q=80',
      backgroundGradient: 'from-pink-500 via-rose-500 to-indigo-600',
      text: 'London rain + hot matcha latte + Figma design system sprint 🍵🌧️',
      tag: 'Creative Day',
      createdAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
      seenBy: []
    },
    {
      id: 'story-4',
      userId: 'user-4',
      user: seedUsers[3],
      mediaUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
      backgroundGradient: 'from-emerald-500 via-teal-600 to-cyan-700',
      text: 'Trained a 3B model locally on M3 Max. 85 tokens/sec generation speed! 🚀',
      tag: 'AI Lab',
      createdAt: new Date(Date.now() - 1000 * 60 * 300).toISOString(),
      seenBy: []
    },
    {
      id: 'story-5',
      userId: 'user-5',
      user: seedUsers[4],
      mediaUrl: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=800&auto=format&fit=crop&q=80',
      backgroundGradient: 'from-cyan-500 via-blue-600 to-indigo-900',
      text: 'Night lights of Kabukicho captured in 35mm f/1.4 📸✨',
      tag: 'Photography',
      createdAt: new Date(Date.now() - 1000 * 60 * 420).toISOString(),
      seenBy: []
    }
  ];

  const seedPosts: Post[] = [
    {
      id: 'post-1',
      userId: 'user-1',
      user: seedUsers[0],
      content: 'Just launched our new real-time distributed backend architecture! 🚀 Over 99.99% uptime with instant WebSocket event streaming and zero-downtime container rollouts.\n\nHere is the clean middleware pattern we used for sub-millisecond route validation in TypeScript: 👇',
      image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1000&auto=format&fit=crop&q=80',
      tags: ['webdev', 'backend', 'cloud', 'typescript'],
      likes: ['user-2', 'user-3', 'user-4'],
      reactions: {
        like: ['user-2', 'user-4'],
        love: ['user-3'],
        fire: ['user-2', 'user-5'],
        insight: ['user-4'],
        rocket: ['user-2', 'user-3'],
        laugh: []
      },
      commentsCount: 3,
      repostsCount: 5,
      viewsCount: 1420,
      codeSnippet: {
        language: 'typescript',
        title: 'express-rate-limiter.ts',
        code: `import { Request, Response, NextFunction } from "express";\n\nexport const rateLimiter = (windowMs = 60000, maxRequests = 100) => {\n  const clients = new Map<string, { count: number; resetAt: number }>();\n  return (req: Request, res: Response, next: NextFunction) => {\n    const ip = req.ip || "127.0.0.1";\n    const now = Date.now();\n    const record = clients.get(ip) || { count: 0, resetAt: now + windowMs };\n    if (now > record.resetAt) {\n      record.count = 1;\n      record.resetAt = now + windowMs;\n    } else {\n      record.count++;\n    }\n    clients.set(ip, record);\n    if (record.count > maxRequests) {\n      return res.status(429).json({ error: "Too many requests" });\n    }\n    next();\n  };\n};`
      },
      createdAt: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
      isSaved: false
    },
    {
      id: 'post-2',
      userId: 'user-2',
      user: seedUsers[1],
      content: 'Community Poll 📊: What is your primary design system strategy for modern web applications in 2026? Vote below and drop your experience in the comments! 👇',
      tags: ['design', 'uiux', 'frontend', 'survey'],
      likes: ['user-1', 'user-3'],
      reactions: {
        like: ['user-1'],
        love: ['user-3'],
        fire: ['user-1'],
        insight: ['user-4'],
        rocket: [],
        laugh: []
      },
      commentsCount: 2,
      repostsCount: 8,
      viewsCount: 2310,
      poll: {
        question: 'What is your primary Design System stack in 2026?',
        totalVotes: 148,
        options: [
          { id: 'opt-1', text: 'Tailwind CSS + Headless UI / Radix', votes: ['user-1', 'user-3', 'user-5'] },
          { id: 'opt-2', text: 'Figma Tokens + Custom Design Tokens', votes: ['user-2', 'user-4'] },
          { id: 'opt-3', text: 'CSS Modules + Modern Native CSS', votes: [] },
          { id: 'opt-4', text: 'Full Component Library (shadcn / MUI)', votes: [] }
        ]
      },
      createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
      isSaved: true
    },
    {
      id: 'post-3',
      userId: 'user-3',
      user: seedUsers[2],
      content: 'Completely agree with this architecture strategy! 👏 Integrating clean rate-limiting at the reverse-proxy layer saves hours of headache when scaling.',
      tags: ['design', 'engineering', 'architecture'],
      likes: ['user-1', 'user-2', 'user-5'],
      reactions: {
        like: ['user-1', 'user-2'],
        love: ['user-1'],
        fire: ['user-5'],
        insight: ['user-2'],
        rocket: ['user-1'],
        laugh: []
      },
      commentsCount: 4,
      repostsCount: 3,
      viewsCount: 980,
      quotePost: {
        id: 'post-1',
        userId: 'user-1',
        userName: 'Sarah Chen',
        userHandle: 'sarah_tech',
        userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
        content: 'Just launched our new real-time distributed backend architecture! 🚀 Over 99.99% uptime with instant WebSocket event streaming...',
        createdAt: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
        image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1000&auto=format&fit=crop&q=80'
      },
      createdAt: new Date(Date.now() - 1000 * 60 * 200).toISOString(),
      isSaved: false
    },
    {
      id: 'post-4',
      userId: 'user-4',
      user: seedUsers[3],
      content: 'Experimenting with localized lightweight embedding models running directly on edge devices. Latency went from 350ms to 24ms with zero cloud overhead. The future of personalized AI feeds is local-first! 🤖⚡️ #ai #machinelearning #edgecomputing',
      image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1000&auto=format&fit=crop&q=80',
      tags: ['ai', 'machinelearning', 'edgecomputing'],
      likes: ['user-1', 'user-2'],
      reactions: {
        like: ['user-1'],
        love: [],
        fire: ['user-1', 'user-2'],
        insight: ['user-1', 'user-2'],
        rocket: ['user-1', 'user-3'],
        laugh: []
      },
      commentsCount: 1,
      repostsCount: 12,
      viewsCount: 3450,
      createdAt: new Date(Date.now() - 1000 * 60 * 480).toISOString(),
      isSaved: false
    },
    {
      id: 'post-5',
      userId: 'user-5',
      user: seedUsers[4],
      content: 'Morning audio thoughts from Tokyo! 🇯🇵 Recorded this voice note walking through Shibuya about finding organic color palettes from metropolitan streetscapes. Press play to listen! 🎧✨',
      tags: ['tokyo', 'photography', 'audio', 'inspiration'],
      likes: ['user-1', 'user-2', 'user-3', 'user-4'],
      reactions: {
        like: ['user-1', 'user-2'],
        love: ['user-1', 'user-3'],
        fire: ['user-4'],
        insight: ['user-2'],
        rocket: [],
        laugh: []
      },
      audioNote: {
        duration: 38,
        waveform: [20, 45, 80, 60, 95, 40, 75, 90, 30, 85, 60, 40, 70, 95, 80, 50, 65, 30, 80, 55, 90, 45, 30, 60, 85, 40],
        title: 'Field Voice Note #14 - Shibuya Night Palette'
      },
      image: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=1000&auto=format&fit=crop&q=80',
      commentsCount: 5,
      repostsCount: 6,
      viewsCount: 1890,
      createdAt: new Date(Date.now() - 1000 * 60 * 720).toISOString(),
      isSaved: false
    }
  ];

  const seedComments: Comment[] = [
    {
      id: 'comm-1',
      postId: 'post-1',
      userId: 'user-2',
      user: seedUsers[1],
      text: 'Phenomenal work Sarah! That rate-limiter middleware is super elegant and lightweight.',
      likes: ['user-1'],
      createdAt: new Date(Date.now() - 1000 * 60 * 25).toISOString()
    },
    {
      id: 'comm-2',
      postId: 'post-1',
      userId: 'user-3',
      user: seedUsers[2],
      text: 'The architecture diagram looks super clean! Congrats on the release 🚀',
      likes: [],
      createdAt: new Date(Date.now() - 1000 * 60 * 18).toISOString()
    },
    {
      id: 'comm-3',
      postId: 'post-1',
      userId: 'user-4',
      user: seedUsers[3],
      text: 'Are you leveraging Redis streams or in-memory ring buffers for the event queues?',
      likes: ['user-1'],
      createdAt: new Date(Date.now() - 1000 * 60 * 10).toISOString()
    },
    {
      id: 'comm-4',
      postId: 'post-2',
      userId: 'user-1',
      user: seedUsers[0],
      text: 'Voted for Tailwind + Radix. The flexibility for accessible primitives without bloat is unbeatable!',
      likes: ['user-2'],
      createdAt: new Date(Date.now() - 1000 * 60 * 90).toISOString()
    },
    {
      id: 'comm-5',
      postId: 'post-2',
      userId: 'user-3',
      user: seedUsers[2],
      text: 'Figma tokens mapped directly to CSS variables gives design and engineering 1:1 parity 👌',
      likes: [],
      createdAt: new Date(Date.now() - 1000 * 60 * 70).toISOString()
    }
  ];

  const seedNotifications: Notification[] = [
    {
      id: 'notif-1',
      userId: 'user-1',
      sender: seedUsers[1],
      type: 'like',
      postId: 'post-1',
      postSnippet: 'Just launched our new real-time distributed backend architecture...',
      text: 'reacted 🔥 to your post about distributed backend architecture.',
      isRead: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 20).toISOString()
    },
    {
      id: 'notif-2',
      userId: 'user-1',
      sender: seedUsers[2],
      type: 'comment',
      postId: 'post-1',
      postSnippet: 'Just launched our new real-time distributed backend architecture...',
      text: 'commented: "The architecture diagram looks super clean!"',
      isRead: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 18).toISOString()
    },
    {
      id: 'notif-3',
      userId: 'user-1',
      sender: seedUsers[4],
      type: 'follow',
      text: 'started following you.',
      isRead: true,
      createdAt: new Date(Date.now() - 1000 * 60 * 300).toISOString()
    },
    {
      id: 'notif-4',
      userId: 'user-1',
      sender: seedUsers[2],
      type: 'repost',
      postId: 'post-3',
      postSnippet: 'Completely agree with this architecture strategy...',
      text: 'quoted and reshared your post to their 1.2k followers.',
      isRead: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 200).toISOString()
    }
  ];

  const seedMessages: Record<string, ChatMessage[]> = {
    'conv-user-1-user-2': [
      {
        id: 'msg-1',
        conversationId: 'conv-user-1-user-2',
        senderId: 'user-2',
        receiverId: 'user-1',
        text: 'Hey Sarah! Loved your post on distributed backend architecture 🚀',
        createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
        isRead: true
      },
      {
        id: 'msg-2',
        conversationId: 'conv-user-1-user-2',
        senderId: 'user-1',
        receiverId: 'user-2',
        text: 'Thanks Alex! We spent a lot of time getting latency down under 10ms.',
        createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
        isRead: true
      },
      {
        id: 'msg-3',
        conversationId: 'conv-user-1-user-2',
        senderId: 'user-2',
        receiverId: 'user-1',
        text: 'The new UI animations look super crisp! Check out this spring physics snippet.',
        createdAt: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
        isRead: false
      }
    ],
    'conv-user-1-user-3': [
      {
        id: 'msg-4',
        conversationId: 'conv-user-1-user-3',
        senderId: 'user-3',
        receiverId: 'user-1',
        text: 'Hi Sarah! Are we still on for the Figma token review at 3 PM?',
        createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
        isRead: true
      }
    ],
    'conv-user-1-user-4': [
      {
        id: 'msg-5',
        conversationId: 'conv-user-1-user-4',
        senderId: 'user-4',
        receiverId: 'user-1',
        text: 'Sent you the benchmark results for local embeddings!',
        createdAt: new Date(Date.now() - 1000 * 60 * 360).toISOString(),
        isRead: true
      }
    ]
  };

  return { seedUsers, seedStories, seedPosts, seedComments, seedNotifications, seedMessages };
}

// In-Memory Database State Engine
let {
  seedUsers: users,
  seedStories: stories,
  seedPosts: posts,
  seedComments: comments,
  seedNotifications: notifications,
  seedMessages: messagesMap
} = getInitialSeed();

let bookmarks: Record<string, string[]> = {
  'user-1': ['post-2']
};

// Helper: Remove password before returning
function sanitizeUser(user: User): Omit<User, 'password'> {
  const { password, ...safe } = user;
  return safe;
}

// Helper: AI Client initialization
let geminiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!geminiClient && process.env.GEMINI_API_KEY) {
    try {
      geminiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    } catch (e) {
      console.warn('Gemini client init error:', e);
    }
  }
  return geminiClient;
}

// ==========================================
// EXPRESS SERVER CONFIGURATION
// ==========================================
async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Global Header
  app.use((req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Powered-By', 'SocialConnect-Advanced-Express-API');
    next();
  });

  // ==========================================
  // API ROUTES
  // ==========================================

  // 1. Health & System Status
  app.get('/api/health', (req: Request, res: Response) => {
    res.json({
      status: 'healthy',
      service: 'SocialConnect Express Backend',
      version: '2.5.0',
      database: 'MongoDB Compatible State Engine (Active)',
      uptime: process.uptime(),
      features: [
        'Authentication & Profile Management',
        'Interactive Feeds & Real-time Posts',
        '24h Stories & Story Viewer',
        'Direct Messaging & Real-Time Chat',
        'Interactive Community Polls & Code Blocks',
        'Multi-Emotion Post Reactions',
        'Creator Studio & Analytics Engine',
        'Gemini AI Post & Caption Copilot'
      ],
      timestamp: new Date().toISOString()
    });
  });

  // 2. Auth: Register
  app.post('/api/auth/register', (req: Request, res: Response) => {
    const { username, name, email, password, bio, avatar } = req.body;

    if (!username || !email || !password || !name) {
      return res.status(400).json({ error: 'Username, name, email, and password are required.' });
    }

    const cleanUsername = username.toLowerCase().replace(/[^a-z0-9_]/g, '');
    if (users.some(u => u.username.toLowerCase() === cleanUsername)) {
      return res.status(409).json({ error: 'Username already taken. Please choose another.' });
    }

    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      return res.status(409).json({ error: 'Email address already registered. Please log in.' });
    }

    const newUser: User = {
      id: `user-${Date.now()}`,
      username: cleanUsername,
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      avatar: avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${cleanUsername}`,
      coverImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80',
      bio: bio || `Hello! I'm @${cleanUsername} on SocialConnect. Let's connect and share ideas! ✨`,
      joinedDate: new Date().toISOString().split('T')[0],
      followers: ['user-1'],
      following: ['user-1'],
      badges: ['New Member'],
      isOnline: true,
      statusText: '🎉 Just joined SocialConnect'
    };

    users.push(newUser);

    notifications.unshift({
      id: `notif-${Date.now()}`,
      userId: newUser.id,
      sender: users[0],
      type: 'follow',
      text: 'welcome to SocialConnect! We are thrilled to have you here 🚀',
      isRead: false,
      createdAt: new Date().toISOString()
    });

    const token = `jwt_mock_${newUser.id}_${Date.now()}`;
    return res.status(201).json({
      message: 'Account created successfully',
      user: sanitizeUser(newUser),
      token
    });
  });

  // 3. Auth: Login
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { emailOrUsername, password } = req.body;

    if (!emailOrUsername || !password) {
      return res.status(400).json({ error: 'Please provide email/username and password.' });
    }

    const searchStr = emailOrUsername.toLowerCase().replace('@', '');
    const user = users.find(
      u => u.email.toLowerCase() === searchStr || u.username.toLowerCase() === searchStr
    );

    if (!user || user.password !== password) {
      return res.status(401).json({ error: 'Invalid credentials. Please check username/password.' });
    }

    user.isOnline = true;
    const token = `jwt_mock_${user.id}_${Date.now()}`;
    return res.json({
      message: 'Login successful',
      user: sanitizeUser(user),
      token
    });
  });

  // 4. Users: Get all / Search
  app.get('/api/users', (req: Request, res: Response) => {
    const query = (req.query.q as string || '').toLowerCase().trim();
    const excludeId = req.query.excludeId as string;

    let filtered = users;
    if (excludeId) {
      filtered = filtered.filter(u => u.id !== excludeId);
    }

    if (query) {
      filtered = filtered.filter(
        u =>
          u.username.toLowerCase().includes(query) ||
          u.name.toLowerCase().includes(query) ||
          u.bio.toLowerCase().includes(query)
      );
    }

    res.json(filtered.map(sanitizeUser));
  });

  // 5. Users: Get single user
  app.get('/api/users/:identifier', (req: Request, res: Response) => {
    const { identifier } = req.params;
    const clean = identifier.replace('@', '').toLowerCase();

    const user = users.find(u => u.id === identifier || u.username.toLowerCase() === clean);
    if (!user) {
      return res.status(404).json({ error: 'User profile not found.' });
    }

    const userPosts = posts.filter(p => p.userId === user.id);
    const totalLikesReceived = userPosts.reduce((acc, p) => acc + p.likes.length, 0);

    res.json({
      ...sanitizeUser(user),
      postsCount: userPosts.length,
      likesReceived: totalLikesReceived
    });
  });

  // 6. Users: Update profile
  app.put('/api/users/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const { name, bio, location, website, avatar, coverImage, statusText } = req.body;

    const userIndex = users.findIndex(u => u.id === id);
    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }

    const current = users[userIndex];
    const updated: User = {
      ...current,
      name: name !== undefined ? name.trim() : current.name,
      bio: bio !== undefined ? bio.trim() : current.bio,
      location: location !== undefined ? location.trim() : current.location,
      website: website !== undefined ? website.trim() : current.website,
      statusText: statusText !== undefined ? statusText.trim() : current.statusText,
      avatar: avatar || current.avatar,
      coverImage: coverImage || current.coverImage
    };

    users[userIndex] = updated;

    posts.forEach(p => {
      if (p.userId === id) p.user = sanitizeUser(updated);
    });
    comments.forEach(c => {
      if (c.userId === id) c.user = sanitizeUser(updated);
    });

    res.json({
      message: 'Profile updated successfully',
      user: sanitizeUser(updated)
    });
  });

  // 7. Users: Follow toggle
  app.post('/api/users/:id/follow', (req: Request, res: Response) => {
    const targetUserId = req.params.id;
    const { currentUserId } = req.body;

    if (!currentUserId) return res.status(400).json({ error: 'currentUserId is required' });
    if (targetUserId === currentUserId) return res.status(400).json({ error: 'Cannot follow yourself' });

    const targetUser = users.find(u => u.id === targetUserId);
    const currentUser = users.find(u => u.id === currentUserId);

    if (!targetUser || !currentUser) return res.status(404).json({ error: 'User not found' });

    const isFollowing = currentUser.following.includes(targetUserId);

    if (isFollowing) {
      currentUser.following = currentUser.following.filter(id => id !== targetUserId);
      targetUser.followers = targetUser.followers.filter(id => id !== currentUserId);
    } else {
      currentUser.following.push(targetUserId);
      targetUser.followers.push(currentUserId);

      notifications.unshift({
        id: `notif-${Date.now()}`,
        userId: targetUserId,
        sender: sanitizeUser(currentUser),
        type: 'follow',
        text: 'started following you.',
        isRead: false,
        createdAt: new Date().toISOString()
      });
    }

    res.json({
      isFollowing: !isFollowing,
      followersCount: targetUser.followers.length,
      followingCount: currentUser.following.length,
      targetUser: sanitizeUser(targetUser),
      currentUser: sanitizeUser(currentUser)
    });
  });

  // ==========================================
  // 8. 24H STORIES API
  // ==========================================
  app.get('/api/stories', (req: Request, res: Response) => {
    const { currentUserId } = req.query;
    const sanitizedStories = stories.map(s => {
      const u = users.find(user => user.id === s.userId) || s.user;
      return {
        ...s,
        user: sanitizeUser(u),
        isSeen: currentUserId ? s.seenBy.includes(currentUserId as string) : false
      };
    });
    res.json(sanitizedStories);
  });

  app.post('/api/stories', (req: Request, res: Response) => {
    const { userId, mediaUrl, backgroundGradient, text, tag } = req.body;
    if (!userId || (!text && !mediaUrl)) {
      return res.status(400).json({ error: 'User ID and story content (text or image) required' });
    }

    const user = users.find(u => u.id === userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const newStory: Story = {
      id: `story-${Date.now()}`,
      userId,
      user: sanitizeUser(user),
      mediaUrl,
      backgroundGradient: backgroundGradient || 'from-indigo-600 via-purple-600 to-pink-500',
      text: text?.trim(),
      tag: tag?.trim() || 'Moment',
      createdAt: new Date().toISOString(),
      seenBy: [userId]
    };

    stories.unshift(newStory);
    res.status(201).json({ message: 'Story posted', story: newStory });
  });

  app.post('/api/stories/:id/view', (req: Request, res: Response) => {
    const { id } = req.params;
    const { userId } = req.body;
    const story = stories.find(s => s.id === id);
    if (story && userId && !story.seenBy.includes(userId)) {
      story.seenBy.push(userId);
    }
    res.json({ success: true, seenCount: story?.seenBy.length || 0 });
  });

  // ==========================================
  // 9. POSTS & FEEDS API
  // ==========================================
  app.get('/api/posts', (req: Request, res: Response) => {
    const { feed, userId, tag, search, currentUserId } = req.query;

    let result = [...posts];

    if (userId) {
      result = result.filter(p => p.userId === userId);
    } else if (feed === 'following' && currentUserId) {
      const curUser = users.find(u => u.id === currentUserId);
      const followingList = curUser ? curUser.following : [];
      result = result.filter(p => p.userId === currentUserId || followingList.includes(p.userId));
    }

    if (tag) {
      const tagStr = (tag as string).replace('#', '').toLowerCase();
      result = result.filter(p => p.tags.some(t => t.toLowerCase() === tagStr));
    }

    if (search) {
      const query = (search as string).toLowerCase();
      result = result.filter(
        p =>
          p.content.toLowerCase().includes(query) ||
          p.user.name.toLowerCase().includes(query) ||
          p.user.username.toLowerCase().includes(query) ||
          p.tags.some(t => t.toLowerCase().includes(query))
      );
    }

    if (currentUserId && bookmarks[currentUserId as string]) {
      const userBookmarks = bookmarks[currentUserId as string];
      result = result.map(p => ({
        ...p,
        isSaved: userBookmarks.includes(p.id)
      }));
    }

    result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    res.json(result);
  });

  app.get('/api/posts/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const post = posts.find(p => p.id === id);
    if (!post) return res.status(404).json({ error: 'Post not found' });

    // Increment views
    post.viewsCount = (post.viewsCount || 0) + 1;

    const postComments = comments.filter(c => c.postId === id);
    res.json({ post, comments: postComments });
  });

  app.post('/api/posts', (req: Request, res: Response) => {
    const { userId, content, image, tags, poll, codeSnippet, audioNote, quotePost } = req.body;

    if (!userId || (!content && !image && !poll && !codeSnippet && !audioNote)) {
      return res.status(400).json({ error: 'Post content or attachment is required.' });
    }

    const user = users.find(u => u.id === userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const extractedTags = ((content || '').match(/#(\w+)/g) || []).map((t: string) => t.slice(1).toLowerCase());
    const finalTags = Array.from(new Set([...(tags || []), ...extractedTags]));

    // Format poll options if present
    let formattedPoll: Poll | undefined = undefined;
    if (poll && poll.question && poll.options?.length >= 2) {
      formattedPoll = {
        question: poll.question.trim(),
        totalVotes: 0,
        options: poll.options.map((optText: string, i: number) => ({
          id: `opt-${Date.now()}-${i}`,
          text: typeof optText === 'string' ? optText.trim() : (optText as any).text,
          votes: []
        }))
      };
    }

    const newPost: Post = {
      id: `post-${Date.now()}`,
      userId,
      user: sanitizeUser(user),
      content: (content || '').trim(),
      image: image || undefined,
      tags: finalTags,
      likes: [],
      reactions: { like: [], love: [], fire: [], insight: [], rocket: [], laugh: [] },
      commentsCount: 0,
      repostsCount: 0,
      viewsCount: 1,
      poll: formattedPoll,
      codeSnippet: codeSnippet && codeSnippet.code ? codeSnippet : undefined,
      audioNote: audioNote && audioNote.duration ? audioNote : undefined,
      quotePost: quotePost || undefined,
      createdAt: new Date().toISOString()
    };

    posts.unshift(newPost);
    res.status(201).json({ message: 'Post published successfully', post: newPost });
  });

  // Post Poll Vote
  app.post('/api/posts/:id/vote', (req: Request, res: Response) => {
    const { id } = req.params;
    const { userId, optionId } = req.body;

    if (!userId || !optionId) return res.status(400).json({ error: 'userId and optionId required' });

    const post = posts.find(p => p.id === id);
    if (!post || !post.poll) return res.status(404).json({ error: 'Poll not found on post' });

    // Remove any previous vote from user
    post.poll.options.forEach(opt => {
      opt.votes = opt.votes.filter(uid => uid !== userId);
    });

    // Add vote to option
    const targetOpt = post.poll.options.find(opt => opt.id === optionId);
    if (targetOpt) {
      targetOpt.votes.push(userId);
    }

    post.poll.totalVotes = post.poll.options.reduce((acc, opt) => acc + opt.votes.length, 0);

    res.json({ success: true, poll: post.poll });
  });

  // Multi-Reaction Toggle
  app.post('/api/posts/:id/react', (req: Request, res: Response) => {
    const { id } = req.params;
    const { userId, reactionType = 'like' } = req.body;

    if (!userId) return res.status(400).json({ error: 'userId required' });

    const post = posts.find(p => p.id === id);
    if (!post) return res.status(404).json({ error: 'Post not found' });

    if (!post.reactions) {
      post.reactions = { like: [], love: [], fire: [], insight: [], rocket: [], laugh: [] };
    }

    const type = reactionType as ReactionType;
    if (!post.reactions[type]) {
      post.reactions[type] = [];
    }

    const hasReacted = post.reactions[type].includes(userId);
    if (hasReacted) {
      post.reactions[type] = post.reactions[type].filter(uid => uid !== userId);
      // Also update general likes
      if (type === 'like') {
        post.likes = post.likes.filter(uid => uid !== userId);
      }
    } else {
      post.reactions[type].push(userId);
      if (!post.likes.includes(userId)) {
        post.likes.push(userId);
      }

      const sender = users.find(u => u.id === userId);
      if (post.userId !== userId && sender) {
        const emojiMap: Record<string, string> = {
          like: '👍',
          love: '❤️',
          fire: '🔥',
          insight: '💡',
          rocket: '🚀',
          laugh: '😂'
        };
        notifications.unshift({
          id: `notif-${Date.now()}`,
          userId: post.userId,
          sender: sanitizeUser(sender),
          type: 'like',
          postId: post.id,
          postSnippet: post.content.slice(0, 60),
          text: `reacted ${emojiMap[type] || '❤️'} to your post.`,
          isRead: false,
          createdAt: new Date().toISOString()
        });
      }
    }

    res.json({
      reactions: post.reactions,
      likesCount: post.likes.length,
      likes: post.likes
    });
  });

  // Repost / Reshare
  app.post('/api/posts/:id/repost', (req: Request, res: Response) => {
    const { id } = req.params;
    const { userId, quoteText } = req.body;

    if (!userId) return res.status(400).json({ error: 'userId required' });

    const originalPost = posts.find(p => p.id === id);
    if (!originalPost) return res.status(404).json({ error: 'Original post not found' });

    const user = users.find(u => u.id === userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    originalPost.repostsCount = (originalPost.repostsCount || 0) + 1;
    if (!originalPost.repostedBy) originalPost.repostedBy = [];
    if (!originalPost.repostedBy.includes(userId)) originalPost.repostedBy.push(userId);

    const quotePost: QuotePost = {
      id: originalPost.id,
      userId: originalPost.userId,
      userName: originalPost.user.name,
      userHandle: originalPost.user.username,
      userAvatar: originalPost.user.avatar,
      content: originalPost.content,
      createdAt: originalPost.createdAt,
      image: originalPost.image
    };

    const newPost: Post = {
      id: `post-${Date.now()}`,
      userId,
      user: sanitizeUser(user),
      content: (quoteText || '').trim() || `Reshared @${originalPost.user.username}'s post`,
      tags: originalPost.tags,
      likes: [],
      reactions: { like: [], love: [], fire: [], insight: [], rocket: [], laugh: [] },
      commentsCount: 0,
      repostsCount: 0,
      viewsCount: 1,
      quotePost,
      createdAt: new Date().toISOString()
    };

    posts.unshift(newPost);

    if (originalPost.userId !== userId) {
      notifications.unshift({
        id: `notif-${Date.now()}`,
        userId: originalPost.userId,
        sender: sanitizeUser(user),
        type: 'repost',
        postId: newPost.id,
        postSnippet: newPost.content.slice(0, 60),
        text: `quoted and reshared your post.`,
        isRead: false,
        createdAt: new Date().toISOString()
      });
    }

    res.status(201).json({ message: 'Post reshared', post: newPost });
  });

  // Like / Unlike Toggle
  app.post('/api/posts/:id/like', (req: Request, res: Response) => {
    const { id } = req.params;
    const { userId } = req.body;

    if (!userId) return res.status(400).json({ error: 'userId is required' });

    const post = posts.find(p => p.id === id);
    if (!post) return res.status(404).json({ error: 'Post not found' });

    const user = users.find(u => u.id === userId);
    const hasLiked = post.likes.includes(userId);

    if (hasLiked) {
      post.likes = post.likes.filter(uid => uid !== userId);
    } else {
      post.likes.push(userId);
      if (post.userId !== userId && user) {
        notifications.unshift({
          id: `notif-${Date.now()}`,
          userId: post.userId,
          sender: sanitizeUser(user),
          type: 'like',
          postId: post.id,
          postSnippet: post.content.slice(0, 60),
          text: `liked your post: "${post.content.slice(0, 45)}..."`,
          isRead: false,
          createdAt: new Date().toISOString()
        });
      }
    }

    res.json({
      hasLiked: !hasLiked,
      likesCount: post.likes.length,
      likes: post.likes
    });
  });

  // Bookmark Toggle
  app.post('/api/posts/:id/bookmark', (req: Request, res: Response) => {
    const { id } = req.params;
    const { userId } = req.body;

    if (!userId) return res.status(400).json({ error: 'userId is required' });

    if (!bookmarks[userId]) bookmarks[userId] = [];

    const isSaved = bookmarks[userId].includes(id);
    if (isSaved) {
      bookmarks[userId] = bookmarks[userId].filter(pid => pid !== id);
    } else {
      bookmarks[userId].push(id);
    }

    res.json({ isSaved: !isSaved, bookmarks: bookmarks[userId] });
  });

  // Delete Post
  app.delete('/api/posts/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const { userId } = req.body;

    const postIndex = posts.findIndex(p => p.id === id);
    if (postIndex === -1) return res.status(404).json({ error: 'Post not found' });

    if (userId && posts[postIndex].userId !== userId) {
      return res.status(403).json({ error: 'You can only delete your own posts.' });
    }

    posts.splice(postIndex, 1);
    comments = comments.filter(c => c.postId !== id);
    res.json({ message: 'Post deleted successfully', postId: id });
  });

  // ==========================================
  // 10. COMMENTS API
  // ==========================================
  app.get('/api/posts/:id/comments', (req: Request, res: Response) => {
    const { id } = req.params;
    const postComments = comments.filter(c => c.postId === id);
    res.json(postComments);
  });

  app.post('/api/posts/:id/comments', (req: Request, res: Response) => {
    const { id } = req.params;
    const { userId, text } = req.body;

    if (!userId || !text || !text.trim()) {
      return res.status(400).json({ error: 'userId and text are required.' });
    }

    const post = posts.find(p => p.id === id);
    if (!post) return res.status(404).json({ error: 'Post not found' });

    const user = users.find(u => u.id === userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const newComment: Comment = {
      id: `comm-${Date.now()}`,
      postId: id,
      userId,
      user: sanitizeUser(user),
      text: text.trim(),
      likes: [],
      createdAt: new Date().toISOString()
    };

    comments.push(newComment);
    post.commentsCount = comments.filter(c => c.postId === id).length;

    if (post.userId !== userId) {
      notifications.unshift({
        id: `notif-${Date.now()}`,
        userId: post.userId,
        sender: sanitizeUser(user),
        type: 'comment',
        postId: post.id,
        postSnippet: post.content.slice(0, 60),
        text: `commented: "${text.slice(0, 45)}..."`,
        isRead: false,
        createdAt: new Date().toISOString()
      });
    }

    res.status(201).json({
      message: 'Comment added successfully',
      comment: newComment,
      commentsCount: post.commentsCount
    });
  });

  app.delete('/api/comments/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const { userId } = req.body;

    const commIndex = comments.findIndex(c => c.id === id);
    if (commIndex === -1) return res.status(404).json({ error: 'Comment not found' });

    const comm = comments[commIndex];
    if (userId && comm.userId !== userId) {
      return res.status(403).json({ error: 'Unauthorized to delete this comment.' });
    }

    const postId = comm.postId;
    comments.splice(commIndex, 1);

    const post = posts.find(p => p.id === postId);
    if (post) {
      post.commentsCount = comments.filter(c => c.postId === postId).length;
    }

    res.json({ message: 'Comment deleted', commentId: id, postId });
  });

  // ==========================================
  // 11. DIRECT MESSAGING & CHAT API
  // ==========================================
  function getConvId(u1: string, u2: string) {
    return [u1, u2].sort().join('-conv-');
  }

  app.get('/api/conversations', (req: Request, res: Response) => {
    const { userId } = req.query;
    if (!userId) return res.status(400).json({ error: 'userId required' });

    const currentUserId = userId as string;
    const user = users.find(u => u.id === currentUserId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    // Generate conversation list for user with all active chat partners
    const otherUsers = users.filter(u => u.id !== currentUserId);
    const convList: Conversation[] = [];

    otherUsers.forEach(other => {
      const convKey = getConvId(currentUserId, other.id);
      const thread = messagesMap[convKey] || [];
      const unreadCount = thread.filter(m => m.receiverId === currentUserId && !m.isRead).length;
      const lastMsg = thread[thread.length - 1];

      if (thread.length > 0 || other.followers.includes(currentUserId) || other.id === 'user-2') {
        convList.push({
          id: convKey,
          participantId: other.id,
          participant: sanitizeUser(other),
          lastMessage: lastMsg ? lastMsg.text : `Start a conversation with ${other.name}`,
          lastMessageTime: lastMsg ? lastMsg.createdAt : other.joinedDate,
          unreadCount,
          isOnline: other.isOnline ?? false
        });
      }
    });

    convList.sort((a, b) => new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime());
    res.json(convList);
  });

  app.get('/api/messages/:conversationId', (req: Request, res: Response) => {
    const { conversationId } = req.params;
    const { userId } = req.query;

    const thread = messagesMap[conversationId] || [];

    // Mark as read if user is reading
    if (userId) {
      thread.forEach(m => {
        if (m.receiverId === userId) m.isRead = true;
      });
    }

    res.json(thread);
  });

  app.post('/api/messages', (req: Request, res: Response) => {
    const { senderId, receiverId, text, mediaUrl, isVoice, audioDuration } = req.body;

    if (!senderId || !receiverId || (!text && !mediaUrl)) {
      return res.status(400).json({ error: 'Sender, receiver, and message content are required' });
    }

    const sender = users.find(u => u.id === senderId);
    const receiver = users.find(u => u.id === receiverId);

    if (!sender || !receiver) return res.status(404).json({ error: 'User not found' });

    const convId = getConvId(senderId, receiverId);
    if (!messagesMap[convId]) messagesMap[convId] = [];

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      conversationId: convId,
      senderId,
      receiverId,
      text: (text || '').trim(),
      mediaUrl,
      isVoice: !!isVoice,
      audioDuration,
      createdAt: new Date().toISOString(),
      isRead: false
    };

    messagesMap[convId].push(newMsg);

    // Simulated Smart Creator Reply if receiver is a simulated persona
    if (['user-1', 'user-2', 'user-3', 'user-4', 'user-5'].includes(receiverId) && senderId !== receiverId) {
      setTimeout(() => {
        const smartReplies = [
          `That sounds awesome! Let's collaborate on this 🚀`,
          `Totally agree! Just checked out your latest update.`,
          `Thanks for reaching out! Super excited to see what we build next ✨`,
          `Great point! I was just discussing this with the design team today.`,
          `Loved your latest post on the feed! Let's keep in touch 🙌`
        ];
        const replyText = smartReplies[Math.floor(Math.random() * smartReplies.length)];
        const autoReply: ChatMessage = {
          id: `msg-${Date.now() + 1}`,
          conversationId: convId,
          senderId: receiverId,
          receiverId: senderId,
          text: replyText,
          createdAt: new Date().toISOString(),
          isRead: false
        };
        messagesMap[convId]?.push(autoReply);
      }, 1400);
    }

    res.status(201).json({ message: 'Message sent', chatMessage: newMsg });
  });

  // ==========================================
  // 12. NOTIFICATIONS API
  // ==========================================
  app.get('/api/notifications', (req: Request, res: Response) => {
    const { userId } = req.query;
    if (!userId) return res.status(400).json({ error: 'userId query parameter is required' });

    const userNotifs = notifications.filter(n => n.userId === userId);
    res.json(userNotifs);
  });

  app.put('/api/notifications/read', (req: Request, res: Response) => {
    const { userId, notifId } = req.body;
    if (!userId) return res.status(400).json({ error: 'userId is required' });

    if (notifId) {
      const notif = notifications.find(n => n.id === notifId && n.userId === userId);
      if (notif) notif.isRead = true;
    } else {
      notifications.forEach(n => {
        if (n.userId === userId) n.isRead = true;
      });
    }

    res.json({ success: true, message: 'Notifications marked as read' });
  });

  // ==========================================
  // 13. CREATOR STUDIO & ANALYTICS API
  // ==========================================
  app.get('/api/stats/creator/:userId', (req: Request, res: Response) => {
    const { userId } = req.params;
    const user = users.find(u => u.id === userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const userPosts = posts.filter(p => p.userId === userId);
    const totalLikes = userPosts.reduce((sum, p) => sum + p.likes.length, 0);
    const totalComments = userPosts.reduce((sum, p) => sum + (p.commentsCount || 0), 0);
    const totalViews = userPosts.reduce((sum, p) => sum + (p.viewsCount || 250), 0);

    const stats = {
      impressions7d: Math.max(totalViews * 12, 14200),
      impressionsGrowth: 28.4,
      profileVisits: user.followers.length * 85 + 420,
      engagementRate: totalViews > 0 ? Number((((totalLikes + totalComments) / totalViews) * 100).toFixed(1)) : 8.4,
      totalLikesReceived: totalLikes,
      totalCommentsReceived: totalComments,
      totalPosts: userPosts.length,
      topPerformingPostId: userPosts[0]?.id || 'post-1',
      dailyViews: [
        { day: 'Mon', views: 1800, likes: 65 },
        { day: 'Tue', views: 2400, likes: 95 },
        { day: 'Wed', views: 3200, likes: 130 },
        { day: 'Thu', views: 2900, likes: 115 },
        { day: 'Fri', views: 4600, likes: 190 },
        { day: 'Sat', views: 3800, likes: 160 },
        { day: 'Sun', views: 3450, likes: 140 }
      ]
    };

    res.json(stats);
  });

  // ==========================================
  // 14. GEMINI AI POST COPILOT API
  // ==========================================
  app.post('/api/ai/generate-post', async (req: Request, res: Response) => {
    const { topic, tone = 'engaging', format = 'standard' } = req.body;

    if (!topic || !topic.trim()) {
      return res.status(400).json({ error: 'Topic or prompt is required' });
    }

    try {
      const ai = getGeminiClient();
      if (ai) {
        const prompt = `You are a world-class social media copywriter and creator for a developer & designer social platform.
Write an engaging post about: "${topic}".
Tone style: ${tone} (Options: tech-visionary, witty-punchy, educational, storytelling).
Format: ${format}.
Include 3-4 trending relevant hashtags. Keep it concise (max 220 words), well spaced, with tasteful emojis. Do not output surrounding quotes.`;

        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt
        });

        const generatedText = response.text || '';
        return res.json({ content: generatedText, source: 'Gemini 2.5 Flash AI' });
      }
    } catch (err) {
      console.warn('Gemini API call fallback:', err);
    }

    // Intelligent Offline Template Generator Fallback
    const templates: Record<string, string[]> = {
      tech: [
        `Excited to share our latest breakthrough in ${topic}! 🚀 Reduced memory footprint by 40% and improved latency to single-digit milliseconds.\n\nKey takeaways:\n1. Keep architecture modular\n2. Minimize unneeded state\n3. Prioritize developer ergonomics\n\nWhat are your thoughts on this approach? #tech #webdev #engineering #javascript`,
        `Deep dive into ${topic} today! 💡 If you're building modern high-scale apps, here is the architectural principle that changes everything: simple declarative patterns beat complex abstractions every single time.\n\nDrop your questions below! 👇 #coding #cloud #softwarearchitecture`
      ],
      creative: [
        `Exploring the design philosophy behind ${topic} ✨ Notice how intentional white space and high-contrast typography elevate the entire product feel.\n\nNever underestimate the power of thoughtful micro-interactions! 🎨 #design #uiux #creativity #productdesign`,
        `Fresh perspective on ${topic} 📸 Balancing visual aesthetics with WCAG accessibility standards makes interfaces feel effortless.\n\nWhat's your go-to design inspiration this week? #designsystems #art #typography`
      ]
    };

    const pool = tone.includes('tech') ? templates.tech : templates.creative;
    const fallbackText = pool[Math.floor(Math.random() * pool.length)];

    return res.json({
      content: fallbackText,
      source: 'Intelligent Creator Engine'
    });
  });

  // Trends & Summary Stats
  app.get('/api/trends', (req: Request, res: Response) => {
    res.json([
      { tag: 'FullStackDev', category: 'Technology · Trending', postsCount: 14200 },
      { tag: 'React19', category: 'Web Development', postsCount: 9840 },
      { tag: 'SocialConnect', category: 'Community Spotlight', postsCount: 7520 },
      { tag: 'TailwindCSS', category: 'UI Engineering', postsCount: 6300 },
      { tag: 'OpenSourceAI', category: 'Artificial Intelligence', postsCount: 18900 },
      { tag: 'DesignSystems', category: 'UI/UX Design', postsCount: 5410 },
      { tag: 'CyberpunkVibes', category: 'Art & Photography', postsCount: 4210 }
    ]);
  });

  app.get('/api/stats', (req: Request, res: Response) => {
    res.json({
      totalUsers: users.length,
      totalPosts: posts.length,
      totalStories: stories.length,
      totalComments: comments.length,
      activeNotifications: notifications.length,
      technologies: [
        'Node.js & Express.js REST API',
        'React 19 & TypeScript',
        'Tailwind CSS v4 & Motion Physics',
        'Interactive Polls & Code Blocks Engine',
        '24H Stories & Immersive Viewer',
        'Direct Messaging & Real-Time Chat',
        'Creator Studio & Analytics Dashboard',
        'Gemini 2.5 AI Post Copilot'
      ],
      status: 'All Core & Advanced Features Verified'
    });
  });

  // System Backup & Reset
  app.get('/api/system/export-data', (req: Request, res: Response) => {
    res.json({
      exportedAt: new Date().toISOString(),
      users: users.map(sanitizeUser),
      posts,
      stories,
      comments,
      notifications
    });
  });

  app.post('/api/system/reset-seed', (req: Request, res: Response) => {
    const seed = getInitialSeed();
    users = seed.seedUsers;
    stories = seed.seedStories;
    posts = seed.seedPosts;
    comments = seed.seedComments;
    notifications = seed.seedNotifications;
    messagesMap = seed.seedMessages;
    bookmarks = { 'user-1': ['post-2'] };

    res.json({ message: 'Database reset to initial rich demo state', success: true });
  });

  // ==========================================
  // VITE DEV / PRODUCTION MIDDLEWARE
  // ==========================================
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 SocialConnect Advanced Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
