import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  User,
  Project,
  Task,
  TaskStatus,
  TaskPriority,
  Comment,
  Notification,
  ActivityLog,
  FilterState,
  ProjectRole,
  ViewMode,
  PageType,
  DashboardStats
} from '../types';

export interface ToastMessage {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

interface ProjectContextType {
  // Auth
  currentUser: User | null;
  token: string | null;
  login: (emailOrUsername: string, password?: string) => Promise<boolean>;
  register: (data: Partial<User> & { password: string }) => Promise<boolean>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => Promise<boolean>;
  allUsers: User[];
  fetchUsers: () => Promise<void>;

  // Theme
  darkMode: boolean;
  toggleDarkMode: () => void;

  // Navigation & Views
  currentPage: PageType;
  setCurrentPage: (page: PageType) => void;
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;

  // Projects
  projects: Project[];
  activeProject: Project | null;
  setActiveProject: (project: Project | null) => void;
  fetchProjects: () => Promise<void>;
  createProject: (data: Partial<Project> & { memberIds?: string[] }) => Promise<Project | null>;
  updateProject: (id: string, data: Partial<Project>) => Promise<boolean>;
  deleteProject: (id: string) => Promise<boolean>;
  addProjectMember: (projectId: string, userId: string, role: ProjectRole) => Promise<boolean>;
  removeProjectMember: (projectId: string, userId: string) => Promise<boolean>;

  // Tasks
  tasks: Task[];
  fetchTasks: () => Promise<void>;
  createTask: (data: Partial<Task>) => Promise<Task | null>;
  updateTask: (id: string, data: Partial<Task>) => Promise<boolean>;
  moveTask: (id: string, newStatus: TaskStatus, newOrder?: number) => Promise<boolean>;
  deleteTask: (id: string) => Promise<boolean>;
  
  // Checklist
  addSubtask: (taskId: string, text: string) => Promise<boolean>;
  toggleSubtask: (taskId: string, itemId: string, completed: boolean) => Promise<boolean>;
  deleteSubtask: (taskId: string, itemId: string) => Promise<boolean>;

  // Attachments
  addAttachment: (taskId: string, att: { name: string; url: string; type?: string; size?: string }) => Promise<boolean>;
  deleteAttachment: (taskId: string, attachmentId: string) => Promise<boolean>;

  // Comments
  comments: Comment[];
  fetchTaskComments: (taskId: string) => Promise<Comment[]>;
  addComment: (taskId: string, text: string) => Promise<boolean>;
  deleteComment: (commentId: string) => Promise<boolean>;

  // Notifications
  notifications: Notification[];
  unreadNotificationsCount: number;
  fetchNotifications: () => Promise<void>;
  markNotificationAsRead: (id: string) => Promise<void>;
  markAllNotificationsAsRead: () => Promise<void>;
  clearNotifications: () => Promise<void>;

  // Dashboard Stats
  dashboardStats: DashboardStats | null;
  fetchDashboardStats: () => Promise<void>;

  // Filters & Search
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  resetFilters: () => void;

  // Selected Task & Modals
  selectedTaskId: string | null;
  setSelectedTaskId: (id: string | null) => void;
  selectedTask: Task | null;
  isCreateTaskOpen: boolean;
  setIsCreateTaskOpen: (open: boolean) => void;
  isCreateProjectOpen: boolean;
  setIsCreateProjectOpen: (open: boolean) => void;
  isAiCopilotOpen: boolean;
  setIsAiCopilotOpen: (open: boolean) => void;
  isTask3ShowcaseOpen: boolean;
  setIsTask3ShowcaseOpen: (open: boolean) => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  isNotificationsOpen: boolean;
  setIsNotificationsOpen: (open: boolean) => void;

  // AI & Utility
  generateAiBreakdown: (title: string, description?: string, category?: string) => Promise<any>;
  simulateLiveEvent: () => Promise<void>;
  resetDatabase: () => Promise<void>;
  exportDatabase: () => Promise<void>;

  // Toasts
  toasts: ToastMessage[];
  addToast: (title: string, message: string, type?: ToastMessage['type']) => void;
  removeToast: (id: string) => void;
  
