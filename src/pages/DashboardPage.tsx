import React from 'react';
import {
  FolderKanban,
  CheckCircle2,
  Clock,
  AlertCircle,
  TrendingUp,
  Activity,
  Flame,
  ArrowUpRight,
  Sparkles,
  Calendar,
  Users,
  Plus
} from 'lucide-react';
import { useProject } from '../context/ProjectContext';

export const DashboardPage: React.FC = () => {
  const {
    dashboardStats,
    projects,
    tasks,
    currentUser,
    setCurrentPage,
    setActiveProject,
    setIsCreateTaskOpen,
    setIsCreateProjectOpen,
    setSelectedTaskId
  } = useProject();

  const totalTasks = tasks.length;
  const doneTasks = tasks.filter(t => t.status === 'DONE').length;
  const inProgressTasks = tasks.filter(t => t.status === 'IN_PROGRESS').length;
  const todoTasks = tasks.filter(t => t.status === 'TODO').length;
  const reviewTasks = tasks.filter(t => t.status === 'REVIEW').length;
  const overdueTasks = tasks.filter(
    t => t.dueDate && t.dueDate < new Date().toISOString().split('T')[0] && t.status !== 'DONE'
  );

  const completionRate = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  const urgentCount = tasks.filter(t => t.priority === 'urgent').length;
  const highCount = tasks.filter(t => t.priority === 'high').length;
  const mediumCount = tasks.filter(t => t.priority === 'medium').length;
  const lowCount = tasks.filter(t => t.priority === 'low').length;

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">
      {/* Top Banner / Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 rounded-3xl p-6 text-white shadow-xl">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/30 border border-indigo-400/40 text-indigo-200">
              Workspace Overview
            </span>
            <span className="text-xs text-indigo-300">
              Sprint 24 • Q3 Roadmap
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight">
            Welcome back, {currentUser?.name || 'Lead Architect'} 👋
          </h1>
          <p className="text-xs text-indigo-200/90 max-w-lg leading-relaxed">
            You have {overdueTasks.length > 0 ? `${overdueTasks.length} overdue tasks requiring attention` : 'all tasks on track'} and {inProgressTasks} tasks currently in progress.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => setIsCreateTaskOpen(true)}
            className="px-4 py-2 rounded-xl bg-white text-indigo-900 font-bold text-xs hover:bg-indigo-50 transition-colors flex items-center gap-1.5 shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Create Task</span>
          </button>
          <button
            onClick={() => setCurrentPage('board')}
            className="px-4 py-2 rounded-xl bg-indigo-700/80 hover:bg-indigo-700 text-white font-semibold text-xs transition-colors flex items-center gap-1.5 border border-indigo-500/40"
          >
            <span>Open Board</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Projects */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Active Projects
            </span>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
              <FolderKanban className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">
              {projects.length}
            </span>
            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              100% On Schedule
            </span>
          </div>
        </div>

        {/* Task Completion Rate */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Task Completion Rate
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">
              {completionRate}%
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {doneTasks} of {totalTasks} done
            </span>
          </div>
          {/* Progress bar */}
          <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-500"
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </div>

        {/* In Progress */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              In Development
            </span>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">
              {inProgressTasks}
            </span>
            <span className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">
              Active Sprint
            </span>
          </div>
        </div>

        {/* Overdue / Urgent */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Overdue / Urgent
            </span>
            <div className="w-8 h-8 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center font-bold">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">
              {overdueTasks.length}
            </span>
            <span className="text-xs text-rose-600 dark:text-rose-400 font-medium">
              Needs Triage
            </span>
          </div>
        </div>
      </div>

      {/* Middle Section: Workflow Breakdown & Priority Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Column Workflow Stats */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">
                Task Status Breakdown
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Current distribution across Kanban lifecycle columns
              </p>
            </div>
            <span className="text-xs font-mono font-semibold px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              {totalTasks} Total Tasks
            </span>
          </div>

          {/* 4 Status Bars */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-1">
              <p className="text-[11px] font-semibold text-slate-400 uppercase">To Do</p>
              <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{todoTasks}</p>
              <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-slate-400 rounded-full"
                  style={{ width: `${totalTasks > 0 ? (todoTasks / totalTasks) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 space-y-1">
              <p className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 uppercase">In Progress</p>
              <p className="text-2xl font-bold text-indigo-900 dark:text-indigo-100">{inProgressTasks}</p>
              <div className="w-full h-1.5 bg-indigo-200 dark:bg-indigo-900 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-600 rounded-full"
                  style={{ width: `${totalTasks > 0 ? (inProgressTasks / totalTasks) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-amber-50/50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 space-y-1">
              <p className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 uppercase">Review</p>
              <p className="text-2xl font-bold text-amber-900 dark:text-amber-100">{reviewTasks}</p>
              <div className="w-full h-1.5 bg-amber-200 dark:bg-amber-900 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-500 rounded-full"
                  style={{ width: `${totalTasks > 0 ? (reviewTasks / totalTasks) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 space-y-1">
              <p className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 uppercase">Done</p>
              <p className="text-2xl font-bold text-emerald-900 dark:text-emerald-100">{doneTasks}</p>
              <div className="w-full h-1.5 bg-emerald-200 dark:bg-emerald-900 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full"
                  style={{ width: `${totalTasks > 0 ? (doneTasks / totalTasks) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>

          {/* Project List Quick Access */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <h4 className="font-bold text-xs text-slate-700 dark:text-slate-300">
              Project Portfolio Health
            </h4>
            <div className="space-y-2">
              {projects.map(p => {
                const projectTasks = tasks.filter(t => t.projectId === p.id);
                const pDone = projectTasks.filter(t => t.status === 'DONE').length;
                const pRate = projectTasks.length > 0 ? Math.round((pDone / projectTasks.length) * 100) : 0;
                return (
                  <div
                    key={p.id}
                    onClick={() => {
                      setActiveProject(p);
                      setCurrentPage('board');
                    }}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 flex items-center justify-between hover:bg-indigo-50/50 dark:hover:bg-indigo-950/30 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: p.color }}
                      />
                      <div>
                        <p className="font-semibold text-xs text-slate-800 dark:text-slate-100">
                          {p.name}
                        </p>
                        <p className="text-[10px] text-slate-400 font-mono">
                          [{p.key}] • Due {p.dueDate}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="w-24 text-right">
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                          {pRate}%
                        </span>
                        <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden mt-1">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{ width: `${pRate}%`, backgroundColor: p.color }}
                          />
                        </div>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-slate-400" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Priority & Activity Stream */}
        <div className="space-y-6">
          {/* Priority breakdown */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
            <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">
              Priority Distribution
            </h3>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between p-2 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200/60 dark:border-rose-800">
                <span className="font-semibold">🔴 Urgent</span>
                <span className="font-bold font-mono">{urgentCount} tasks</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200/60 dark:border-amber-800">
                <span className="font-semibold">🟠 High</span>
                <span className="font-bold font-mono">{highCount} tasks</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800">
                <span className="font-semibold">🔵 Medium</span>
                <span className="font-bold font-mono">{mediumCount} tasks</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                <span className="font-semibold">⚪ Low</span>
                <span className="font-bold font-mono">{lowCount} tasks</span>
              </div>
            </div>
          </div>

          {/* Recent Workspace Activity Stream */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-indigo-500" />
                <span>Live Activity Stream</span>
              </h3>
            </div>

            <div className="space-y-3 max-h-56 overflow-y-auto text-xs">
              {dashboardStats?.recentActivities && dashboardStats.recentActivities.length > 0 ? (
                dashboardStats.recentActivities.slice(0, 5).map(act => (
                  <div key={act.id} className="flex items-start gap-2.5">
                    <img
                      src={act.user.avatar}
                      alt={act.user.name}
                      className="w-6 h-6 rounded-full object-cover shrink-0 mt-0.5"
                    />
                    <div className="min-w-0">
                      <p className="font-medium text-slate-800 dark:text-slate-200 leading-snug">
                        <strong className="text-slate-900 dark:text-slate-100">{act.user.name}</strong> {act.details || act.action}
                      </p>
                      <span className="text-[10px] text-slate-400">
                        {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 italic">No recent activity logs.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
