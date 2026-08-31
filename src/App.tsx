import React from 'react';
import { ProjectProvider, useProject } from './context/ProjectContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { KanbanBoard } from './components/KanbanBoard';
import { DashboardPage } from './pages/DashboardPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { TeamPage } from './pages/TeamPage';
import { ProfilePage } from './pages/ProfilePage';
import { TaskDetailModal } from './components/TaskDetailModal';
import { CreateTaskModal } from './components/CreateTaskModal';
import { CreateProjectModal } from './components/CreateProjectModal';
import { AiTaskAssistantModal } from './components/AiTaskAssistantModal';
import { NotificationsDrawer } from './components/NotificationsDrawer';
import { CodeAlphaTask3Modal } from './components/CodeAlphaTask3Modal';
import { AuthModal } from './components/AuthModal';
import { ToastContainer } from './components/ToastContainer';
import {
  Kanban,
  LayoutDashboard,
  FolderKanban,
  Users,
  UserCheck,
  Plus
} from 'lucide-react';
import { PageType } from './types';

const MainLayout: React.FC = () => {
  const { currentPage, setCurrentPage, setIsCreateTaskOpen, isLoading } = useProject();

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'projects':
        return <ProjectsPage />;
      case 'team':
        return <TeamPage />;
      case 'profile':
        return <ProfilePage />;
      case 'board':
      default:
        return <KanbanBoard />;
    }
  };

  const mobileNavItems: { id: PageType; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'board', label: 'Board', icon: Kanban },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'projects', label: 'Projects', icon: FolderKanban },
    { id: 'team', label: 'Team', icon: Users },
    { id: 'profile', label: 'Profile', icon: UserCheck }
  ];

  if (isLoading) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-slate-900 text-white space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-cyan-400 flex items-center justify-center animate-bounce shadow-lg shadow-indigo-500/30">
          <Kanban className="w-7 h-7 text-white" />
        </div>
        <p className="text-sm font-semibold tracking-wide text-slate-300">
          Loading ProjectFlow Workspace...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors selection:bg-indigo-500 selection:text-white">
      {/* Top Header Navbar */}
      <Navbar />

      {/* Main Container */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Structural Sidebar */}
        <Sidebar />

        {/* Dynamic Page Canvas */}
        <main className="flex-1 flex flex-col overflow-hidden pb-16 md:pb-0">
          {renderCurrentPage()}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 flex items-center justify-around px-2 z-30">
        {mobileNavItems.map(item => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentPage(item.id)}
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
                isActive
                  ? 'text-indigo-600 dark:text-indigo-400 font-bold'
                  : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span className="text-[10px]">{item.label}</span>
            </button>
          );
        })}
        {/* Quick Add Floating Trigger on Mobile */}
        <button
          onClick={() => setIsCreateTaskOpen(true)}
          className="flex flex-col items-center justify-center px-2 text-indigo-600 dark:text-indigo-400"
          title="Create Task"
        >
          <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-md">
            <Plus className="w-4 h-4" />
          </div>
          <span className="text-[10px] mt-0.5">New</span>
        </button>
      </div>

      {/* Modals and Drawers */}
      <TaskDetailModal />
      <CreateTaskModal />
      <CreateProjectModal />
      <AiTaskAssistantModal />
      <NotificationsDrawer />
      <CodeAlphaTask3Modal />
      <AuthModal />
      <ToastContainer />
    </div>
  );
};

export function App() {
  return (
    <ProjectProvider>
      <MainLayout />
    </ProjectProvider>
  );
}

export default App;
