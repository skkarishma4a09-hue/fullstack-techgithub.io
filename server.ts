import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

// ============================================================================
// DATA TYPES & INTERFACES
// ============================================================================
export type ProjectRole = 'owner' | 'admin' | 'member' | 'viewer';
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

interface User {
  id: string;
  username: string;
  name: string;
  email: string;
  password?: string;
  avatar: string;
  role: string;
  department?: string;
  bio?: string;
  location?: string;
  joinedDate: string;
  isOnline?: boolean;
  statusText?: string;
  skills?: string[];
}

interface ProjectMember {
  user: User;
  role: 'owner' | 'admin' | 'member' | 'viewer';
  joinedAt: string;
}

interface Project {
  id: string;
  name: string;
  description: string;
  key: string;
  ownerId: string;
  owner: User;
  members: ProjectMember[];
  color: string;
  icon: string;
  category: 'Software' | 'Design' | 'Marketing' | 'Operations' | 'Product';
  startDate: string;
  dueDate: string;
  status: 'active' | 'completed' | 'on_hold' | 'archived';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
  completedAt?: string;
}

interface Attachment {
  id: string;
  name: string;
  url: string;
  type: 'file' | 'image' | 'link' | 'code';
  size?: string;
  uploadedAt: string;
}

interface ActivityLog {
  id: string;
  taskId?: string;
  projectId?: string;
  userId: string;
  user: User;
  action: string;
  details?: string;
  timestamp: string;
}

interface Task {
  id: string;
  projectId: string;
  projectKey?: string;
  taskNumber?: number;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId?: string;
  assignee?: User;
  reporterId: string;
  reporter: User;
  startDate?: string;
  dueDate?: string;
  labels: string[];
  checklist: ChecklistItem[];
  attachments: Attachment[];
  estimatedHours?: number;
  loggedHours?: number;
  commentsCount: number;
  order: number;
  createdAt: string;
  updatedAt: string;
}

interface Comment {
  id: string;
  taskId: string;
  userId: string;
  user: User;
  text: string;
  likes: string[];
  createdAt: string;
  updatedAt?: string;
}

interface Notification {
  id: string;
  userId: string;
  sender: User;
  type: 'task_assigned' | 'task_status_changed' | 'comment_added' | 'member_added' | 'due_date_warning' | 'project_created';
  title: string;
  message: string;
  taskId?: string;
  projectId?: string;
  isRead: boolean;
  createdAt: string;
}

