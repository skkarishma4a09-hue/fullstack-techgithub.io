export type ProjectRole = 'owner' | 'admin' | 'member' | 'viewer';

export interface User {
  id: string;
  username: string;
  name: string;
  email: string;
  avatar: string;
  role: string; // e.g. "Tech Lead", "Senior Frontend", "UI/UX Designer"
  department?: string; // e.g. "Engineering", "Design", "Product"
  bio?: string;
  location?: string;
  joinedDate: string;
  isOnline?: boolean;
  statusText?: string;
  skills?: string[];
}

export interface ProjectMember {
  user: User;
  role: ProjectRole;
  joinedAt: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  key: string; // e.g. "PRJ", "DES", "APP"
  ownerId: string;
  owner: User;
  members: ProjectMember[];
  color: string; // hex or Tailwind color token
  icon: string; // lucide icon identifier
  category: 'Software' | 'Design' | 'Marketing' | 'Operations' | 'Product';
  startDate: string;
  dueDate: string;
  status: 'active' | 'completed' | 'on_hold' | 'archived';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
  completedAt?: string;
}

export interface Attachment {
  id: string;
  name: string;
  url: string;
  type: 'file' | 'image' | 'link' | 'code';
  size?: string;
  uploadedAt: string;
}

export interface ActivityLog {
  id: string;
  taskId?: string;
  projectId?: string;
  userId: string;
  user: User;
  action: string;
  details?: string;
  timestamp: string;
}

export interface Task {
  id: string;
  projectId: string;
  projectKey?: string;
  taskNumber?: number; // e.g. 101 -> PRJ-101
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

export interface Comment {
  id: string;
  taskId: string;
  userId: string;
  user: User;
  text: string;
  likes: string[]; // user IDs
  createdAt: string;
  updatedAt?: string;
}

export type NotificationType =
  | 'task_assigned'
  | 'task_status_changed'
  | 'comment_added'
  | 'member_added'
  | 'due_date_warning'
  | 'project_created';

export interface Notification {
  id: string;
  userId: string;
  sender: User;
  type: NotificationType;
  title: string;
  message: string;
  taskId?: string;
  projectId?: string;
  isRead: boolean;
  createdAt: string;
}

export interface FilterState {
  search: string;
  status: TaskStatus[];
  priority: TaskPriority[];
  assigneeId: string; // 'all' or specific user ID
  label: string; // 'all' or specific tag
  dueDateRange: 'all' | 'today' | 'this_week' | 'overdue';
  sortBy: 'order' | 'dueDate' | 'priority' | 'createdAt';
}

export type ViewMode = 'kanban' | 'list' | 'timeline' | 'analytics';

export type PageType =
  | 'dashboard'
  | 'projects'
  | 'board'
  | 'task-details'
  | 'profile'
  | 'notifications'
  | 'login'
  | 'register'
  | 'thank-you';

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

export interface DashboardStats {
  totalProjects: number;
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  reviewTasks: number;
  todoTasks: number;
  overdueTasks: number;
  assignedToMeCount: number;
  completionRate: number;
  priorityDistribution: {
    low: number;
    medium: number;
    high: number;
    urgent: number;
  };
  weeklyCompleted: { day: string; completed: number; created: number }[];
  recentActivity: ActivityLog[];
}