  // Loading & Sync status
  isLoading: boolean;
  isSyncing: boolean;
}

const defaultFilters: FilterState = {
  search: '',
  status: [],
  priority: [],
  assigneeId: 'all',
  label: 'all',
  dueDateRange: 'all',
  sortBy: 'order'
};

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export const ProjectProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Theme State
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('projectflow_dark_mode');
    if (saved !== null) return saved === 'true';
    return true; // Default to sleek dark mode
  });

  // Auth State
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('projectflow_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('projectflow_token') || null;
  });

  // Navigation State
  const [currentPage, setCurrentPage] = useState<PageType>('board');
  const [viewMode, setViewMode] = useState<ViewMode>('kanban');

  // Core Data State
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState<number>(0);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);

  // Filters State
  const [filters, setFilters] = useState<FilterState>(defaultFilters);

  // Modals & Drawer State
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState<boolean>(false);
  const [isCreateProjectOpen, setIsCreateProjectOpen] = useState<boolean>(false);
  const [isAiCopilotOpen, setIsAiCopilotOpen] = useState<boolean>(false);
  const [isTask3ShowcaseOpen, setIsTask3ShowcaseOpen] = useState<boolean>(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState<boolean>(false);

  // Toast & Loading State
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Theme synchronization with HTML class
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('projectflow_dark_mode', String(darkMode));
  }, [darkMode]);

  const toggleDarkMode = useCallback(() => {
    setDarkMode(prev => !prev);
  }, []);

  // Toast Helper
  const addToast = useCallback((title: string, message: string, type: ToastMessage['type'] = 'info') => {
    const id = `toast-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    setToasts(prev => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // Headers helper with JWT token
  const getAuthHeaders = useCallback(() => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }, [token]);

  // Fetch Users
  const fetchUsers = useCallback(async () => {
    try {
      const res = await fetch('/api/users');
      if (res.ok) {
        const data = await res.json();
        setAllUsers(data);
      }
    } catch (e) {
      console.error('Error fetching users:', e);
    }
  }, []);

  // Fetch Projects
  const fetchProjects = useCallback(async () => {
    try {
      const res = await fetch('/api/projects');
      if (res.ok) {
        const data = await res.json();
        setProjects(data);
        if (data.length > 0) {
          setActiveProject(current => {
            if (current) {
              const updated = data.find((p: Project) => p.id === current.id);
              return updated || data[0];
            }
            return data[0];
          });
        }
      }
    } catch (e) {
      console.error('Error fetching projects:', e);
    }
  }, []);

  // Fetch Tasks
  const fetchTasks = useCallback(async () => {
    try {
      let url = '/api/tasks';
      const params = new URLSearchParams();
      if (activeProject) {
        params.append('projectId', activeProject.id);
      }
      if (filters.assigneeId && filters.assigneeId !== 'all') {
        params.append('assigneeId', filters.assigneeId);
      }
      if (filters.search) {
        params.append('search', filters.search);
      }
      if (filters.label && filters.label !== 'all') {
        params.append('label', filters.label);
      }
      if (filters.dueDateRange && filters.dueDateRange !== 'all') {
        params.append('dueDateRange', filters.dueDateRange);
      }
      if (filters.status.length > 0) {
        params.append('status', filters.status.join(','));
      }
      if (filters.priority.length > 0) {
        params.append('priority', filters.priority.join(','));
      }

      const queryString = params.toString();
      if (queryString) {
        url += `?${queryString}`;
      }

      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setTasks(data);
      }
    } catch (e) {
      console.error('Error fetching tasks:', e);
    }
  }, [activeProject, filters]);

  // Fetch Notifications
  const fetchNotifications = useCallback(async () => {
    try {
      const userId = currentUser?.id || 'usr-1';
      const res = await fetch(`/api/notifications?userId=${userId}`);
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications || []);
        setUnreadNotificationsCount(data.unreadCount || 0);
      }
    } catch (e) {
      console.error('Error fetching notifications:', e);
    }
  }, [currentUser]);

  // Fetch Dashboard Stats
  const fetchDashboardStats = useCallback(async () => {
    try {
      const userId = currentUser?.id || 'usr-1';
      const res = await fetch(`/api/dashboard/stats?userId=${userId}`);
      if (res.ok) {
        const data = await res.json();
        setDashboardStats(data);
      }
    } catch (e) {
      console.error('Error fetching dashboard stats:', e);
    }
  }, [currentUser]);

  // Initial Boot & Auto-login seed user if none
  useEffect(() => {
    async function initApp() {
      setIsLoading(true);
      try {
        await Promise.all([fetchUsers(), fetchProjects(), fetchNotifications(), fetchDashboardStats()]);
        
        // If no user in local storage, login as Lead Architect Sarah Chen by default
        if (!currentUser) {
          const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ emailOrUsername: 'sarah_lead', password: 'password123' })
          });
          if (res.ok) {
            const authData = await res.json();
            setCurrentUser(authData.user);
            setToken(authData.token);
            localStorage.setItem('projectflow_user', JSON.stringify(authData.user));
            localStorage.setItem('projectflow_token', authData.token);
          }
        }
      } catch (e) {
        console.error('App init error:', e);
      } finally {
        setIsLoading(false);
      }
    }
    initApp();
  }, []);

  // Re-fetch tasks when activeProject or filters change
  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Re-fetch stats when tasks change
  useEffect(() => {
    fetchDashboardStats();
  }, [tasks.length]);

  // Auth Operations
  const login = async (emailOrUsername: string, password = 'password123'): Promise<boolean> => {
    try {
      setIsSyncing(true);
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emailOrUsername, password })
      });
      const data = await res.json();
      if (res.ok) {
        setCurrentUser(data.user);
        setToken(data.token);
        localStorage.setItem('projectflow_user', JSON.stringify(data.user));
        localStorage.setItem('projectflow_token', data.token);
        addToast('Welcome Back!', `Signed in as ${data.user.name}`, 'success');
        setIsAuthModalOpen(false);
        fetchNotifications();
        return true;
      } else {
        addToast('Sign In Failed', data.error || 'Invalid credentials', 'error');
        return false;
      }
    } catch (e: any) {
      addToast('Network Error', e.message || 'Could not connect to authentication server', 'error');
      return false;
    } finally {
      setIsSyncing(false);
    }
  };

  const register = async (userData: Partial<User> & { password: string }): Promise<boolean> => {
    try {
      setIsSyncing(true);
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });
      const data = await res.json();
      if (res.ok) {
        setCurrentUser(data.user);
        setToken(data.token);
        localStorage.setItem('projectflow_user', JSON.stringify(data.user));
        localStorage.setItem('projectflow_token', data.token);
        addToast('Account Created!', `Welcome to ProjectFlow, ${data.user.name}!`, 'success');
        setIsAuthModalOpen(false);
        fetchUsers();
        fetchProjects();
        return true;
      } else {
        addToast('Registration Error', data.error || 'Failed to create account', 'error');
        return false;
      }
    } catch (e: any) {
      addToast('Network Error', e.message, 'error');
      return false;
    } finally {
      setIsSyncing(false);
    }
  };

  const logout = () => {
    setCurrentUser(null);
    setToken(null);
    localStorage.removeItem('projectflow_user');
    localStorage.removeItem('projectflow_token');
    addToast('Signed Out', 'You have been safely signed out.', 'info');
    setIsAuthModalOpen(true);
  };

  const updateProfile = async (userData: Partial<User>): Promise<boolean> => {
    if (!currentUser) return false;
    try {
      setIsSyncing(true);
      const res = await fetch(`/api/users/${currentUser.id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(userData)
      });
      const data = await res.json();
      if (res.ok) {
        setCurrentUser(data.user);
        localStorage.setItem('projectflow_user', JSON.stringify(data.user));
        addToast('Profile Updated', 'Your profile details have been saved.', 'success');
        fetchUsers();
        fetchTasks();
        return true;
      } else {
        addToast('Update Failed', data.error, 'error');
        return false;
      }
    } catch (e: any) {
      addToast('Error', e.message, 'error');
      return false;
    } finally {
      setIsSyncing(false);
    }
  };

  // Project Operations
  const createProject = async (data: Partial<Project> & { memberIds?: string[] }): Promise<Project | null> => {
    try {
      setIsSyncing(true);
      const payload = {
        ...data,
        ownerId: currentUser?.id || 'usr-1'
      };
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });
      const result = await res.json();
      if (res.ok) {
        addToast('Project Created', `"${result.project.name}" is now ready!`, 'success');
        await fetchProjects();
        setActiveProject(result.project);
        setIsCreateProjectOpen(false);
        return result.project;
      } else {
        addToast('Project Creation Failed', result.error, 'error');
        return null;
      }
    } catch (e: any) {
      addToast('Error', e.message, 'error');
      return null;
    } finally {
      setIsSyncing(false);
    }
  };

  const updateProject = async (id: string, data: Partial<Project>): Promise<boolean> => {
    try {
      setIsSyncing(true);
      const res = await fetch(`/api/projects/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(data)
      });
      if (res.ok) {
        addToast('Project Updated', 'Changes saved successfully.', 'success');
        await fetchProjects();
        return true;
      }
      return false;
    } catch (e: any) {
      addToast('Error', e.message, 'error');
      return false;
    } finally {
      setIsSyncing(false);
    }
  };

  const deleteProject = async (id: string): Promise<boolean> => {
    try {
      setIsSyncing(true);
      const res = await fetch(`/api/projects/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (res.ok) {
        addToast('Project Deleted', 'Project and its tasks were removed.', 'info');
        await fetchProjects();
        return true;
      }
      return false;
    } catch (e: any) {
      addToast('Error', e.message, 'error');
      return false;
    } finally {
      setIsSyncing(false);
    }
  };

  const addProjectMember = async (projectId: string, userId: string, role: ProjectRole): Promise<boolean> => {
    try {
      const res = await fetch(`/api/projects/${projectId}/members`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ userId, role, addedById: currentUser?.id })
      });
      const data = await res.json();
      if (res.ok) {
        addToast('Member Added', 'New member assigned to project.', 'success');
        await fetchProjects();
        return true;
      } else {
        addToast('Failed', data.error, 'error');
        return false;
      }
    } catch (e: any) {
      addToast('Error', e.message, 'error');
      return false;
    }
  };

  const removeProjectMember = async (projectId: string, userId: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/projects/${projectId}/members/${userId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (res.ok) {
        addToast('Member Removed', 'Team member removed from project.', 'info');
        await fetchProjects();
        await fetchTasks();
        return true;
      }
      return false;
    } catch (e: any) {
      addToast('Error', e.message, 'error');
      return false;
    }
  };

  // Task Operations
  const createTask = async (taskData: Partial<Task>): Promise<Task | null> => {
    try {
      setIsSyncing(true);
      const targetProjectId = taskData.projectId || activeProject?.id || projects[0]?.id;
      if (!targetProjectId) {
        addToast('Error', 'Please select a project first.', 'error');
        return null;
      }

      const payload = {
        ...taskData,
        projectId: targetProjectId,
        reporterId: currentUser?.id || 'usr-1'
      };

      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) {
        addToast('Task Created', `Added "${data.task.title}"`, 'success');
        await fetchTasks();
        await fetchProjects();
        setIsCreateTaskOpen(false);
        return data.task;
      } else {
        addToast('Creation Error', data.error, 'error');
        return null;
      }
    } catch (e: any) {
      addToast('Error', e.message, 'error');
      return null;
    } finally {
      setIsSyncing(false);
    }
  };

  const updateTask = async (id: string, data: Partial<Task>): Promise<boolean> => {
    try {
      setIsSyncing(true);
      const payload = {
        ...data,
        userId: currentUser?.id
      };
      const res = await fetch(`/api/tasks/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        // Optimistic / clean local update
        setTasks(prev => prev.map(t => (t.id === id ? { ...t, ...data } : t)));
        fetchTasks();
        fetchProjects();
        return true;
      }
      return false;
    } catch (e: any) {
      addToast('Error', e.message, 'error');
      return false;
    } finally {
      setIsSyncing(false);
    }
  };

  const moveTask = async (id: string, newStatus: TaskStatus, newOrder?: number): Promise<boolean> => {
    // Immediate optimistic state update for ultra-smooth drag & drop feel
    setTasks(prev =>
      prev.map(t => {
        if (t.id === id) {
          return { ...t, status: newStatus, order: newOrder !== undefined ? newOrder : t.order };
        }
        return t;
      })
    );

    // Trigger celebratory confetti if moved to DONE
    if (newStatus === 'DONE') {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.8 },
        colors: ['#10B981', '#6366F1', '#F59E0B']
      });
    }

    try {
      const res = await fetch(`/api/tasks/${id}/move`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          status: newStatus,
          newOrder,
          userId: currentUser?.id
        })
      });
      if (!res.ok) {
        fetchTasks(); // rollback if error
        return false;
      }
      fetchProjects();
      fetchDashboardStats();
      return true;
    } catch (e) {
      fetchTasks();
      return false;
    }
  };

  const deleteTask = async (id: string): Promise<boolean> => {
    try {
      setIsSyncing(true);
      const res = await fetch(`/api/tasks/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (res.ok) {
        addToast('Task Deleted', 'Task removed from board.', 'info');
        setTasks(prev => prev.filter(t => t.id !== id));
        if (selectedTaskId === id) setSelectedTaskId(null);
        fetchProjects();
        return true;
      }
      return false;
    } catch (e: any) {
      addToast('Error', e.message, 'error');
      return false;
    } finally {
      setIsSyncing(false);
    }
  };

  // Checklist Operations
  const addSubtask = async (taskId: string, text: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/tasks/${taskId}/checklist`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ text, userId: currentUser?.id })
      });
      const data = await res.json();
      if (res.ok) {
        setTasks(prev =>
          prev.map(t => (t.id === taskId ? { ...t, checklist: data.checklist } : t))
        );
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  };

  const toggleSubtask = async (taskId: string, itemId: string, completed: boolean): Promise<boolean> => {
    // Optimistic
    setTasks(prev =>
      prev.map(t => {
        if (t.id === taskId) {
          const updated = t.checklist.map(c => (c.id === itemId ? { ...c, completed } : c));
          return { ...t, checklist: updated };
        }
        return t;
      })
    );

    try {
      const res = await fetch(`/api/tasks/${taskId}/checklist/${itemId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ completed })
      });
      return res.ok;
    } catch (e) {
      fetchTasks();
      return false;
    }
  };

  const deleteSubtask = async (taskId: string, itemId: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/tasks/${taskId}/checklist/${itemId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      const data = await res.json();
      if (res.ok) {
        setTasks(prev =>
          prev.map(t => (t.id === taskId ? { ...t, checklist: data.checklist } : t))
        );
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  };

  // Attachments Operations
  const addAttachment = async (
    taskId: string,
    att: { name: string; url: string; type?: string; size?: string }
  ): Promise<boolean> => {
    try {
      const res = await fetch(`/api/tasks/${taskId}/attachments`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ ...att, userId: currentUser?.id })
      });
      const data = await res.json();
      if (res.ok) {
        setTasks(prev =>
          prev.map(t => (t.id === taskId ? { ...t, attachments: data.attachments } : t))
        );
        addToast('Attachment Added', `Attached ${att.name}`, 'success');
        return true;
      }
      return false;
    } catch (e: any) {
      addToast('Error', e.message, 'error');
      return false;
    }
  };

  const deleteAttachment = async (taskId: string, attachmentId: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/tasks/${taskId}/attachments/${attachmentId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      const data = await res.json();
      if (res.ok) {
        setTasks(prev =>
          prev.map(t => (t.id === taskId ? { ...t, attachments: data.attachments } : t))
        );
        addToast('Attachment Removed', 'Attachment was deleted.', 'info');
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  };

  // Comments Operations
  const fetchTaskComments = async (taskId: string): Promise<Comment[]> => {
    try {
      const res = await fetch(`/api/tasks/${taskId}/comments`);
      if (res.ok) {
        const data = await res.json();
        setComments(data);
        return data;
      }
      return [];
    } catch (e) {
      return [];
    }
  };

  const addComment = async (taskId: string, text: string): Promise<boolean> => {
    if (!currentUser) {
      addToast('Sign In Required', 'Please log in to leave comments.', 'warning');
      setIsAuthModalOpen(true);
      return false;
    }
    try {
      const res = await fetch(`/api/tasks/${taskId}/comments`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ userId: currentUser.id, text })
      });
      const data = await res.json();
      if (res.ok) {
        setComments(prev => [...prev, data.comment]);
        setTasks(prev =>
          prev.map(t =>
            t.id === taskId ? { ...t, commentsCount: (t.commentsCount || 0) + 1 } : t
          )
        );
        addToast('Comment Posted', 'Your reply has been added to the task thread.', 'success');
        return true;
      } else {
        addToast('Failed', data.error, 'error');
        return false;
      }
    } catch (e: any) {
      addToast('Error', e.message, 'error');
      return false;
    }
  };

  const deleteComment = async (commentId: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/comments/${commentId}?userId=${currentUser?.id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (res.ok) {
        setComments(prev => prev.filter(c => c.id !== commentId));
        addToast('Comment Deleted', 'Your comment was removed.', 'info');
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  };

  // Notification Operations
  const markNotificationAsRead = async (id: string) => {
    try {
      await fetch(`/api/notifications/${id}/read`, {
        method: 'PUT',
        headers: getAuthHeaders()
      });
      setNotifications(prev =>
        prev.map(n => (n.id === id ? { ...n, isRead: true } : n))
      );
      setUnreadNotificationsCount(prev => Math.max(0, prev - 1));
    } catch (e) {
      console.error(e);
    }
  };

  const markAllNotificationsAsRead = async () => {
    try {
      await fetch('/api/notifications/read-all', {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ userId: currentUser?.id })
      });
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadNotificationsCount(0);
      addToast('Notifications Cleared', 'All notifications marked as read.', 'info');
    } catch (e) {
      console.error(e);
    }
  };

  const clearNotifications = async () => {
    try {
      await fetch(`/api/notifications?userId=${currentUser?.id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      setNotifications([]);
      setUnreadNotificationsCount(0);
      addToast('Inbox Cleared', 'All notifications deleted.', 'info');
    } catch (e) {
      console.error(e);
    }
  };

  // Reset Filters
  const resetFilters = () => {
    setFilters(defaultFilters);
  };

  // AI Task Assistant Breakdown
  const generateAiBreakdown = async (title: string, description?: string, category?: string) => {
    try {
      setIsSyncing(true);
      const res = await fetch('/api/ai/breakdown', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          title,
          description,
          category: category || activeProject?.category || 'Software'
        })
      });
      const data = await res.json();
      return data;
    } catch (e: any) {
      addToast('AI Assistant Error', e.message, 'error');
      return null;
    } finally {
      setIsSyncing(false);
    }
  };

  // Simulate Live Real-Time Collaboration Event
  const simulateLiveEvent = async () => {
    try {
      const res = await fetch('/api/database/simulate-event', {
        method: 'POST',
        headers: getAuthHeaders()
      });
      const data = await res.json();
      if (res.ok && data.event) {
        addToast(
          '⚡️ Live Activity',
          `${data.event.user.name} ${data.event.details}`,
          'info'
        );
        fetchTasks();
        fetchNotifications();
        fetchDashboardStats();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Reset Database
  const resetDatabase = async () => {
    try {
      setIsSyncing(true);
      const res = await fetch('/api/database/reset', {
        method: 'POST',
        headers: getAuthHeaders()
      });
      if (res.ok) {
        addToast('Database Reset', 'Reset all collections to initial seed state.', 'success');
        await Promise.all([
          fetchUsers(),
          fetchProjects(),
          fetchTasks(),
          fetchNotifications(),
          fetchDashboardStats()
        ]);
      }
    } catch (e: any) {
      addToast('Error', e.message, 'error');
    } finally {
      setIsSyncing(false);
    }
  };

  // Export Database
  const exportDatabase = async () => {
    try {
      const res = await fetch('/api/database/export');
      const data = await res.json();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `projectflow_db_export_${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      addToast('Database Exported', 'Downloaded full MongoDB JSON export.', 'success');
    } catch (e: any) {
      addToast('Export Error', e.message, 'error');
    }
  };

  const selectedTask = tasks.find(t => t.id === selectedTaskId) || null;

  return (
    <ProjectContext.Provider
      value={{
        currentUser,
        token,
        login,
        register,
        logout,
        updateProfile,
        allUsers,
        fetchUsers,
        darkMode,
        toggleDarkMode,
        currentPage,
        setCurrentPage,
        viewMode,
        setViewMode,
        projects,
        activeProject,
        setActiveProject,
        fetchProjects,
        createProject,
        updateProject,
        deleteProject,
        addProjectMember,
        removeProjectMember,
        tasks,
        fetchTasks,
        createTask,
        updateTask,
        moveTask,
        deleteTask,
        addSubtask,
        toggleSubtask,
        deleteSubtask,
        addAttachment,
        deleteAttachment,
        comments,
        fetchTaskComments,
        addComment,
        deleteComment,
        notifications,
        unreadNotificationsCount,
        fetchNotifications,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        clearNotifications,
        dashboardStats,
        fetchDashboardStats,
        filters,
        setFilters,
        resetFilters,
        selectedTaskId,
        setSelectedTaskId,
        selectedTask,
        isCreateTaskOpen,
        setIsCreateTaskOpen,
        isCreateProjectOpen,
        setIsCreateProjectOpen,
        isAiCopilotOpen,
        setIsAiCopilotOpen,
        isTask3ShowcaseOpen,
        setIsTask3ShowcaseOpen,
        isAuthModalOpen,
        setIsAuthModalOpen,
        isNotificationsOpen,
        setIsNotificationsOpen,
        generateAiBreakdown,
        simulateLiveEvent,
        resetDatabase,
        exportDatabase,
        toasts,
        addToast,
        removeToast,
        isLoading,
        isSyncing
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
};

export const useProject = () => {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error('useProject must be used within a ProjectProvider');
  }
  return context;
};
