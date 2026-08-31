import React from 'react';
import {
  LayoutDashboard,
  Kanban,
  FolderKanban,
  Users,
  UserCheck,
  Plus,
  Sparkles,
  Database,
  Download,
  RotateCcw,
  Code2,
  ExternalLink,
  Layers,
  Flame,
  CheckCircle,
  HelpCircle
} from 'lucide-react';
import { useProject } from '../context/ProjectContext';
import { PageType } from '../types';

export const Sidebar: React.FC = () => {
  const {
    currentPage,
    setCurrentPage,
    projects,
    activeProject,
    setActiveProject,
    setIsCreateProjectOpen,
    setIsCreateTaskOpen,
    setIsAiCopilotOpen,
    setIsTask3ShowcaseOpen,
    resetDatabase,
    exportDatabase,
    currentUser,
    tasks
  } = useProject();

  const navItems: { id: PageType; label: string; icon: React.FC<{ className?: string }>; badge?: number | string }[] = [
    { id: 'board', label: 'Kanban Board', icon: Kanban, badge: tasks.length },
    { id: 'dashboard', label: 'Dashboard & Analytics', icon: LayoutDashboard },
    { id: 'projects', label: 'Projects Portfolio', icon: FolderKanban, badge: projects.length },
    { id: 'team', label: 'Team Members', icon: Users },
    { id: 'profile', label: 'My Workspace', icon: UserCheck }
  ];

  return (
    <aside className="w-64 border-r border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 flex flex-col h-[calc(100vh-4rem)] shrink-0 transition-colors hidden md:flex">
      {/* Top action: Quick Create Button */}
      <div className="p-4 border-b border-slate-200/80 dark:border-slate-800/80">
        <button
          onClick={() => setIsCreateTaskOpen(true)}
          className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-sm shadow-indigo-500/20 transition-all cursor-pointer group"
        >
          <Plus className="w-4 h-4 transition-transform group-hover:rotate-90" />
          <span>Create New Task</span>
        </button>
      </div>

      {/* Main Navigation Links */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <div>
          <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400 mb-2">
            Navigation
          </p>
          <nav className="space-y-1">
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive最为 = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentPage(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                    isActive最为
                      ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-semibold shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive最为 ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge !== undefined && (
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        isActive最为
                          ? 'bg-indigo-200 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Project Section with "+ New" */}
        <div>
          <div className="px-3 flex items-center justify-between mb-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400">
              Active Projects
            </p>
            <button
              onClick={() => setIsCreateProjectOpen(true)}
              className="text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
              title="Create new project"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-1">
            {projects.map(p => {
              const isSelected = activeProject?.id === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => {
                    setActiveProject(p);
                    setCurrentPage('board');
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-left transition-all ${
                    isSelected
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs border border-slate-200/80 dark:border-slate-700'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100/80 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: p.color }}
                    />
                    <span className="truncate font-medium">{p.name}</span>
                  </div>
                  <span className="text-[10px] font-mono uppercase text-slate-400 shrink-0">
                    {p.key}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* AI & Innovation Tools */}
        <div>
          <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400 mb-2">
            Smart Features
          </p>
          <div className="space-y-1">
            <button
              onClick={() => setIsAiCopilotOpen(true)}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-purple-700 dark:text-purple-300 bg-purple-50/60 dark:bg-purple-950/30 hover:bg-purple-100 dark:hover:bg-purple-950/60 transition-colors border border-purple-200/60 dark:border-purple-900/40"
            >
              <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
              <span>Gemini AI Task Breakdown</span>
            </button>

            <button
              onClick={() => setIsTask3ShowcaseOpen(true)}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50/60 dark:bg-emerald-950/30 hover:bg-emerald-100 dark:hover:bg-emerald-950/60 transition-colors border border-emerald-200/60 dark:border-emerald-900/40"
            >
              <Code2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>CodeAlpha Task 3 Spec</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Footer: Database Actions & Internship Credits */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/40 space-y-2">
        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 px-1">
          <span className="flex items-center gap-1">
            <Database className="w-3 h-3 text-indigo-500" />
            <span>MongoDB In-Memory</span>
          </span>
          <div className="flex items-center gap-1.5">
            <button
              onClick={resetDatabase}
              title="Reset Database to Seed Data"
              className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded transition-colors text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
            <button
              onClick={exportDatabase}
              title="Export MongoDB State as JSON"
              className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded transition-colors text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <Download className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* CodeAlpha Task 3 Badge */}
        <div className="p-2 rounded-lg bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200/60 dark:border-indigo-800/40 text-[11px]">
          <div className="flex items-center justify-between font-semibold text-indigo-900 dark:text-indigo-200">
            <span>CodeAlpha Task 3</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          </div>
          <p className="text-[10px] text-indigo-700 dark:text-indigo-300 mt-0.5">
            Full-Stack Project Management Tool
          </p>
        </div>
      </div>
    </aside>
  );
};
