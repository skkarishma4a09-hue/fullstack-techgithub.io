import React, { useState } from 'react';
import {
  CheckSquare,
  MessageSquare,
  Paperclip,
  Calendar,
  AlertCircle,
  Clock,
  MoreVertical,
  ArrowRight,
  GripVertical,
  CheckCircle2
} from 'lucide-react';
import { Task, TaskPriority, TaskStatus } from '../types';
import { useProject } from '../context/ProjectContext';

interface TaskCardProps {
  task: Task;
  onDragStart: (e: React.DragEvent, task: Task) => void;
  onDragEnd: (e: React.DragEvent) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onDragStart, onDragEnd }) => {
  const { setSelectedTaskId, moveTask, deleteTask } = useProject();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Priority styling
  const priorityConfig: Record<TaskPriority, { label: string; bg: string; text: string; dot: string }> = {
    urgent: {
      label: 'Urgent',
      bg: 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800',
      text: 'text-rose-700 dark:text-rose-300',
      dot: 'bg-rose-500'
    },
    high: {
      label: 'High',
      bg: 'bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800',
      text: 'text-amber-700 dark:text-amber-300',
      dot: 'bg-amber-500'
    },
    medium: {
      label: 'Medium',
      bg: 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-200 dark:border-indigo-800',
      text: 'text-indigo-700 dark:text-indigo-300',
      dot: 'bg-indigo-500'
    },
    low: {
      label: 'Low',
      bg: 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700',
      text: 'text-slate-600 dark:text-slate-400',
      dot: 'bg-slate-400'
    }
  };

  const priorityInfo = priorityConfig[task.priority] || priorityConfig.medium;

  // Due date status calculation
  const getDueDateStatus = () => {
    if (!task.dueDate) return null;
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const isOverdue = task.dueDate < todayStr && task.status !== 'DONE';
    const isToday = task.dueDate === todayStr;

    const formattedDate = new Date(task.dueDate).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });

    if (isOverdue) {
      return {
        text: `${formattedDate} (Overdue)`,
        className: 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900',
        icon: AlertCircle
      };
    }
    if (isToday) {
      return {
        text: `Today`,
        className: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-900',
        icon: Clock
      };
    }
    return {
      text: formattedDate,
      className: 'text-slate-500 dark:text-slate-400 bg-slate-100/80 dark:bg-slate-800 border border-slate-200 dark:border-slate-700',
      icon: Calendar
    };
  };

  const dueDateStatus = getDueDateStatus();

  // Checklist counts
  const totalChecklist = task.checklist ? task.checklist.length : 0;
  const completedChecklist = task.checklist ? task.checklist.filter(c => c.completed).length : 0;

  const handleCardClick = (e: React.MouseEvent) => {
    // If clicked on quick-action menu button, ignore opening drawer
    if ((e.target as HTMLElement).closest('.quick-action-menu')) return;
    setSelectedTaskId(task.id);
  };

  const nextStatuses: { status: TaskStatus; label: string }[] = [
    { status: 'TODO', label: 'To Do' },
    { status: 'IN_PROGRESS', label: 'In Progress' },
    { status: 'REVIEW', label: 'Review' },
    { status: 'DONE', label: 'Done' }
  ].filter(s => s.status !== task.status);

  return (
    <div
      draggable
      onDragStart={e => onDragStart(e, task)}
      onDragEnd={onDragEnd}
      onClick={handleCardClick}
      className="group relative bg-white dark:bg-slate-900 rounded-xl p-3.5 border border-slate-200/90 dark:border-slate-800 shadow-xs hover:shadow-md hover:border-indigo-400/80 dark:hover:border-indigo-500/60 transition-all duration-150 cursor-grab active:cursor-grabbing select-none"
    >
      {/* Top row: Key, Priority Pill, Quick Menu */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <GripVertical className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
          <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {task.projectKey ? `${task.projectKey}-${task.taskNumber}` : `PRJ-${task.taskNumber || 100}`}
          </span>
          <span
            className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${priorityInfo.bg} ${priorityInfo.text}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${priorityInfo.dot}`} />
            {priorityInfo.label}
          </span>
        </div>

        {/* Quick Menu Button */}
        <div className="relative quick-action-menu">
          <button
            onClick={e => {
              e.stopPropagation();
              setIsMenuOpen(!isMenuOpen);
            }}
            className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <MoreVertical className="w-3.5 h-3.5" />
          </button>

          {isMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={e => {
                  e.stopPropagation();
                  setIsMenuOpen(false);
                }}
              />
              <div className="absolute right-0 mt-1 w-44 rounded-xl bg-white dark:bg-slate-900 shadow-xl border border-slate-200 dark:border-slate-800 z-50 py-1 text-xs animate-in fade-in zoom-in-95 duration-100">
                <p className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Move To Column
                </p>
                {nextStatuses.map(s => (
                  <button
                    key={s.status}
                    onClick={e => {
                      e.stopPropagation();
                      moveTask(task.id, s.status);
                      setIsMenuOpen(false);
                    }}
                    className="w-full px-3 py-1.5 text-left text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-between"
                  >
                    <span>{s.label}</span>
                    <ArrowRight className="w-3 h-3 text-slate-400" />
                  </button>
                ))}
                <div className="border-t border-slate-100 dark:border-slate-800 my-1" />
                <button
                  onClick={e => {
                    e.stopPropagation();
                    deleteTask(task.id);
                    setIsMenuOpen(false);
                  }}
                  className="w-full px-3 py-1.5 text-left text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                >
                  Delete Task
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Task Title */}
      <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 line-clamp-2 leading-snug mb-1.5 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
        {task.title}
      </h4>

      {/* Description Snippet (if available) */}
      {task.description && (
        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-2.5 font-normal leading-relaxed">
          {task.description.replace(/[#*`_]/g, '')}
        </p>
      )}

      {/* Tags / Labels */}
      {task.labels && task.labels.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {task.labels.slice(0, 3).map((lbl, idx) => (
            <span
              key={idx}
              className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60"
            >
              #{lbl}
            </span>
          ))}
          {task.labels.length > 3 && (
            <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-400">
              +{task.labels.length - 3}
            </span>
          )}
        </div>
      )}

      {/* Checklist Progress Bar (if checklists exist) */}
      {totalChecklist > 0 && (
        <div className="mb-3 space-y-1">
          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1">
              <CheckSquare className="w-3 h-3" />
              <span>Subtasks</span>
            </span>
            <span className="font-semibold">
              {completedChecklist}/{totalChecklist}
            </span>
          </div>
          <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                completedChecklist === totalChecklist ? 'bg-emerald-500' : 'bg-indigo-500'
              }`}
              style={{ width: `${(completedChecklist / totalChecklist) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Card Footer: Due date, Attachments, Comments, Assignee */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800/80">
        <div className="flex items-center gap-2">
          {dueDateStatus && (
            <span
              className={`inline-flex items-center gap-1 text-[11px] font-medium px-1.5 py-0.5 rounded ${dueDateStatus.className}`}
            >
              <dueDateStatus.icon className="w-3 h-3" />
              <span>{dueDateStatus.text}</span>
            </span>
          )}

          {task.attachments && task.attachments.length > 0 && (
            <span className="inline-flex items-center gap-0.5 text-[11px] text-slate-400">
              <Paperclip className="w-3 h-3" />
              <span>{task.attachments.length}</span>
            </span>
          )}

          {task.commentsCount > 0 && (
            <span className="inline-flex items-center gap-0.5 text-[11px] text-slate-400">
              <MessageSquare className="w-3 h-3" />
              <span>{task.commentsCount}</span>
            </span>
          )}
        </div>

        {/* Assignee Avatar */}
        <div>
          {task.assignee ? (
            <img
              src={task.assignee.avatar}
              alt={task.assignee.name}
              title={`Assigned to ${task.assignee.name}`}
              className="w-6 h-6 rounded-full object-cover border border-slate-200 dark:border-slate-700 ring-1 ring-white dark:ring-slate-900"
            />
          ) : (
            <div
              title="Unassigned task"
              className="w-6 h-6 rounded-full border border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-center text-[10px] text-slate-400"
            >
              ?
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
