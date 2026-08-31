import React, { useState } from 'react';
import {
  Circle,
  Clock,
  CheckCircle2,
  AlertCircle,
  Plus,
  Filter,
  Users,
  Calendar,
  Sparkles,
  SlidersHorizontal,
  ChevronRight,
  ArrowUpDown,
  Search
} from 'lucide-react';
import { Task, TaskStatus, TaskPriority } from '../types';
import { useProject } from '../context/ProjectContext';
import { TaskCard } from './TaskCard';

export const KanbanBoard: React.FC = () => {
  const {
    tasks,
    activeProject,
    moveTask,
    createTask,
    setIsCreateTaskOpen,
    setIsAiCopilotOpen,
    filters,
    setFilters,
    resetFilters,
    allUsers
  } = useProject();

  const [draggedTask, setDraggedTask] = useState<Task | null>(null);
  const [activeDropColumn, setActiveDropColumn] = useState<TaskStatus | null>(null);
  const [quickAddColumn, setQuickAddColumn] = useState<TaskStatus | null>(null);
  const [quickAddTitle, setQuickAddTitle] = useState('');

  // 4 Columns Configuration as specified in CodeAlpha Task 3: TO DO -> IN PROGRESS -> REVIEW -> DONE
  const columns: {
    status: TaskStatus;
    title: string;
    description: string;
    icon: React.FC<{ className?: string }>;
    accentColor: string;
    badgeBg: string;
    badgeText: string;
  }[] = [
    {
      status: 'TODO',
      title: 'To Do',
      description: 'Tasks planned & ready for development',
      icon: Circle,
      accentColor: 'border-t-slate-400',
      badgeBg: 'bg-slate-100 dark:bg-slate-800',
      badgeText: 'text-slate-700 dark:text-slate-300'
    },
    {
      status: 'IN_PROGRESS',
      title: 'In Progress',
      description: 'Currently actively being worked on',
      icon: Clock,
      accentColor: 'border-t-indigo-500',
      badgeBg: 'bg-indigo-50 dark:bg-indigo-950/60',
      badgeText: 'text-indigo-700 dark:text-indigo-300'
    },
    {
      status: 'REVIEW',
      title: 'Review',
      description: 'Pending code review or QA verification',
      icon: AlertCircle,
      accentColor: 'border-t-amber-500',
      badgeBg: 'bg-amber-50 dark:bg-amber-950/60',
      badgeText: 'text-amber-700 dark:text-amber-300'
    },
    {
      status: 'DONE',
      title: 'Done',
      description: 'Completed and verified tasks',
      icon: CheckCircle2,
      accentColor: 'border-t-emerald-500',
      badgeBg: 'bg-emerald-50 dark:bg-emerald-950/60',
      badgeText: 'text-emerald-700 dark:text-emerald-300'
    }
  ];

  // Drag & Drop Handlers
  const handleDragStart = (e: React.DragEvent, task: Task) => {
    setDraggedTask(task);
    e.dataTransfer.setData('text/plain', task.id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnd = () => {
    setDraggedTask(null);
    setActiveDropColumn(null);
  };

  const handleDragOver = (e: React.DragEvent, status: TaskStatus) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (activeDropColumn !== status) {
      setActiveDropColumn(status);
    }
  };

  const handleDragLeave = (e: React.DragEvent, status: TaskStatus) => {
    // Only clear if leaving the main column container
    if (activeDropColumn === status) {
      setActiveDropColumn(null);
    }
  };

  const handleDrop = async (e: React.DragEvent, targetStatus: TaskStatus) => {
    e.preventDefault();
    setActiveDropColumn(null);
    const taskId = e.dataTransfer.getData('text/plain');
    if (!taskId) return;

    if (draggedTask && draggedTask.status !== targetStatus) {
      await moveTask(taskId, targetStatus);
    }
    setDraggedTask(null);
  };

  // Quick Inline Add Task
  const handleQuickAddSubmit = async (status: TaskStatus) => {
    if (!quickAddTitle.trim()) {
      setQuickAddColumn(null);
      return;
    }
    await createTask({
      title: quickAddTitle.trim(),
      status,
      projectId: activeProject?.id,
      priority: 'medium'
    });
    setQuickAddTitle('');
    setQuickAddColumn(null);
  };

  const hasActiveFilters =
    filters.search !== '' ||
    filters.assigneeId !== 'all' ||
    filters.priority.length > 0 ||
    filters.dueDateRange !== 'all' ||
    filters.label !== 'all';

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-100/60 dark:bg-slate-950/40">
      {/* Board Header & Filter Bar */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 p-4 shrink-0 transition-colors">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          {/* Project Title & Category Info */}
          <div>
            <div className="flex items-center gap-2">
              <span
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: activeProject?.color || '#6366F1' }}
              />
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                {activeProject ? activeProject.name : 'Project Kanban Board'}
              </h2>
              {activeProject && (
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-semibold border border-slate-200 dark:border-slate-700">
                  {activeProject.key}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              4-Column Workflow: To Do → In Progress → Review → Done
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setIsAiCopilotOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 hover:bg-purple-100 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
              <span>AI Task Breakdown</span>
            </button>

            <button
              onClick={() => setIsCreateTaskOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-xs transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Task</span>
            </button>
          </div>
        </div>

        {/* Filter Controls Row */}
        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 flex-wrap text-xs">
          <div className="flex items-center gap-2 flex-wrap">
            {/* Assignee Filter */}
            <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-200/80 dark:border-slate-700/80">
              <Users className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={filters.assigneeId}
                onChange={e => setFilters(prev => ({ ...prev, assigneeId: e.target.value }))}
                className="bg-transparent text-slate-700 dark:text-slate-200 font-medium focus:outline-none cursor-pointer"
              >
                <option value="all">All Assignees</option>
                {allUsers.map(u => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Priority Filter */}
            <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-200/80 dark:border-slate-700/80">
              <span className="w-2 h-2 rounded-full bg-indigo-500" />
              <select
                value={filters.priority[0] || 'all'}
                onChange={e =>
                  setFilters(prev => ({
                    ...prev,
                    priority: e.target.value === 'all' ? [] : [e.target.value as TaskPriority]
                  }))
                }
                className="bg-transparent text-slate-700 dark:text-slate-200 font-medium focus:outline-none cursor-pointer"
              >
                <option value="all">All Priorities</option>
                <option value="urgent">Urgent</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            {/* Due Date Filter */}
            <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-200/80 dark:border-slate-700/80">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={filters.dueDateRange}
                onChange={e =>
                  setFilters(prev => ({
                    ...prev,
                    dueDateRange: e.target.value as FilterState['dueDateRange']
                  }))
                }
                className="bg-transparent text-slate-700 dark:text-slate-200 font-medium focus:outline-none cursor-pointer"
              >
                <option value="all">All Due Dates</option>
                <option value="today">Due Today</option>
                <option value="this_week">Due This Week</option>
                <option value="overdue">Overdue Only</option>
              </select>
            </div>

            {/* Clear Filter Button */}
            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                className="px-2.5 py-1 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 font-medium transition-colors"
              >
                Reset Filters
              </button>
            )}
          </div>

          <div className="text-slate-500 dark:text-slate-400 font-medium">
            Showing <strong className="text-slate-800 dark:text-slate-200">{tasks.length}</strong> tasks
          </div>
        </div>
      </div>

      {/* 4-Column Drag and Drop Kanban Board Canvas */}
      <div className="flex-1 overflow-x-auto p-4 sm:p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 h-full min-w-[300px] lg:min-w-[1000px] items-start">
          {columns.map(col => {
            const columnTasks = tasks.filter(t => t.status === col.status);
            const isDropTarget = activeDropColumn === col.status;
            const Icon = col.icon;

            return (
              <div
                key={col.status}
                onDragOver={e => handleDragOver(e, col.status)}
                onDragLeave={e => handleDragLeave(e, col.status)}
                onDrop={e => handleDrop(e, col.status)}
                className={`flex flex-col max-h-[calc(100vh-14rem)] rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/90 dark:border-slate-800 shadow-xs transition-all duration-200 ${
                  isDropTarget
                    ? 'ring-2 ring-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/30 border-indigo-300 dark:border-indigo-700'
                    : ''
                }`}
              >
                {/* Column Header */}
                <div className="p-3.5 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between bg-white/60 dark:bg-slate-900/40 rounded-t-2xl">
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                    <span className="font-bold text-sm text-slate-800 dark:text-slate-100">
                      {col.title}
                    </span>
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full ${col.badgeBg} ${col.badgeText}`}
                    >
                      {columnTasks.length}
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      setQuickAddColumn(quickAddColumn === col.status ? null : col.status);
                      setQuickAddTitle('');
                    }}
                    className="p-1 rounded-lg text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
                    title={`Add task to ${col.title}`}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {/* Quick Add Inline Input */}
                {quickAddColumn === col.status && (
                  <div className="p-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 animate-in fade-in duration-150">
                    <input
                      type="text"
                      autoFocus
                      placeholder="Task title..."
                      value={quickAddTitle}
                      onChange={e => setQuickAddTitle(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter') handleQuickAddSubmit(col.status);
                        if (e.key === 'Escape') setQuickAddColumn(null);
                      }}
                      className="w-full px-3 py-1.5 text-xs rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <div className="flex items-center justify-end gap-1.5 mt-2">
                      <button
                        onClick={() => setQuickAddColumn(null)}
                        className="px-2.5 py-1 text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 font-medium"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleQuickAddSubmit(col.status)}
                        className="px-3 py-1 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                )}

                {/* Task Cards Container */}
                <div className="flex-1 overflow-y-auto p-3 space-y-3 min-h-[140px]">
                  {columnTasks.length === 0 ? (
                    <div className="h-32 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl flex flex-col items-center justify-center p-4 text-center">
                      <p className="text-xs font-medium text-slate-400 dark:text-slate-400">
                        Drop tasks here
                      </p>
                      <button
                        onClick={() => setQuickAddColumn(col.status)}
                        className="mt-1.5 text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
                      >
                        + Add a task
                      </button>
                    </div>
                  ) : (
                    columnTasks.map(task => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onDragStart={handleDragStart}
                        onDragEnd={handleDragEnd}
                      />
                    ))
                  )}

                  {/* Drop zone placeholder when hovering */}
                  {isDropTarget && draggedTask && draggedTask.status !== col.status && (
                    <div className="border-2 border-dashed border-indigo-400 dark:border-indigo-600 rounded-xl p-3 bg-indigo-50/50 dark:bg-indigo-950/40 text-center text-xs text-indigo-600 dark:text-indigo-400 font-semibold animate-pulse">
                      Drop "{draggedTask.title.slice(0, 24)}..." into {col.title}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
