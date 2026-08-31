import { User, Post, Trend, Notification, Story, Conversation, ChatMessage, CreatorStats } from '../types';

export const INITIAL_USERS: User[] = [
  {
    id: 'user-1',
    username: 'sarah_tech',
    name: 'Sarah Chen',
    email: 'sarah@socialconnect.io',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
    coverImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80',
    bio: 'Senior Full Stack Engineer & Cloud Architect 🚀 Building modern scalable web apps with React 19, Node.js, and AI models. Coffee enthusiast ☕️',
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
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80',
    coverImage: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1200&auto=format&fit=crop&q=80',
    bio: 'Product Designer & Frontend Hacker 🎨 Exploring typography, 3D web graphics, and micro-interactions. Building design systems at scale.',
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
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&auto=format&fit=crop&q=80',
    coverImage: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=1200&auto=format&fit=crop&q=80',
    bio: 'UI/UX Visual Artist & Creative Technologist. Sharing daily design inspiration, Figma plugins, and accessible color palettes.',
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
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=200&auto=format&fit=crop&q=80',
    coverImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&auto=format&fit=crop&q=80',
    bio: 'AI Researcher & Data Engineer. Prompt engineer, LLM fine-tuner, and open-source models explorer. Vector databases geek 🤖',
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

export const INITIAL_STORIES: Story[] = [
  {
    id: 'story-1',
    userId: 'user-1',
    user: INITIAL_USERS[0],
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
    user: INITIAL_USERS[1],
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
    user: INITIAL_USERS[2],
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
    user: INITIAL_USERS[3],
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
    user: INITIAL_USERS[4],
    mediaUrl: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=800&auto=format&fit=crop&q=80',
    backgroundGradient: 'from-cyan-500 via-blue-600 to-indigo-900',
    text: 'Night lights of Kabukicho captured in 35mm f/1.4 📸✨',
    tag: 'Photography',
    createdAt: new Date(Date.now() - 1000 * 60 * 420).toISOString(),
    seenBy: []
  }
];

export const INITIAL_POSTS: Post[] = [
  {
    id: 'post-1',
    userId: 'user-1',
    user: INITIAL_USERS[0],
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
    user: INITIAL_USERS[1],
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
    user: INITIAL_USERS[2],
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
    user: INITIAL_USERS[3],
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
    user: INITIAL_USERS[4],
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

export const INITIAL_COMMENTS: Record<string, { id: string; postId: string; userId: string; user: User; text: string; likes: string[]; createdAt: string }[]> = {
  'post-1': [
    {
      id: 'comm-1',
      postId: 'post-1',
      userId: 'user-2',
      user: INITIAL_USERS[1],
      text: 'Phenomenal work Sarah! That rate-limiter middleware is super elegant and lightweight.',
      likes: ['user-1'],
      createdAt: new Date(Date.now() - 1000 * 60 * 25).toISOString()
    },
    {
      id: 'comm-2',
      postId: 'post-1',
      userId: 'user-3',
      user: INITIAL_USERS[2],
      text: 'The architecture diagram looks super clean! Congrats on the release 🚀',
      likes: [],
      createdAt: new Date(Date.now() - 1000 * 60 * 18).toISOString()
    },
    {
      id: 'comm-3',
      postId: 'post-1',
      userId: 'user-4',
      user: INITIAL_USERS[3],
      text: 'Are you leveraging Redis streams or in-memory ring buffers for the event queues?',
      likes: ['user-1'],
      createdAt: new Date(Date.now() - 1000 * 60 * 10).toISOString()
    }
  ],
  'post-2': [
    {
      id: 'comm-4',
      postId: 'post-2',
      userId: 'user-1',
      user: INITIAL_USERS[0],
      text: 'Voted for Tailwind + Radix. The flexibility for accessible primitives without bloat is unbeatable!',
      likes: ['user-2'],
      createdAt: new Date(Date.now() - 1000 * 60 * 90).toISOString()
    },
    {
      id: 'comm-5',
      postId: 'post-2',
      userId: 'user-3',
      user: INITIAL_USERS[2],
      text: 'Figma tokens mapped directly to CSS variables gives design and engineering 1:1 parity 👌',
      likes: [],
      createdAt: new Date(Date.now() - 1000 * 60 * 70).toISOString()
    }
  ]
};

export const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv-1',
    participantId: 'user-2',
    participant: INITIAL_USERS[1],
    lastMessage: 'The new UI animations look super crisp! Check out this spring physics snippet.',
    lastMessageTime: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
    unreadCount: 1,
    isOnline: true
  },
  {
    id: 'conv-2',
    participantId: 'user-3',
    participant: INITIAL_USERS[2],
    lastMessage: 'Are we still on for the Figma token review at 3 PM?',
    lastMessageTime: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    unreadCount: 0,
    isOnline: false
  },
  {
    id: 'conv-3',
    participantId: 'user-4',
    participant: INITIAL_USERS[3],
    lastMessage: 'Sent you the benchmark results for local embeddings!',
    lastMessageTime: new Date(Date.now() - 1000 * 60 * 360).toISOString(),
    unreadCount: 0,
    isOnline: true
  }
];

export const INITIAL_MESSAGES: Record<string, ChatMessage[]> = {
  'conv-1': [
    {
      id: 'msg-1',
      conversationId: 'conv-1',
      senderId: 'user-2',
      receiverId: 'user-1',
      text: 'Hey Sarah! Loved your post on distributed backend architecture 🚀',
      createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
      isRead: true
    },
    {
      id: 'msg-2',
      conversationId: 'conv-1',
      senderId: 'user-1',
      receiverId: 'user-2',
      text: 'Thanks Alex! We spent a lot of time getting latency down under 10ms.',
      createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
      isRead: true
    },
    {
      id: 'msg-3',
      conversationId: 'conv-1',
      senderId: 'user-2',
      receiverId: 'user-1',
      text: 'The new UI animations look super crisp! Check out this spring physics snippet.',
      createdAt: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
      isRead: false
    }
  ],
  'conv-2': [
    {
      id: 'msg-4',
      conversationId: 'conv-2',
      senderId: 'user-3',
      receiverId: 'user-1',
      text: 'Hi Sarah! Are we still on for the Figma token review at 3 PM?',
      createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
      isRead: true
    }
  ],
  'conv-3': [
    {
      id: 'msg-5',
      conversationId: 'conv-3',
      senderId: 'user-4',
      receiverId: 'user-1',
      text: 'Sent you the benchmark results for local embeddings!',
      createdAt: new Date(Date.now() - 1000 * 60 * 360).toISOString(),
      isRead: true
    }
  ]
};

export const INITIAL_CREATOR_STATS: CreatorStats = {
  impressions7d: 28450,
  impressionsGrowth: 24.8,
  profileVisits: 1420,
  engagementRate: 8.6,
  totalLikesReceived: 890,
  totalCommentsReceived: 145,
  topPerformingPostId: 'post-1',
  dailyViews: [
    { day: 'Mon', views: 2400, likes: 75 },
    { day: 'Tue', views: 3200, likes: 110 },
    { day: 'Wed', views: 4100, likes: 145 },
    { day: 'Thu', views: 3800, likes: 130 },
    { day: 'Fri', views: 5600, likes: 210 },
    { day: 'Sat', views: 4900, likes: 180 },
    { day: 'Sun', views: 4450, likes: 160 }
  ]
};

export const INITIAL_TRENDS: Trend[] = [
  { tag: 'FullStackDev', category: 'Technology · Trending', postsCount: 14200 },
  { tag: 'React19', category: 'Web Development', postsCount: 9840 },
  { tag: 'SocialConnect', category: 'Community Spotlight', postsCount: 7520 },
  { tag: 'TailwindCSS', category: 'UI Engineering', postsCount: 6300 },
  { tag: 'OpenSourceAI', category: 'Artificial Intelligence', postsCount: 18900 },
  { tag: 'DesignSystems', category: 'UI/UX Design', postsCount: 5410 },
  { tag: 'CyberpunkVibes', category: 'Art & Photography', postsCount: 4210 }
];

export const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: 'notif-1',
    userId: 'user-1',
    sender: INITIAL_USERS[1],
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
    sender: INITIAL_USERS[2],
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
    sender: INITIAL_USERS[4],
    type: 'follow',
    text: 'started following you.',
    isRead: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 300).toISOString()
  },
  {
    id: 'notif-4',
    userId: 'user-1',
    sender: INITIAL_USERS[2],
    type: 'repost',
    postId: 'post-3',
    postSnippet: 'Completely agree with this architecture strategy...',
    text: 'quoted and reshared your post to their 1.2k followers.',
    isRead: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 200).toISOString()
  }
];