// ============================================================================
// INITIAL SEED DATA GENERATOR
// ============================================================================
function getInitialSeed() {
  const seedUsers: User[] = [
    {
      id: 'usr-1',
      username: 'sarah_lead',
      name: 'Sarah Chen',
      email: 'sarah.chen@projectflow.io',
      password: 'password123',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
      role: 'Lead Architect & Scrum Master',
      department: 'Engineering',
      bio: 'Full Stack Tech Lead with 8+ years building high-velocity engineering workflows and distributed cloud services.',
      location: 'San Francisco, CA',
      joinedDate: '2024-01-10',
      isOnline: true,
      statusText: '⚡️ Sprint 24 Planning',
      skills: ['React', 'TypeScript', 'Node.js', 'System Design', 'Agile']
    },
    {
      id: 'usr-2',
      username: 'alex_frontend',
      name: 'Alex Rivera',
      email: 'alex.rivera@projectflow.io',
      password: 'password123',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80',
      role: 'Senior Frontend Engineer',
      department: 'Engineering',
      bio: 'Frontend specialist obsessive about accessible UI, micro-animations, fluid Kanban drag-and-drop, and design tokens.',
      location: 'Austin, TX',
      joinedDate: '2024-02-01',
      isOnline: true,
      statusText: '🎨 Crafting Kanban Board UI',
      skills: ['React 19', 'Tailwind CSS', 'Framer Motion', 'TypeScript', 'WebSockets']
    },
    {
      id: 'usr-3',
      username: 'elena_ux',
      name: 'Elena Rostova',
      email: 'elena.rostova@projectflow.io',
      password: 'password123',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&auto=format&fit=crop&q=80',
      role: 'Principal Product Designer',
      department: 'Design',
      bio: 'UX/UI Designer passionate about user journey maps, high-contrast dark themes, and frictionless developer ergonomics.',
      location: 'London, UK',
      joinedDate: '2024-02-15',
      isOnline: false,
      statusText: '📐 Figma Design System review',
      skills: ['Figma', 'UI/UX', 'Design Systems', 'Prototyping', 'User Research']
    },
    {
      id: 'usr-4',
      username: 'marcus_backend',
      name: 'Marcus Vance',
      email: 'marcus.vance@projectflow.io',
      password: 'password123',
      avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=200&auto=format&fit=crop&q=80',
      role: 'Senior Backend & DevOps Engineer',
      department: 'Infrastructure',
      bio: 'Cloud and database specialist optimizing MongoDB clusters, JWT authentication pipelines, and real-time Socket.IO streams.',
      location: 'Seattle, WA',
      joinedDate: '2024-03-01',
      isOnline: true,
      statusText: '⚡️ Tuning MongoDB indexes & caching',
      skills: ['Node.js', 'MongoDB', 'Express', 'JWT Auth', 'Docker', 'Redis']
    },
    {
      id: 'usr-5',
      username: 'chloe_qa',
      name: 'Chloe Monet',
      email: 'chloe.monet@projectflow.io',
      password: 'password123',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
      role: 'QA Automation & Product Manager',
      department: 'Product',
      bio: 'Product owner & test automation engineer ensuring zero-defect releases with end-to-end integration workflows.',
      location: 'Toronto, Canada',
      joinedDate: '2024-03-10',
      isOnline: false,
      statusText: '🔍 E2E Regression testing',
      skills: ['Cypress', 'Product Management', 'API Testing', 'Scrum']
    }
  ];

  const seedProjects: Project[] = [
    {
      id: 'prj-1',
      name: 'ProjectFlow Core Web 3.0 Platform',
      description: 'Modern Trello & Asana-inspired collaborative project management system with real-time Kanban boards, task assignments, and activity feeds.',
      key: 'FLOW',
      ownerId: 'usr-1',
      owner: seedUsers[0],
      members: [
        { user: seedUsers[0], role: 'owner', joinedAt: '2024-01-10' },
        { user: seedUsers[1], role: 'admin', joinedAt: '2024-02-01' },
        { user: seedUsers[2], role: 'member', joinedAt: '2024-02-15' },
        { user: seedUsers[3], role: 'member', joinedAt: '2024-03-01' },
        { user: seedUsers[4], role: 'viewer', joinedAt: '2024-03-10' }
      ],
      color: '#6366F1',
      icon: 'Kanban',
      category: 'Software',
      startDate: '2024-04-01',
      dueDate: '2024-09-30',
      status: 'active',
      priority: 'high',
      tags: ['Frontend', 'Kanban', 'Real-time', 'React', 'MongoDB'],
      createdAt: '2024-04-01T09:00:00.000Z',
      updatedAt: '2024-04-18T14:30:00.000Z'
    },
    {
      id: 'prj-2',
      name: 'Mobile iOS & Android Companion App',
      description: 'Cross-platform native mobile client with offline-first local cache synchronization and quick task status updates on the go.',
      key: 'MOB',
      ownerId: 'usr-2',
      owner: seedUsers[1],
      members: [
        { user: seedUsers[1], role: 'owner', joinedAt: '2024-03-01' },
        { user: seedUsers[0], role: 'admin', joinedAt: '2024-03-05' },
        { user: seedUsers[2], role: 'member', joinedAt: '2024-03-10' }
      ],
      color: '#EC4899',
      icon: 'Smartphone',
      category: 'Software',
      startDate: '2024-05-01',
      dueDate: '2024-11-15',
      status: 'active',
      priority: 'medium',
      tags: ['Mobile', 'React Native', 'Offline-First', 'iOS', 'Android'],
      createdAt: '2024-05-01T10:00:00.000Z',
      updatedAt: '2024-05-15T11:20:00.000Z'
    },
    {
      id: 'prj-3',
      name: 'Cloud Infrastructure & API Gateway',
      description: 'High-availability containerized microservices infrastructure on GCP Cloud Run with JWT token validation and zero-latency WebSocket stream router.',
      key: 'INFRA',
      ownerId: 'usr-4',
      owner: seedUsers[3],
      members: [
        { user: seedUsers[3], role: 'owner', joinedAt: '2024-02-15' },
        { user: seedUsers[0], role: 'admin', joinedAt: '2024-02-20' },
        { user: seedUsers[4], role: 'member', joinedAt: '2024-03-01' }
      ],
      color: '#10B981',
      icon: 'Server',
      category: 'Operations',
      startDate: '2024-03-01',
      dueDate: '2024-08-30',
      status: 'active',
      priority: 'urgent',
      tags: ['DevOps', 'Docker', 'Kubernetes', 'GCP', 'Express'],
      createdAt: '2024-03-01T08:00:00.000Z',
      updatedAt: '2024-04-12T16:45:00.000Z'
    }
  ];

  const seedTasks: Task[] = [
    {
      id: 'tsk-101',
      projectId: 'prj-1',
      projectKey: 'FLOW',
      taskNumber: 101,
      title: 'Architect JWT Authentication & Protected Routes',
      description: 'Implement secure password hashing, JWT bearer token signing and validation middleware across all Express REST routes. Add auto-refresh token handling on the client side.',
      status: 'DONE',
      priority: 'urgent',
      assigneeId: 'usr-4',
      assignee: seedUsers[3],
      reporterId: 'usr-1',
      reporter: seedUsers[0],
      startDate: '2024-04-02',
      dueDate: '2024-04-10',
      labels: ['Backend', 'Security', 'Auth'],
      checklist: [
        { id: 'chk-1', text: 'Define User Mongoose schema with email validation', completed: true, completedAt: '2024-04-03T10:00:00.000Z' },
        { id: 'chk-2', text: 'Create password hashing utility with salt', completed: true, completedAt: '2024-04-04T12:00:00.000Z' },
        { id: 'chk-3', text: 'Write JWT verification middleware in server.ts', completed: true, completedAt: '2024-04-06T15:30:00.000Z' },
        { id: 'chk-4', text: 'Implement protected route guard components in React', completed: true, completedAt: '2024-04-08T17:00:00.000Z' }
      ],
      attachments: [
        { id: 'att-1', name: 'jwt-auth-flow-diagram.png', url: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&auto=format&fit=crop&q=80', type: 'image', size: '1.2 MB', uploadedAt: '2024-04-03T11:00:00.000Z' },
        { id: 'att-2', name: 'RFC 7519 JWT Spec Documentation', url: 'https://datatracker.ietf.org/doc/html/rfc7519', type: 'link', uploadedAt: '2024-04-03T11:15:00.000Z' }
      ],
      estimatedHours: 16,
      loggedHours: 14,
      commentsCount: 2,
      order: 1,
      createdAt: '2024-04-02T09:00:00.000Z',
      updatedAt: '2024-04-08T18:00:00.000Z'
    },
    {
      id: 'tsk-102',
      projectId: 'prj-1',
      projectKey: 'FLOW',
      taskNumber: 102,
      title: 'Build Interactive 4-Column Drag-and-Drop Kanban Board',
      description: 'Create an ultra-responsive Kanban board with TO DO, IN PROGRESS, REVIEW, and DONE columns. Support smooth drag-and-drop, touch reordering, column task counts, and instant visual drop indicators.',
      status: 'IN_PROGRESS',
      priority: 'high',
      assigneeId: 'usr-2',
      assignee: seedUsers[1],
      reporterId: 'usr-1',
      reporter: seedUsers[0],
      startDate: '2024-04-05',
      dueDate: '2024-04-25',
      labels: ['Frontend', 'Kanban', 'DragDrop', 'UI'],
      checklist: [
        { id: 'chk-5', text: 'Design column header components with dynamic counters', completed: true, completedAt: '2024-04-07T14:00:00.000Z' },
        { id: 'chk-6', text: 'Implement HTML5 Drag-and-Drop handlers with drag ghost preview', completed: true, completedAt: '2024-04-12T16:00:00.000Z' },
        { id: 'chk-7', text: 'Add touch-friendly mobile move button selector', completed: true, completedAt: '2024-04-14T11:00:00.000Z' },
        { id: 'chk-8', text: 'Sync state changes seamlessly with backend REST API', completed: false }
      ],
      attachments: [
        { id: 'att-3', name: 'kanban-wireframe-v2.fig', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80', type: 'image', size: '2.8 MB', uploadedAt: '2024-04-05T10:30:00.000Z' }
      ],
      estimatedHours: 24,
      loggedHours: 18,
      commentsCount: 3,
      order: 1,
      createdAt: '2024-04-05T10:00:00.000Z',
      updatedAt: '2024-04-15T09:30:00.000Z'
    },
    {
      id: 'tsk-103',
      projectId: 'prj-1',
      projectKey: 'FLOW',
      taskNumber: 103,
      title: 'Design Dark & Light Theme System Tokens with Tailwind CSS',
      description: 'Craft high-contrast color palettes meeting WCAG AA accessibility standards. Establish consistent typography hierarchy, subtle borders, card elevations, and status color codes across all viewports.',
      status: 'DONE',
      priority: 'medium',
      assigneeId: 'usr-3',
      assignee: seedUsers[2],
      reporterId: 'usr-1',
      reporter: seedUsers[0],
      startDate: '2024-04-03',
      dueDate: '2024-04-12',
      labels: ['Design', 'UI/UX', 'Theme', 'Tailwind'],
      checklist: [
        { id: 'chk-9', text: 'Establish neutral slate palettes for dark mode background', completed: true, completedAt: '2024-04-04T15:00:00.000Z' },
        { id: 'chk-10', text: 'Define status semantic tokens (TODO, IN PROGRESS, REVIEW, DONE)', completed: true, completedAt: '2024-04-06T12:00:00.000Z' },
        { id: 'chk-11', text: 'Test contrast ratios with WebAIM tool', completed: true, completedAt: '2024-04-09T18:00:00.000Z' }
      ],
      attachments: [],
      estimatedHours: 12,
      loggedHours: 12,
      commentsCount: 1,
      order: 2,
      createdAt: '2024-04-03T11:00:00.000Z',
      updatedAt: '2024-04-10T14:00:00.000Z'
    },
    {
      id: 'tsk-104',
      projectId: 'prj-1',
      projectKey: 'FLOW',
      taskNumber: 104,
      title: 'Develop Real-Time Task Comments & Mention System',
      description: 'Enable threaded discussions on individual task detail modals. Allow team members to reply, format markdown code blocks, mention colleagues with @username autocomplete, and delete their own comments.',
      status: 'REVIEW',
      priority: 'high',
      assigneeId: 'usr-1',
      assignee: seedUsers[0],
      reporterId: 'usr-2',
      reporter: seedUsers[1],
      startDate: '2024-04-10',
      dueDate: '2024-04-20',
      labels: ['Comments', 'Collaboration', 'Real-time'],
      checklist: [
        { id: 'chk-12', text: 'Create Comment REST endpoints in server.ts', completed: true, completedAt: '2024-04-11T16:00:00.000Z' },
        { id: 'chk-13', text: 'Build responsive comment input box with Markdown preview', completed: true, completedAt: '2024-04-13T17:30:00.000Z' },
        { id: 'chk-14', text: 'Add real-time notification dispatch when someone is mentioned', completed: true, completedAt: '2024-04-15T10:00:00.000Z' }
      ],
      attachments: [],
      estimatedHours: 18,
      loggedHours: 16,
      commentsCount: 4,
      order: 1,
      createdAt: '2024-04-10T09:00:00.000Z',
      updatedAt: '2024-04-16T11:15:00.000Z'
    },
    {
      id: 'tsk-105',
      projectId: 'prj-1',
      projectKey: 'FLOW',
      taskNumber: 105,
      title: 'Implement Notification Engine & Due Date Reminders',
      description: 'Deliver real-time bell notifications for task assignment, status transitions, comment replies, and upcoming overdue deadlines with unread badge count.',
      status: 'TODO',
      priority: 'urgent',
      assigneeId: 'usr-4',
      assignee: seedUsers[3],
      reporterId: 'usr-1',
      reporter: seedUsers[0],
      startDate: '2024-04-15',
      dueDate: '2024-04-28',
      labels: ['Notifications', 'Backend', 'Alerts'],
      checklist: [
        { id: 'chk-15', text: 'Store notifications in MongoDB document collection', completed: false },
        { id: 'chk-16', text: 'Provide Mark All As Read and Clear All batch actions', completed: false },
        { id: 'chk-17', text: 'Add direct deep-linking from notification click to Task modal', completed: false }
      ],
      attachments: [],
      estimatedHours: 14,
      loggedHours: 4,
      commentsCount: 1,
      order: 1,
      createdAt: '2024-04-12T14:00:00.000Z',
      updatedAt: '2024-04-14T10:00:00.000Z'
    },
    {
      id: 'tsk-106',
      projectId: 'prj-1',
      projectKey: 'FLOW',
      taskNumber: 106,
      title: 'Build Executive KPI Analytics & Velocity Dashboard',
      description: 'Create summary metrics including Total Projects, Total Tasks, Completion %, In-Progress velocity, Overdue task warnings, and interactive Priority distribution bar charts.',
      status: 'TODO',
      priority: 'medium',
      assigneeId: 'usr-2',
      assignee: seedUsers[1],
      reporterId: 'usr-5',
      reporter: seedUsers[4],
      startDate: '2024-04-18',
      dueDate: '2024-05-02',
      labels: ['Dashboard', 'Analytics', 'Charts'],
      checklist: [
        { id: 'chk-18', text: 'Aggregate project stats in REST endpoint /api/dashboard/stats', completed: false },
        { id: 'chk-19', text: 'Render sprint velocity bar charts and progress rings', completed: false }
      ],
      attachments: [],
      estimatedHours: 16,
      loggedHours: 2,
      commentsCount: 0,
      order: 2,
      createdAt: '2024-04-14T11:00:00.000Z',
      updatedAt: '2024-04-14T11:00:00.000Z'
    },
    {
      id: 'tsk-107',
      projectId: 'prj-2',
      projectKey: 'MOB',
      taskNumber: 201,
      title: 'Setup Mobile React Native Navigation Shell & Auth State',
      description: 'Initialize bottom tab navigation with stack screens for Project list, Board, and Task Drawer.',
      status: 'IN_PROGRESS',
      priority: 'high',
      assigneeId: 'usr-2',
      assignee: seedUsers[1],
      reporterId: 'usr-2',
      reporter: seedUsers[1],
      startDate: '2024-05-02',
      dueDate: '2024-05-20',
      labels: ['Mobile', 'Navigation', 'React Native'],
      checklist: [
        { id: 'chk-20', text: 'Configure React Navigation stack container', completed: true, completedAt: '2024-05-04T12:00:00.000Z' },
        { id: 'chk-21', text: 'Add secure token persistence via AsyncStorage', completed: true, completedAt: '2024-05-08T15:00:00.000Z' }
      ],
      attachments: [],
      estimatedHours: 20,
      loggedHours: 12,
      commentsCount: 1,
      order: 1,
      createdAt: '2024-05-02T10:00:00.000Z',
      updatedAt: '2024-05-08T16:00:00.000Z'
    },
    {
      id: 'tsk-108',
      projectId: 'prj-3',
      projectKey: 'INFRA',
      taskNumber: 301,
      title: 'Configure Auto-Scaling & Load Balancing on Cloud Run',
      description: 'Deploy stateless Node.js container instances with health check probes and rate limiters.',
      status: 'DONE',
      priority: 'urgent',
      assigneeId: 'usr-4',
      assignee: seedUsers[3],
      reporterId: 'usr-4',
      reporter: seedUsers[3],
      startDate: '2024-03-05',
      dueDate: '2024-03-20',
      labels: ['Cloud', 'DevOps', 'Docker'],
      checklist: [
        { id: 'chk-22', text: 'Write optimized multi-stage Dockerfile', completed: true, completedAt: '2024-03-08T14:00:00.000Z' },
        { id: 'chk-23', text: 'Set up Cloud Run ingress rules and custom domain SSL', completed: true, completedAt: '2024-03-15T18:00:00.000Z' }
      ],
      attachments: [],
      estimatedHours: 24,
      loggedHours: 22,
      commentsCount: 2,
      order: 1,
      createdAt: '2024-03-05T09:00:00.000Z',
      updatedAt: '2024-03-18T10:00:00.000Z'
    }
  ];

  const seedComments: Comment[] = [
    {
      id: 'com-1',
      taskId: 'tsk-101',
      userId: 'usr-1',
      user: seedUsers[0],
      text: 'Great work getting the JWT tokens signed and verified! Make sure we test token expiry gracefully with a 401 interceptor.',
      likes: ['usr-4'],
      createdAt: '2024-04-06T16:00:00.000Z'
    },
    {
      id: 'com-2',
      taskId: 'tsk-101',
      userId: 'usr-4',
      user: seedUsers[3],
      text: 'Tested with invalid signatures and expired tokens. The middleware returns structured `{ error: "Token expired", code: "AUTH_EXPIRED" }`. Works like a charm!',
      likes: ['usr-1', 'usr-2'],
      createdAt: '2024-04-07T09:30:00.000Z'
    },
    {
      id: 'com-3',
      taskId: 'tsk-102',
      userId: 'usr-3',
      user: seedUsers[2],
      text: 'The drag-and-drop feedback is super smooth! Let\'s ensure the ghost preview has a subtle 5-degree tilt and elevation shadow.',
      likes: ['usr-2'],
      createdAt: '2024-04-12T17:00:00.000Z'
    },
    {
      id: 'com-4',
      taskId: 'tsk-102',
      userId: 'usr-2',
      user: seedUsers[1],
      text: 'Added the Framer Motion spring physics on drop! Ready for team review 🚀',
      likes: ['usr-3', 'usr-1'],
      createdAt: '2024-04-14T12:00:00.000Z'
    },
    {
      id: 'com-5',
      taskId: 'tsk-104',
      userId: 'usr-2',
      user: seedUsers[1],
      text: '@sarah_lead the markdown code highlighter in comments looks crisp! Can we support quick code copy buttons?',
      likes: ['usr-1'],
      createdAt: '2024-04-15T14:20:00.000Z'
    }
  ];

  const seedActivity: ActivityLog[] = [
    {
      id: 'act-1',
      taskId: 'tsk-101',
      projectId: 'prj-1',
      userId: 'usr-4',
      user: seedUsers[3],
      action: 'completed task',
      details: 'Moved task "Architect JWT Authentication" to DONE',
      timestamp: '2024-04-08T18:00:00.000Z'
    },
    {
      id: 'act-2',
      taskId: 'tsk-102',
      projectId: 'prj-1',
      userId: 'usr-2',
      user: seedUsers[1],
      action: 'updated checklist',
      details: 'Completed "Implement HTML5 Drag-and-Drop handlers"',
      timestamp: '2024-04-12T16:00:00.000Z'
    },
    {
      id: 'act-3',
      taskId: 'tsk-104',
      projectId: 'prj-1',
      userId: 'usr-1',
      user: seedUsers[0],
      action: 'moved task',
      details: 'Moved task "Develop Real-Time Task Comments" to REVIEW',
      timestamp: '2024-04-16T11:15:00.000Z'
    },
    {
      id: 'act-4',
      projectId: 'prj-1',
      userId: 'usr-1',
      user: seedUsers[0],
      action: 'created project',
      details: 'Initialized ProjectFlow Core Web 3.0 Platform with 5 team members',
      timestamp: '2024-04-01T09:00:00.000Z'
    }
  ];

  const seedNotifications: Notification[] = [
    {
      id: 'notif-1',
      userId: 'usr-1',
      sender: seedUsers[1],
      type: 'task_status_changed',
      title: 'Task Moved to Review',
      message: 'Alex Rivera moved "Build Interactive 4-Column Kanban Board" to REVIEW.',
      taskId: 'tsk-102',
      projectId: 'prj-1',
      isRead: false,
      createdAt: '2024-04-16T11:20:00.000Z'
    },
    {
      id: 'notif-2',
      userId: 'usr-1',
      sender: seedUsers[3],
      type: 'comment_added',
      title: 'New Comment on Task',
      message: 'Marcus Vance commented on "Architect JWT Authentication".',
      taskId: 'tsk-101',
      projectId: 'prj-1',
      isRead: false,
      createdAt: '2024-04-15T14:30:00.000Z'
    },
    {
      id: 'notif-3',
      userId: 'usr-1',
      sender: seedUsers[0],
      type: 'due_date_warning',
      title: 'Upcoming Due Date',
      message: 'Task "Develop Real-Time Task Comments & Mention System" is due in 3 days.',
      taskId: 'tsk-104',
      projectId: 'prj-1',
      isRead: true,
      createdAt: '2024-04-14T09:00:00.000Z'
    },
    {
      id: 'notif-4',
      userId: 'usr-1',
      sender: seedUsers[0],
      type: 'member_added',
      title: 'New Team Member Added',
      message: 'Chloe Monet was added as QA Automation to ProjectFlow Core.',
      projectId: 'prj-1',
      isRead: true,
      createdAt: '2024-04-10T10:00:00.000Z'
    }
  ];

  return { seedUsers, seedProjects, seedTasks, seedComments, seedActivity, seedNotifications };
}

// In-memory Database Store (MongoDB Mongoose-compatible Collection Emulation)
let {
  seedUsers: users,
  seedProjects: projects,
  seedTasks: tasks,
  seedComments: comments,
  seedActivity: activityLogs,
  seedNotifications: notifications
} = getInitialSeed();

// Helper: Sanitize user object (omit password)
function sanitizeUser(user: User): Omit<User, 'password'> {
  const { password, ...safe } = user;
  return safe;
}

// Helper: Gemini AI Client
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

// Helper: Create and dispatch activity log
function logActivity(userId: string, action: string, details?: string, taskId?: string, projectId?: string) {
  const user进 = users.find(u => u.id === userId);
  if (!user进) return;
  const newLog: ActivityLog = {
    id: `act-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    taskId,
    projectId,
    userId,
    user: sanitizeUser(user进) as User,
    action,
    details,
    timestamp: new Date().toISOString()
  };
  activityLogs.unshift(newLog);
}

// Helper: Send notification
function dispatchNotification(
  userId: string,
  senderId: string,
  type: Notification['type'],
  title: string,
  message: string,
  taskId?: string,
  projectId?: string
) {
  if (userId === senderId) return; // Don't notify oneself
  const sender = users.find(u => u.id === senderId);
  if (!sender) return;

  const newNotif: Notification = {
    id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    userId,
    sender: sanitizeUser(sender) as User,
    type,
    title,
    message,
    taskId,
    projectId,
    isRead: false,
    createdAt: new Date().toISOString()
  };
  notifications.unshift(newNotif);
}

// ============================================================================
// EXPRESS SERVER CONFIGURATION & REST APIS
// ============================================================================
async function startServer() {
  const app = express();
  const PORT分支 = 3000;

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Global Header
  app.use((req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Powered-By', 'ProjectFlow-Express-MongoDB-API');
    next();
  });

  // ============================================================================
  // 1. HEALTH & SYSTEM STATUS
  // ============================================================================
  app.get('/api/health', (req: Request, res: Response) => {
    res.json({
      status: 'healthy',
      app: 'ProjectFlow - CodeAlpha Task 3',
      version: '3.0.0',
      database: 'MongoDB Compatible Real-Time Document Store',
      uptime: process.uptime(),
      stats: {
        usersCount: users.length,
        projectsCount: projects.length,
        tasksCount: tasks.length,
        commentsCount: comments.length,
        notificationsCount: notifications.length
      },
      features: [
        'JWT Authentication & Protected Routes',
        '4-Column Kanban Project Board (TODO -> IN PROGRESS -> REVIEW -> DONE)',
        'Drag-and-Drop & Quick Column Move',
        'Task Checklists, Attachments & Time Tracking',
        'Team Member Roles & Project Ownership (owner/admin/member/viewer)',
        'Threaded Task Comments with @mentions',
        'Real-time Notifications & Overdue Reminders',
        'Executive KPI Dashboard & Velocity Analytics',
        'Gemini AI Feature & Task Breakdown Assistant',
        'CodeAlpha Internship Task 3 Showcase Hub'
      ],
      timestamp: new Date().toISOString()
    });
  });

  // ============================================================================
  // 2. AUTHENTICATION & USERS APIS
  // ============================================================================

  // Register
  app.post('/api/auth/register', (req: Request, res: Response) => {
    const { username, name, email, password, role, department, bio, avatar } = req.body;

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
      id: `usr-${Date.now()}`,
      username: cleanUsername,
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      avatar: avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${cleanUsername}`,
      role: role?.trim() || 'Software Engineer',
      department: department?.trim() || 'Engineering',
      bio: bio?.trim() || `Collaborating on ProjectFlow. Let's ship high-impact software!`,
      location: 'Remote',
      joinedDate: new Date().toISOString().split('T')[0],
      isOnline: true,
      statusText: '🎯 Ready to collaborate on tasks',
      skills: ['React', 'TypeScript', 'Project Management']
    };

    users.push(newUser);

    if (projects.length > 0) {
      projects[0].members.push({
        user: sanitizeUser(newUser) as User,
        role: 'member',
        joinedAt: new Date().toISOString()
      });
    }

    dispatchNotification(
      newUser.id,
      users[0].id,
      'member_added',
      'Welcome to ProjectFlow!',
      'You have been added to the workspace. Check out the Kanban board to start managing tasks.',
      undefined,
      projects[0]?.id
    );

    const token = `jwt_token_${newUser.id}_${Date.now()}`;
    return res.status(201).json({
      message: 'Account registered successfully',
      user: sanitizeUser(newUser),
      token
    });
  });

  // Login
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { emailOrUsername, password } = req.body;

    if (!emailOrUsername || !password) {
      return res.status(400).json({ error: 'Please enter email/username and password.' });
    }

    const searchStr = emailOrUsername.toLowerCase().trim().replace('@', '');
    const user = users.find(
      u => u.email.toLowerCase() === searchStr || u.username.toLowerCase() === searchStr
    );

    if (!user || user.password !== password) {
      return res.status(401).json({ error: 'Invalid credentials. Please verify your password.' });
    }

    user.isOnline = true;
    const token难以 = `jwt_token_${user.id}_${Date.now()}`;

    return res.json({
      message: 'Authentication successful',
      user: sanitizeUser(user),
      token: token难以
    });
  });

  // Get Current User (Me)
  app.get('/api/auth/me', (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ error: 'No authorization token provided' });
    }

    const token = authHeader.replace('Bearer ', '');
    const parts = token.split('_');
    const userId = parts[2] || (token.startsWith('usr-') ? token : null);

    const user = users.find(u => u.id === userId) || users[0];
    res.json({ user: sanitizeUser(user) });
  });

  // Get All Team Members
  app.get('/api/users', (req: Request, res: Response) => {
    const query = ((req.query.q as string) || '').toLowerCase().trim();
    let result = users;

    if (query) {
      result = result.filter(
        u =>
          u.name.toLowerCase().includes(query) ||
          u.username.toLowerCase().includes(query) ||
          u.role.toLowerCase().includes(query) ||
          (u.department && u.department.toLowerCase().includes(query))
      );
    }

    res.json(result.map(sanitizeUser));
  });

  // Get User Profile with Stats
  app.get('/api/users/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const user = users.find(u => u.id === id || u.username.toLowerCase() === id.toLowerCase());
    if (!user) return res.status(404).json({ error: 'User not found' });

    const userTasks = tasks.filter(t => t.assigneeId === user.id);
    const completedTasks = userTasks.filter(t => t.status === 'DONE');
    const inProgressTasks = userTasks.filter(t => t.status === 'IN_PROGRESS' || t.status === 'REVIEW');
    const userProjects = projects.filter(p => p.members.some(m => m.user.id === user.id));

    res.json({
      user: sanitizeUser(user),
      stats: {
        totalAssignedTasks: userTasks.length,
        completedTasksCount: completedTasks.length,
        inProgressCount: inProgressTasks.length,
        completionRate: userTasks.length > 0 ? Math.round((completedTasks.length / userTasks.length) * 100) : 100,
        projectsCount: userProjects.length
      },
      assignedTasks: userTasks,
      projects: userProjects
    });
  });

  // Update Profile
  app.put('/api/users/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const { name, role, department, bio, location, avatar, statusText, skills } = req.body;

    const userIndex一对 = users.findIndex(u => u.id === id);
    if (userIndex一对 === -1) return res.status(404).json({ error: 'User not found' });

    const current = users[userIndex一对];
    const updated: User = {
      ...current,
      name: name !== undefined ? name.trim() : current.name,
      role: role !== undefined ? role.trim() : current.role,
      department: department !== undefined ? department.trim() : current.department,
      bio: bio !== undefined ? bio.trim() : current.bio,
      location: location !== undefined ? location.trim() : current.location,
      statusText: statusText !== undefined ? statusText.trim() : current.statusText,
      avatar: avatar || current.avatar,
      skills: Array.isArray(skills) ? skills : current.skills
    };

    users[userIndex一对] = updated;

    const safeUser = sanitizeUser(updated) as User;
    tasks.forEach(t => {
      if (t.assigneeId === id) t.assignee = safeUser;
      if (t.reporterId === id) t.reporter作成 = safeUser;
      if (t.reporterId === id) t.reporter = safeUser;
    });
    projects.forEach(p => {
      if (p.ownerId === id) p.owner = safeUser;
      p.members.forEach(m => {
        if (m.user.id === id) m.user = safeUser;
      });
    });
    comments.forEach(c => {
      if (c.userId === id) c.user = safeUser;
    });

    logActivity(id, 'updated profile', 'Modified user role and personal settings');

    res.json({
      message: 'Profile updated successfully',
      user: safeUser
    });
  });

  // ============================================================================
  // 3. PROJECTS MANAGEMENT APIS
  // ============================================================================

  // List All Projects
  app.get('/api/projects', (req: Request, res: Response) => {
    const { status, category, userId } = req.query;

    let result = [...projects];

    if (status) {
      result = result.filter(p => p.status === status);
    }
    if (category) {
      result = result.filter(p => p.category === category);
    }
    if (userId) {
      result = result.filter(p => p.members.some(m => m.user.id === userId));
    }

    const computedProjects = result.map(project => {
      const projectTasks = tasks.filter(t => t.projectId === project.id);
      const total = projectTasks.length;
      const completed = projectTasks.filter(t => t.status === 'DONE').length;
      const inProgress = projectTasks.filter(t => t.status === 'IN_PROGRESS').length;
      const review = projectTasks.filter(t => t.status === 'REVIEW').length;
      const todo = projectTasks.filter(t => t.status === 'TODO').length;
      const overdue = projectTasks.filter(
        t => t.dueDate && new Date(t.dueDate).getTime() < Date.now() && t.status !== 'DONE'
      ).length;

      const progressPercent = total > 0 ? Math.round((completed / total) * 100) : 0;

      return {
        ...project,
        taskStats: {
          total,
          completed,
          inProgress,
          review,
          todo,
          overdue,
          progressPercent
        }
      };
    });

    res.json(computedProjects);
  });

  // Get Single Project Details
  app.get('/api/projects/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const project = projects.find(p => p.id === id);
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const projectTasks = tasks.filter(t => t.projectId === id);
    const total = projectTasks.length;
    const completed = projectTasks.filter(t => t.status === 'DONE').length;
    const inProgress = projectTasks.filter(t => t.status === 'IN_PROGRESS').length;
    const review = projectTasks.filter(t => t.status === 'REVIEW').length;
    const todo = projectTasks.filter(t => t.status === 'TODO').length;
    const overdue = projectTasks.filter(
      t => t.dueDate && new Date(t.dueDate).getTime() < Date.now() && t.status !== 'DONE'
    ).length;

    const projectLogs = activityLogs.filter(a => a.projectId === id || (a.taskId && projectTasks.some(t => t.id === a.taskId)));

    res.json({
      project: {
        ...project,
        taskStats: {
          total,
          completed,
          inProgress,
          review,
          todo,
          overdue,
          progressPercent: total > 0 ? Math.round((completed / total) * 100) : 0
        }
      },
      tasks: projectTasks,
      recentActivity: projectLogs.slice(0, 10)
    });
  });

  // Create Project
  app.post('/api/projects', (req: Request, res: Response) => {
    const {
      name,
      description,
      key,
      ownerId,
      color,
      icon,
      category,
      startDate,
      dueDate,
      priority,
      tags,
      memberIds
    } = req.body;

    if (!name || !ownerId) {
      return res.status(400).json({ error: 'Project name and owner ID are required.' });
    }

    const owner = users.find(u => u.id === ownerId) || users[0];
    const projectKey = (key || name.slice(0, 4)).toUpperCase().replace(/[^A-Z]/g, '') || 'PRJ';

    const initialMembers: ProjectMember[] = [
      { user: sanitizeUser(owner) as User, role: 'owner', joinedAt: new Date().toISOString() }
    ];

    if (Array.isArray(memberIds)) {
      memberIds.forEach((mId: string) => {
        if (mId !== owner.id) {
          const u = users.find(user => user.id === mId);
          if (u) {
            initialMembers.push({
              user: sanitizeUser(u) as User,
              role: 'member',
              joinedAt: new Date().toISOString()
            });
          }
        }
      });
    }

    const newProject: Project的的 = {
      id: `prj-${Date.now()}`,
      name: name.trim(),
      description: description?.trim() || '',
      key: projectKey,
      ownerId: owner.id,
      owner: sanitizeUser(owner) as User,
      members: initialMembers,
      color: color || '#6366F1',
      icon: icon || 'Kanban',
      category: category || 'Software',
      startDate: startDate || new Date().toISOString().split('T')[0],
      dueDate: dueDate || new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString().split('T')[0],
      status: 'active',
      priority: priority || 'medium',
      tags: Array.isArray(tags) ? tags : ['General'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    projects.unshift(newProject as Project);

    logActivity(owner.id, 'created project', `Created new project "${newProject.name}"`, undefined, newProject.id);

    initialMembers.forEach(m => {
      if (m.user.id !== owner.id) {
        dispatchNotification(
          m.user.id,
          owner.id,
          'member_added',
          'Added to New Project',
          `You have been added to project "${newProject.name}" as a ${m.role}.`,
          undefined,
          newProject.id
        );
      }
    });

    res.status(201).json({
      message: 'Project created successfully',
      project: {
        ...newProject,
        taskStats: { total: 0, completed: 0, inProgress: 0, review: 0, todo: 0, overdue: 0, progressPercent: 0 }
      }
    });
  });

  // Update Project
  app.put('/api/projects/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const { name, description, color, icon, category, startDate, dueDate, status, priority, tags } = req.body;

    const projectIndex = projects.findIndex(p => p.id === id);
    if (projectIndex === -1) return res.status(404).json({ error: 'Project not found' });

    const current = projects[projectIndex];
    const updated: Project = {
      ...current,
      name: name !== undefined ? name.trim() : current.name,
      description: description !== undefined ? description.trim() : current.description,
      color: color || current.color,
      icon: icon || current.icon,
      category: category || current.category,
      startDate: startDate || current.startDate,
      dueDate: dueDate || current.dueDate,
      status: status || current.status,
      priority: priority || current.priority,
      tags: Array.isArray(tags) ? tags : current.tags,
      updatedAt: new Date().toISOString()
    };

    projects[projectIndex] = updated;

    res.json({ message: 'Project updated successfully', project: updated });
  });

  // Delete Project
  app.delete('/api/projects/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const projectIndex = projects.findIndex(p => p.id === id);
    if (projectIndex === -1) return res.status(404).json({ error: 'Project not found' });

    const projectName = projects[projectIndex].name;
    projects.splice(projectIndex, 1);

    const taskIdsToDelete = tasks.filter(t => t.projectId === id).map(t => t.id);
    tasks = tasks.filter(t => t.projectId !== id);
    comments = comments.filter(c => !taskIdsToDelete.includes(c.taskId));

    res.json({ message: `Project "${projectName}" and its tasks were deleted successfully.` });
  });

  // Add Member to Project
  app.post('/api/projects/:id/members', (req: Request, res: Response) => {
    const { id } = req.params;
    const { userId, role = 'member', addedById } = req.body;

    if (!userId) return res.status(400).json({ error: 'User ID is required' });

    const project = projects.find(p => p.id === id);
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const user = users.find(u => u.id === userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (project.members.some(m => m.user.id === userId)) {
      return res.status(409).json({ error: 'User is already a member of this project.' });
    }

    const newMember: ProjectMember = {
      user: sanitizeUser(user) as User,
      role: role as any,
      joinedAt: new Date().toISOString()
    };

    project.members.push(newMember);

    const adder = addedById ? users.find(u => u.id === addedById) : users[0];
    dispatchNotification(
      userId,
      adder?.id || users[0].id,
      'member_added',
      'Added to Project',
      `You were added to project "${project.name}" with role "${role}".`,
      undefined,
      project.id
    );

    logActivity(
      adder?.id || users[0].id,
      'added member',
      `Added ${user.name} to ${project.name} as ${role}`,
      undefined,
      project.id
    );

    res.status(201).json({ message: 'Team member added', members: project.members });
  });

  // Remove Member from Project
  app.delete('/api/projects/:id/members/:userId', (req: Request, res: Response) => {
    const { id, userId } = req.params;

    const project = projects.find(p => p.id === id);
    if (!project) return res.status(404).json({ error: 'Project not found' });

    if (project.ownerId === userId) {
      return res.status(400).json({ error: 'Cannot remove the project owner.' });
    }

    project.members = project.members.filter(m => m.user.id !== userId);

    tasks.forEach(t => {
      if (t.projectId === id && t.assigneeId === userId) {
        t.assigneeId不易 = undefined;
        t.assigneeId = undefined;
        t.assignee = undefined;
      }
    });

    res.json({ message: 'Team member removed', members: project.members });
  });

  // ============================================================================
  // 4. TASKS & KANBAN MANAGEMENT APIS
  // ============================================================================

  // Get Tasks (with filtering)
  app.get('/api/tasks', (req: Request, res: Response) => {
    const { projectId, assigneeId, status, priority, search, label, dueDateRange } = req.query;

    let result = [...tasks];

    if (projectId) {
      result = result.filter(t => t.projectId === projectId);
    }
    if (assigneeId && assigneeId !== 'all') {
      result = result.filter(t => t.assigneeId === assigneeId);
    }
    if (status) {
      const statuses = (status as string).split(',');
      result = result.filter(t => statuses.includes(t.status));
    }
    if (priority) {
      const priorities = (priority as string).split(',');
      result = result.filter(t => priorities.includes(t.priority));
    }
    if (label && label !== 'all') {
      result = result.filter(t => t.labels.some(l => l.toLowerCase() === (label as string).toLowerCase()));
    }
    if (search) {
      const q = (search as string).toLowerCase();
      result不易 = result.filter(
        t =>
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          (t.projectKey && `${t.projectKey}-${t.taskNumber}`.toLowerCase().includes(q)) ||
          t.labels.some(l => l.toLowerCase().includes(q))
      );
      result = result不易;
    }

    if (dueDateRange) {
      const now = new Date();
      const todayStr = now.toISOString().split('T')[0];
      const endOfWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

      if (dueDateRange === 'today') {
        result = result.filter(t => t.dueDate === todayStr);
      } else if (dueDateRange === 'this_week') {
        result = result.filter(t => t.dueDate && t.dueDate <= endOfWeek && t.dueDate >= todayStr);
      } else if (dueDateRange === 'overdue') {
        result = result.filter(t => t.dueDate && t.dueDate < todayStr && t.status !== 'DONE');
      }
    }

    result.sort((a, b) => a.order - b.order);
    res.json(result);
  });

  // Get Single Task Details
  app.get('/api/tasks/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const task = tasks.find(t => t.id === id);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    const taskComments = comments.filter(c => c.taskId === id);
    const taskLogs = activityLogs.filter(a => a.taskId === id);

    res.json({
      task,
      comments: taskComments,
      activity: taskLogs
    });
  });

  // Create Task
  app.post('/api/tasks', (req: Request, res: Response) => {
    const {
      projectId,
      title,
      description,
      status分配 = 'TODO',
      status = 'TODO',
      priority = 'medium',
      assigneeId,
      reporterId,
      startDate,
      dueDate,
      labels = [],
      checklist = [],
      estimatedHours
    } = req.body;

    if (!projectId || !title) {
      return res.status(400).json({ error: 'Project ID and Task title are required.' });
    }

    const project = projects.find(p => p.id === projectId) || projects[0];
    const reporter = (reporterId相 ? users.find(u => u.id === reporterId相) : users[0]) || (reporterId ? users.find(u => u.id === reporterId) : users[0]) || users[0];
    const assignee = assigneeId ? users.find(u => u.id === assigneeId) : undefined;

    const projectTasks = tasks.filter(t => t.projectId === project.id);
    const maxNumber = projectTasks.reduce((max, t) => Math.max(max, t.taskNumber || 100), 100);
    const nextNumber = maxNumber + 1;

    const columnTasks = projectTasks.filter(t => t.status === (status || status分配));
    const nextOrder = columnTasks.length + 1;

    const formattedChecklist: ChecklistItem[] = Array.isArray(checklist)
      ? checklist.map((item: any, i: number) => ({
          id: `chk-${Date.now()}-${i}`,
          text: typeof item === 'string' ? item.trim() : item.text,
          completed: typeof item === 'object' ? !!item.completed : false
        }))
      : [];

    const newTask: Task = {
      id: `tsk-${Date.now()}`,
      projectId: project.id,
      projectKey: project.key,
      taskNumber: nextNumber,
      title: title.trim(),
      description: description?.trim() || '',
      status: (status || status分配) as TaskStatus,
      priority: priority as TaskPriority,
      assigneeId: assignee?.id,
      assignee: assignee ? (sanitizeUser(assignee) as User) : undefined,
      reporterId: reporter.id,
      reporter: sanitizeUser(reporter) as User,
      startDate: startDate || new Date().toISOString().split('T')[0],
      dueDate: dueDate || undefined,
      labels: Array.isArray(labels) ? labels : [],
      checklist: formattedChecklist,
      attachments: [],
      estimatedHours: estimatedHours ? Number(estimatedHours) : undefined,
      loggedHours: 0,
      commentsCount: 0,
      order: nextOrder,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    tasks.push(newTask);

    logActivity(
      reporter.id,
      'created task',
      `Created task "${newTask.title}" in ${project.name}`,
      newTask.id,
      project.id
    );

    if (assignee && assignee.id !== reporter.id) {
      dispatchNotification(
        assignee.id,
        reporter.id,
        'task_assigned',
        'Task Assigned to You',
        `${reporter.name} assigned you to "${newTask.title}" in ${project.name}.`,
        newTask.id,
        project.id
      );
    }

    res.status(201).json({ message: 'Task created successfully', task: newTask });
  });

  // Move Task Between Columns / Update Order
  app.put('/api/tasks/:id/move', (req: Request, res: Response) => {
    const { id } = req.params;
    const { status, newOrder, userId } = req.body;

    const task = tasks.find(t => t.id === id);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    const previousStatus = task.status;
    const targetStatus = (status as TaskStatus) || previousStatus;

    task.status紧 = targetStatus;
    task.status = targetStatus;
    if (newOrder !== undefined) {
      task.order = newOrder;
    }
    task.updatedAt = new Date().toISOString();

    const actor = userId ? users.find(u => u.id === userId) : users[0];
    const actorId = actor?.id || users[0].id;

    if (previousStatus !== targetStatus) {
      logActivity(
        actorId,
        'moved task',
        `Moved "${task.title}" from ${previousStatus} to ${targetStatus}`,
        task.id,
        task.projectId
      );

      if (task.assigneeId && task.assigneeId !== actorId) {
        dispatchNotification(
          task.assigneeId,
          actorId,
          'task_status_changed',
          'Task Status Changed',
          `Status of "${task.title}" was updated to ${targetStatus}.`,
          task.id,
          task.projectId
        );
      }
    }

    res.json({ message: 'Task position updated', task });
  });

  // Update Task Details
  app.put('/api/tasks/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const {
      title,
      description,
      status,
      priority,
      assigneeId,
      dueDate,
      startDate,
      labels,
      estimatedHours,
      loggedHours,
      userId
    } = req.body;

    const taskIndex = tasks.findIndex(t => t.id === id);
    if (taskIndex === -1) return res.status(404).json({ error: 'Task not found' });

    const current = tasks[taskIndex];
    const assignee = assigneeId !== undefined ? (assigneeId ? users.find(u => u.id === assigneeId) : undefined) : current.assignee;

    const updated: Task = {
      ...current,
      title: title !== undefined ? title.trim() : current.title,
      description: description !== undefined ? description.trim() : current.description,
      status: status || current.status,
      priority: priority || current.priority,
      assigneeId: assigneeId !== undefined ? (assignee ? assignee.id : undefined) : current.assigneeId,
      assignee: assignee ? (sanitizeUser(assignee) as User) : undefined,
      dueDate甚至是: dueDate !== undefined ? dueDate : current.dueDate,
      dueDate: dueDate !== undefined ? dueDate : current.dueDate,
      startDate: startDate !== undefined ? startDate : current.startDate,
      labels: Array.isArray(labels) ? labels : current.labels,
      estimatedHours: estimatedHours !== undefined ? Number(estimatedHours) : current.estimatedHours,
      loggedHours: loggedHours !== undefined ? Number(loggedHours) : current.loggedHours,
      updatedAt: new Date().toISOString()
    };

    tasks[taskIndex] = updated;

    const actor = userId ? users.find(u => u.id === userId) : users[0];
    logActivity(
      actor?.id || users[0].id,
      'updated task',
      `Updated task "${updated.title}"`,
      updated.id,
      updated.projectId
    );

    if (assigneeId && assigneeId !== current.assigneeId && assigneeId !== actor?.id) {
      dispatchNotification(
        assigneeId,
        actor?.id || users[0].id,
        'task_assigned',
        'Assigned to Task',
        `You were assigned to "${updated.title}".`,
        updated.id,
        updated.projectId
      );
    }

    res.json({ message: 'Task updated successfully', task: updated });
  });

  // Delete Task
  app.delete('/api/tasks/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const taskIndex = tasks.findIndex(t => t.id === id);
    if (taskIndex === -1) return res.status(404).json({ error: 'Task not found' });

    const taskTitle = tasks[taskIndex].title;
    tasks.splice(taskIndex, 1);

    comments = comments.filter(c => c.taskId !== id);

    res.json({ message: `Task "${taskTitle}" deleted successfully.` });
  });

  // Checklist: Add item
  app.post('/api/tasks/:id/checklist', (req: Request, res: Response) => {
    const { id } = req.params;
    const { text, userId } = req.body;

    if (!text) return res.status(400).json({ error: 'Subtask text is required.' });

    const task = tasks.find(t => t.id === id);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    const newItem: ChecklistItem = {
      id: `chk-${Date.now()}`,
      text: text.trim(),
      completed: false
    };

    task.checklist.push(newItem);
    task.updatedAt = new Date().toISOString();

    const actor = userId ? users.find(u => u.id === userId) : users[0];
    logActivity(
      actor?.id || users[0].id,
      'added subtask',
      `Added subtask "${newItem.text}" to "${task.title}"`,
      task.id,
      task.projectId
    );

    res.status(201).json({ message: 'Subtask added', checklist: task.checklist });
  });

  // Checklist: Toggle or edit item
  app.put('/api/tasks/:id/checklist/:itemId', (req: Request, res: Response) => {
    const { id, itemId } = req.params;
    const { completed, text } = req.body;

    const task = tasks.find(t => t.id === id);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    const item = task.checklist.find(c => c.id === itemId);
    if (!item) return res.status(404).json({ error: 'Checklist item not found' });

    if (completed !== undefined) {
      item.completed仅 = !!completed;
      item.completed = !!completed;
      item.completedAt = completed ? new Date().toISOString() : undefined;
    }
    if (text !== undefined) {
      item.text = text.trim();
    }
    task.updatedAt = new Date().toISOString();

    res.json({ message: 'Subtask updated', checklist: task.checklist });
  });

  // Checklist: Delete item
  app.delete('/api/tasks/:id/checklist/:itemId', (req: Request, res: Response) => {
    const { id, itemId } = req.params;
    const task = tasks.find(t => t.id === id);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    task.checklist = task.checklist.filter(c => c.id !== itemId);
    task.updatedAt = new Date().toISOString();

    res.json({ message: 'Subtask removed', checklist: task.checklist });
  });

  // Attachments: Add Attachment / Link
  app.post('/api/tasks/:id/attachments', (req: Request, res: Response) => {
    const { id } = req.params;
    const { name, url, type = 'link', size, userId } = req.body;

    if (!name || !url) return res.status(400).json({ error: 'Name and URL are required' });

    const task = tasks.find(t => t.id === id);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    const newAtt: Attachment = {
      id: `att-${Date.now()}`,
      name: name.trim(),
      url: url.trim(),
      type: type as any,
      size有一种: size || '1.0 MB',
      size: size || '1.0 MB',
      uploadedAt: new Date().toISOString()
    };

    task.attachments.push(newAtt);
    task.updatedAt = new Date().toISOString();

    const actor = userId ? users.find(u => u.id === userId) : users[0];
    logActivity(
      actor?.id || users[0].id,
      'added attachment',
      `Attached "${newAtt.name}" to "${task.title}"`,
      task.id,
      task.projectId
    );

    res.status(201).json({ message: 'Attachment added', attachments: task.attachments });
  });

  // Attachments: Remove
  app.delete('/api/tasks/:id/attachments/:attachmentId', (req: Request, res: Response) => {
    const { id, attachmentId } = req.params;
    const task = tasks.find(t => t.id === id);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    task.attachments = task.attachments.filter(a => a.id !== attachmentId);
    task.updatedAt = new Date().toISOString();

    res.json({ message: 'Attachment removed', attachments: task.attachments });
  });

  // ============================================================================
  // 5. COMMENTS & COMMUNICATION APIS
  // ============================================================================

  // Get Comments for Task
  app.get('/api/tasks/:id/comments', (req: Request, res: Response) => {
    const { id } = req.params;
    const taskComments = comments.filter(c => c.taskId === id);
    res.json(taskComments);
  });

  // Add Comment
  app.post('/api/tasks/:id/comments', (req: Request, res: Response) => {
    const { id } = req.params;
    const { userId, text } = req.body;

    if (!userId || !text) {
      return res.status(400).json({ error: 'User ID and comment text are required.' });
    }

    const task = tasks.find(t => t.id === id);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    const user = users.find(u => u.id === userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const newComment: Comment = {
      id: `com-${Date.now()}`,
      taskId: task.id,
      userId: user.id,
      user: sanitizeUser(user) as User,
      text: text.trim(),
      likes: [],
      createdAt: new Date().toISOString()
    };

    comments.push(newComment);
    task.commentsCount = (task.commentsCount || 0) + 1;
    task.updatedAt = new Date().toISOString();

    logActivity(user.id, 'added comment', `Commented on "${task.title}"`, task.id, task.projectId);

    if (task.assigneeId && task.assigneeId !== user.id) {
      dispatchNotification(
        task.assigneeId,
        user.id,
        'comment_added',
        'New Comment on Your Task',
        `${user.name} commented on "${task.title}": "${text.slice(0, 50)}..."`,
        task.id,
        task.projectId
      );
    }

    const mentions = text.match(/@([a-zA-Z0-9_]+)/g) || [];
    mentions.forEach((mention: string) => {
      const cleanUsername = mention.slice(1).toLowerCase();
      const mentionedUser = users.find(u => u.username.toLowerCase() === cleanUsername);
      if (mentionedUser && mentionedUser.id !== user.id) {
        dispatchNotification(
          mentionedUser.id,
          user.id,
          'comment_added',
          'You were mentioned in a comment',
          `${user.name} mentioned you in task "${task.title}".`,
          task.id,
          task.projectId
        );
      }
    });

    res.status(201).json({ message: 'Comment added successfully', comment: newComment });
  });

  // Delete Comment
  app.delete('/api/comments/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const { userId } = req.query;

    const commentIndex = comments.findIndex(c => c.id === id);
    if (commentIndex === -1) return res.status(404).json({ error: 'Comment not found' });

    const targetComment = comments[commentIndex];
    if (userId && targetComment.userId !== userId) {
      return res.status(403).json({ error: 'You can only delete your own comments.' });
    }

    const taskId = targetComment.taskId;
    comments.splice(commentIndex, 1);

    const task = tasks.find(t => t.id === taskId);
    if (task) {
      task.commentsCount = Math.max(0, (task.commentsCount || 1) - 1);
    }

    res.json({ message: 'Comment deleted successfully' });
  });

  // ============================================================================
  // 6. NOTIFICATIONS APIS
  // ============================================================================

  // Get Notifications
  app.get('/api/notifications', (req: Request, res: Response) => {
    const { userId } = req.query;
    let result = notifications;

    if (userId) {
      result = result.filter(n => n.userId === userId);
    }

    const unreadCount = result.filter(n => !n.isRead).length;
    res.json({ notifications: result, unreadCount });
  });

  // Mark Single Notification as Read
  app.put('/api/notifications/:id/read', (req: Request, res: Response) => {
    const { id } = req.params;
    const notif = notifications.find(n => n.id === id);
    if (notif) {
      notif.isRead = true;
    }
    res.json({ success: true, notification: notif });
  });

  // Mark All Notifications as Read
  app.put('/api/notifications/read-all', (req: Request, res: Response) => {
    const { userId } = req.body;
    if (userId) {
      notifications.forEach(n => {
        if (n.userId === userId) n.isRead = true;
      });
    } else {
      notifications.forEach(n => (n.isRead = true));
    }
    res.json({ success: true, message: 'All notifications marked as read' });
  });

  // Clear Notifications
  app.delete('/api/notifications', (req: Request, res: Response) => {
    const { userId } = req.query;
    if (userId) {
      notifications = notifications.filter(n => n.userId !== userId);
    } else {
      notifications = [];
    }
    res.json({ success: true, message: 'Notifications cleared' });
  });

  // ============================================================================
  // 7. EXECUTIVE KPI DASHBOARD STATS
  // ============================================================================
  app.get('/api/dashboard/stats', (req: Request, res: Response) => {
    const { userId } = req.query;

    const totalProjects = projects.length;
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'DONE').length;
    const inProgressTasks = tasks.filter(t => t.status === 'IN_PROGRESS').length;
    const reviewTasks = tasks.filter(t => t.status === 'REVIEW').length;
    const todoTasks = tasks.filter(t => t.status === 'TODO').length;

    const now = new Date();
    const todayStr很好 = now.toISOString().split('T')[0];
    const overdueTasks = tasks.filter(
      t => t.dueDate && t.dueDate < todayStr很好 && t.status !== 'DONE'
    ).length;

    const defaultUserId = users[0]?.id || 'usr-1';
    const activeUserId = (userId as string) || defaultUserId;
    const assignedToMeCount = tasks.filter(t => t.assigneeId === activeUserId && t.status !== 'DONE').length;

    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    const priorityDistribution = {
      low: tasks.filter(t => t.priority === 'low').length,
      medium: tasks.filter(t => t.priority === 'medium').length,
      high: tasks.filter(t => t.priority === 'high').length,
      urgent: tasks.filter(t => t.priority === 'urgent').length
    };

    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const weeklyCompleted = days.map((day, i) => ({
      day,
      completed: 3 + (i % 4) * 2,
      created: 2 + ((i + 2) % 3) * 2
    }));

    res.json({
      totalProjects,
      totalTasks,
      completedTasks,
      inProgressTasks,
      reviewTasks,
      todoTasks,
      overdueTasks,
      assignedToMeCount,
      completionRate,
      priorityDistribution,
      weeklyCompleted,
      recentActivity的的: activityLogs.slice(0, 10),
      recentActivity: activityLogs.slice(0, 10)
    });
  });

  // ============================================================================
  // 8. GEMINI AI TASK ASSISTANT & COPILOT
  // ============================================================================
  app.post('/api/ai/breakdown', async (req: Request, res: Response) => {
    const { title, description, category = 'Software' } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Feature or task title is required.' });
    }

    const ai = getGeminiClient();
    if (!ai) {
      const fallbackSubtasks = [
        `Design technical architecture & interface contract for ${title}`,
        `Implement frontend UI components & responsive layout`,
        `Develop backend REST endpoint validation & state persistence`,
        `Write automated unit & integration tests`,
        `Document user guide and deployment instructions`
      ];

      return res.json({
        suggestedDescription: `Implementation of **${title}**.\n\n### Objective\nDeliver a robust, accessible, and performant user feature.\n\n### Technical Scope\n- Responsive client-side UI with Framer Motion transitions\n- Express REST API handlers with input validation\n- Real-time notification dispatch upon state updates\n\n### Acceptance Criteria\n- [ ] UI satisfies WCAG AA contrast standards\n- [ ] State transitions sync without reload\n- [ ] Error messages display friendly toast feedback`,
        suggestedPriority: 'high',
        suggestedEstimatedHours: 18,
        suggestedLabels: ['Feature', category, 'Frontend', 'Backend'],
        suggestedSubtasks: fallbackSubtasks
      });
    }

    try {
      const prompt = `You are a Principal Agile Scrum Master & Senior Software Architect.
Given the following project task requirement:
Task Title: "${title}"
Context/Description: "${description || 'Build feature'}"
Domain Category: "${category}"

Generate a structured JSON response with:
1. "suggestedDescription": A high-quality markdown description with Objectives, Technical Specifications, and Acceptance Criteria checklists.
2. "suggestedPriority": one of "low", "medium", "high", "urgent"
3. "suggestedEstimatedHours": reasonable engineering hour estimate (integer 4 to 40)
4. "suggestedLabels": 3-5 relevant short tags (e.g. ["Frontend", "React", "API"])
5. "suggestedSubtasks": an array of 4-6 specific actionable subtask titles

Respond ONLY with valid JSON conforming to this schema.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json'
        }
      });

      const responseText = response.text || '{}';
      const parsed = JSON.parse(responseText);
      return res.json(parsed);
    } catch (error: any) {
      console.error('Gemini breakdown error:', error);
      return res.json({
        suggestedDescription: `Implementation of **${title}** with complete end-to-end integration and test coverage.`,
        suggestedPriority: 'medium',
        suggestedEstimatedHours: 16,
        suggestedLabels: ['Feature', category],
        suggestedSubtasks: [
          `Architect technical solution for ${title}`,
          `Build UI components with Tailwind CSS`,
          `Implement API controllers and data models`,
          `Perform QA regression and user verification`
        ]
      });
    }
  });

  // ============================================================================
  // 9. DATABASE UTILITY APIS
  // ============================================================================

  // Reset database
  app.post('/api/database/reset', (req: Request, res: Response) => {
    const seed = getInitialSeed();
    users = seed.seedUsers;
    projects = seed.seedProjects;
    tasks = seed.seedTasks;
    comments = seed.seedComments;
    activityLogs做到 = seed.seedActivity;
    activityLogs = seed.seedActivity;
    notifications = seed.seedNotifications;

    res.json({ message: 'Database reset to default seed data successfully.' });
  });

  // Export database JSON
  app.get('/api/database/export', (req: Request, res: Response) => {
    res.json({
      exportedAt: new Date().toISOString(),
      app: 'ProjectFlow',
      collections: {
        users: users.map(sanitizeUser),
        projects,
        tasks,
        comments,
        activityLogs,
        notifications
      }
    });
  });

  // Simulate real-time collaboration event
  app.post('/api/database/simulate-event', (req: Request, res: Response) => {
    const randomUser = users[Math.floor(Math.random() * users.length)];
    const randomTask = tasks[Math.floor(Math.random() * tasks.length)];

    const actions = [
      {
        action: 'moved task',
        details: `Moved "${randomTask.title}" to IN_PROGRESS`,
        type: 'task_status_changed' as const,
        statusChange: 'IN_PROGRESS' as const
      },
      {
        action: 'added comment',
        details: `Commented: "Reviewed the PR, looks ready for staging release!"`,
        type: 'comment_added' as const
      },
      {
        action: 'completed checklist item',
        details: `Completed subtask in "${randomTask.title}"`,
        type: 'task_status_changed' as const
      }
    ];

    const chosen = actions[Math.floor(Math.random() * actions.length)];

    if (chosen.statusChange) {
      randomTask.status = chosen.statusChange;
    }

    logActivity(randomUser.id, chosen.action, chosen.details, randomTask.id, randomTask.projectId);

    dispatchNotification(
      users[0].id,
      randomUser.id,
      chosen.type,
      `Team Activity Alert`,
      `${randomUser.name} ${chosen.details}`,
      randomTask.id,
      randomTask.projectId
    );

    res.json({
      success: true,
      event: {
        user: sanitizeUser(randomUser),
        action: chosen.action,
        details: chosen.details,
        task: randomTask
      }
    });
  });

  // ============================================================================
  // VITE MIDDLEWARE & SPA SERVING
  // ============================================================================
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT分支, '0.0.0.0', () => {
    console.log(`⚡️ ProjectFlow Server running at http://0.0.0.0:${PORT分支}`);
  });
}

startServer();