export const PRESET_IMAGES = [
  { label: 'Code & Screen', url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1000&auto=format&fit=crop&q=80' },
  { label: 'Modern Workspace', url: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=1000&auto=format&fit=crop&q=80' },
  { label: 'Creative Studio', url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=1000&auto=format&fit=crop&q=80' },
  { label: 'Abstract AI Tech', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1000&auto=format&fit=crop&q=80' },
  { label: 'Neon City', url: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=1000&auto=format&fit=crop&q=80' },
  { label: 'Coffee & Journal', url: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=1000&auto=format&fit=crop&q=80' },
  { label: 'Mountain Hike', url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1000&auto=format&fit=crop&q=80' }
];

export const PRESET_GRADIENTS = [
  { id: 'sunset', label: 'Sunset Glow', css: 'from-amber-500 via-rose-500 to-indigo-600' },
  { id: 'cyber', label: 'Cyberpunk', css: 'from-fuchsia-600 via-purple-600 to-cyan-500' },
  { id: 'emerald', label: 'Aurora Emerald', css: 'from-emerald-500 via-teal-600 to-indigo-700' },
  { id: 'cosmic', label: 'Cosmic Violet', css: 'from-indigo-600 via-purple-700 to-pink-600' },
  { id: 'ocean', label: 'Deep Ocean', css: 'from-cyan-500 via-blue-600 to-slate-900' },
  { id: 'fire', label: 'Solar Flare', css: 'from-orange-500 via-red-600 to-amber-700' }
];

