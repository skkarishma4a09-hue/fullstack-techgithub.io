import React, { useState, useEffect } from 'react';
import {
  X,
  CheckCircle2,
  Circle,
  Clock,
  AlertCircle,
  Calendar,
  User as UserIcon,
  Tag,
  Paperclip,
  CheckSquare,
  MessageSquare,
  Sparkles,
  Trash2,
  Plus,
  Send,
  Link,
  Upload,
  Layers,
  History,
  Edit3
} from 'lucide-react';
import { Task, TaskPriority, TaskStatus, Comment, ActivityLog } from '../types';
import { useProject } from '../context/ProjectContext';

export const TaskDetailModal: React.FC = () => {
  const {
    selectedTaskId,
    setSelectedTaskId,
    tasks,
    updateTask,
    deleteTask,
    moveTask,
    addSubtask,
    toggleSubtask,
    deleteSubtask,
    addAttachment,
    deleteAttachment,
    fetchTaskComments,
    addComment,
    deleteComment,
    currentUser,
    allUsers,
    generateAiBreakdown
  } = useProject();

  const task = tasks.find(t => t.id === selectedTaskId);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [status, setStatus] = useState<TaskStatus>('TODO');
  const [assigneeId, setAssigneeId] = useState<string>('');
  const [dueDate, setDueDate] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [newTag, setNewTag] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [newSubtaskText, setNewSubtaskText] = useState('');
  const [newCommentText, setNewCommentText] = useState('');
  const [taskComments, setTaskComments] = useState<Comment[]>([]);
  const [isAiRefining, setIsAiRefining] = useState(false);
  const [activeTab, setActiveTab] = useState<'details' | 'comments' | 'attachments' | 'activity'>('details');
  const [newAttachmentName, setNewAttachmentName] = useState('');
  const [newAttachmentUrl, setNewAttachmentUrl] = useState('');

  // Sync state when task changes
  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description || '');
      setPriority(task.priority);
      setStatus(task.status);
      setAssigneeId(task.assigneeId || '');
      setDueDate(task.dueDate || '');
      setStartDate(task.startDate || '');
      setTags(task.labels || []);
      // Load comments
      fetchTaskComments(task.id).then(setTaskComments);
    }
  }, [task?.id]);

  if (!task) return null;

  const handleTitleBlur = () => {
    if (title.trim() && title !== task.title) {
      updateTask(task.id, { title: title.trim() });
    }
  };

  const handleDescriptionBlur = () => {
    if (description !== task.description) {
      updateTask(task.id, { description });
    }
  };

  const handlePriorityChange = (newPriority: TaskPriority) => {
    setPriority(newPriority);
    updateTask(task.id, { priority: newPriority });
  };

  const handleStatusChange = (newStatus: TaskStatus) => {
    setStatus(newStatus);
    moveTask(task.id, newStatus);
  };

  const handleAssigneeChange = (newAssigneeId: string) => {
    setAssigneeId(newAssigneeId);
    updateTask(task.id, { assigneeId: newAssigneeId || undefined });
  };

  const handleDueDateChange = (newDate: string) => {
    setDueDate(newDate);
    updateTask(task.id, { dueDate: newDate || undefined });
  };

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && newTag.trim()) {
      e.preventDefault();
      const clean = newTag.trim().replace(/^#/, '');
      if (!tags.includes(clean)) {
        const updated = [...tags, clean];
        setTags(updated);
        updateTask(task.id, { labels: updated });
      }
      setNewTag('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    const updated = tags.filter(t => t !== tagToRemove);
    setTags(updated);
    updateTask(task.id, { labels: updated });
  };

  const handleAddSubtask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtaskText.trim()) return;
    await addSubtask(task.id, newSubtaskText.trim());
    setNewSubtaskText('');
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;
    const ok = await addComment(task.id, newCommentText.trim());
    if (ok) {
      setNewCommentText('');
      const updated = await fetchTaskComments(task.id);
      setTaskComments(updated);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    await deleteComment(commentId);
    setTaskComments(prev => prev.filter(c => c.id !== commentId));
  };

  const handleAddAttachment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAttachmentName.trim() || !newAttachmentUrl.trim()) return;
    await addAttachment(task.id, {
      name: newAttachmentName.trim(),
      url: newAttachmentUrl.trim(),
      type: 'link'
    });
    setNewAttachmentName('');
    setNewAttachmentUrl('');
  };

  const handleAiRefine = async () => {
    setIsAiRefining(true);
    const result = await generateAiBreakdown(task.title, task.description);
    if (result) {
      if (result.suggestedDescription) {
        setDescription(result.suggestedDescription);
        updateTask(task.id, { description: result.suggestedDescription });
      }
      if (result.suggestedSubtasks && Array.isArray(result.suggestedSubtasks)) {
        for (const sub of result.suggestedSubtasks) {
          await addSubtask(task.id, sub);
        }
      }
    }
    setIsAiRefining(false);
  };

  const statusButtons: { status: TaskStatus; label: string; icon: React.FC<{ className?: string }> }[] = [
    { status: 'TODO', label: 'To Do', icon: Circle },
    { status: 'IN_PROGRESS', label: 'In Progress', icon: Clock },
    { status: 'REVIEW', label: 'Review', icon: AlertCircle },
    { status: 'DONE', label: 'Done', icon: CheckCircle2 }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center sm:justify-end bg-slate-900/60 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in duration-150">
      {/* Backdrop click */}
      <div className="fixed inset-0" onClick={() => setSelectedTaskId(null)} />

      {/* Drawer Container */}
      <div className="relative w-full max-w-2xl h-full sm:h-[95vh] bg-white dark:bg-slate-900 sm:rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col z-10 overflow-hidden">
        {/* Modal Top Bar */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/80 dark:bg-slate-900/80 backdrop-blur-md">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-mono text-xs font-bold px-2 py-1 rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              {task.projectKey ? `${task.projectKey}-${task.taskNumber}` : `TASK-${task.taskNumber}`}
            </span>
            <div className="flex items-center gap-1">
              {statusButtons.map(s => {
                const Icon = s.icon;
                const isCurrent = status === s.status;
                return (
                  <button
                    key={s.status}
                    onClick={() => handleStatusChange(s.status)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
                      isCurrent
                        ? 'bg-indigo-600 text-white font-semibold shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{s.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                if (window.confirm('Delete this task?')) {
                  deleteTask(task.id);
                  setSelectedTaskId(null);
                }
              }}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
              title="Delete task"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setSelectedTaskId(null)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Editable Title */}
          <div>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              onBlur={handleTitleBlur}
              className="w-full text-xl font-bold bg-transparent border-b border-transparent hover:border-slate-300 dark:hover:border-slate-700 focus:border-indigo-500 focus:outline-none text-slate-900 dark:text-slate-100 py-1 transition-colors"
              placeholder="Task Title..."
            />
          </div>

          {/* Quick Properties Grid (Priority, Assignee, Due Date) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 text-xs">
            {/* Priority */}
            <div>
              <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                Priority
              </label>
              <select
                value={priority}
                onChange={e => handlePriorityChange(e.target.value as TaskPriority)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
              >
                <option value="urgent">🔴 Urgent</option>
                <option value="high">🟠 High</option>
                <option value="medium">🔵 Medium</option>
                <option value="low">⚪ Low</option>
              </select>
            </div>

            {/* Assignee */}
            <div>
              <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                Assignee
              </label>
              <select
                value={assigneeId}
                onChange={e => handleAssigneeChange(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
              >
                <option value="">Unassigned</option>
                {allUsers.map(u => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.role})
                  </option>
                ))}
              </select>
            </div>

            {/* Due Date */}
            <div>
              <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                Due Date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={e => handleDueDateChange(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
              />
            </div>
          </div>

          {/* Description Section with AI Refine Button */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Edit3 className="w-3.5 h-3.5" />
                <span>Description</span>
              </label>

              <button
                onClick={handleAiRefine}
                disabled={isAiRefining}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-200 dark:border-purple-800 hover:bg-purple-100 transition-colors"
              >
                <Sparkles className={`w-3.5 h-3.5 ${isAiRefining ? 'animate-spin' : ''}`} />
                <span>{isAiRefining ? 'AI Refining...' : 'AI Auto-Format'}</span>
              </button>
            </div>

            <textarea
              rows={5}
              value={description}
              onChange={e => setDescription(e.target.value)}
              onBlur={handleDescriptionBlur}
              placeholder="Add detailed task objectives, acceptance criteria, markdown lists..."
              className="w-full p-3 text-sm rounded-xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 leading-relaxed font-sans"
            />
          </div>

          {/* Subtasks / Checklist Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <CheckSquare className="w-3.5 h-3.5" />
                <span>Subtasks / Checklist</span>
              </label>
              {task.checklist && task.checklist.length > 0 && (
                <span className="text-xs text-slate-400 font-semibold">
                  {task.checklist.filter(c => c.completed).length} of {task.checklist.length} completed
                </span>
              )}
            </div>

            {/* Checklist items list */}
            <div className="space-y-1.5">
              {task.checklist?.map(item => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 group"
                >
                  <label className="flex items-center gap-2.5 flex-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={item.completed}
                      onChange={e => toggleSubtask(task.id, item.id, e.target.checked)}
                      className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                    />
                    <span
                      className={`text-xs ${
                        item.completed
                          ? 'line-through text-slate-400 dark:text-slate-400'
                          : 'text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {item.text}
                    </span>
                  </label>

                  <button
                    onClick={() => deleteSubtask(task.id, item.id)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-600 transition-opacity"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add Subtask Form */}
            <form onSubmit={handleAddSubtask} className="flex gap-2">
              <input
                type="text"
                value={newSubtaskText}
                onChange={e => setNewSubtaskText(e.target.value)}
                placeholder="Add actionable subtask item..."
                className="flex-1 px-3 py-1.5 text-xs rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="submit"
                className="px-3 py-1.5 text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 rounded-lg hover:bg-indigo-100 transition-colors"
              >
                Add Item
              </button>
            </form>
          </div>

          {/* Tags & Labels */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5" />
              <span>Labels & Tags</span>
            </label>
            <div className="flex flex-wrap items-center gap-1.5">
              {tags.map(t => (
                <span
                  key={t}
                  className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800/80"
                >
                  #{t}
                  <button
                    onClick={() => handleRemoveTag(t)}
                    className="hover:text-rose-500 font-bold ml-0.5"
                  >
                    ×
                  </button>
                </span>
              ))}
              <input
                type="text"
                value={newTag}
                onChange={e => setNewTag(e.target.value)}
                onKeyDown={handleAddTag}
                placeholder="+ Type tag & press Enter"
                className="px-2.5 py-0.5 text-xs rounded-md bg-transparent border border-dashed border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Attachments Section */}
          <div className="space-y-3">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Paperclip className="w-3.5 h-3.5" />
              <span>Attachments & Resources</span>
            </label>

            <div className="space-y-1.5">
              {task.attachments?.map(att => (
                <div
                  key={att.id}
                  className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800"
                >
                  <a
                    href={att.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline truncate"
                  >
                    <Link className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{att.name}</span>
                  </a>
                  <button
                    onClick={() => deleteAttachment(task.id, att.id)}
                    className="text-slate-400 hover:text-rose-600 p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add Attachment Form */}
            <form onSubmit={handleAddAttachment} className="flex gap-2">
              <input
                type="text"
                value={newAttachmentName}
                onChange={e => setNewAttachmentName(e.target.value)}
                placeholder="Resource Name (e.g. Figma wireframe)"
                className="flex-1 px-3 py-1.5 text-xs rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              <input
                type="text"
                value={newAttachmentUrl}
                onChange={e => setNewAttachmentUrl(e.target.value)}
                placeholder="URL link..."
                className="flex-1 px-3 py-1.5 text-xs rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              <button
                type="submit"
                className="px-3 py-1.5 text-xs font-semibold bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-lg hover:bg-slate-300 transition-colors"
              >
                Attach
              </button>
            </form>
          </div>

          {/* Threaded Comments Section */}
          <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Activity & Comments ({taskComments.length})</span>
            </label>

            {/* Comment Stream */}
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {taskComments.length === 0 ? (
                <p className="text-xs text-slate-400 py-2 text-center italic">
                  No comments yet. Start the conversation with your team!
                </p>
              ) : (
                taskComments.map(c => (
                  <div
                    key={c.id}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <img
                          src={c.user.avatar}
                          alt={c.user.name}
                          className="w-5 h-5 rounded-full object-cover"
                        />
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {c.user.name}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      {currentUser?.id === c.userId && (
                        <button
                          onClick={() => handleDeleteComment(c.id)}
                          className="text-slate-400 hover:text-rose-500 text-[10px]"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-normal">
                      {c.text}
                    </p>
                  </div>
                ))
              )}
            </div>

            {/* Post Comment Input */}
            <form onSubmit={handleAddComment} className="flex gap-2 items-start">
              <textarea
                rows={2}
                value={newCommentText}
                onChange={e => setNewCommentText(e.target.value)}
                placeholder="Write a comment... (use @username to mention team members)"
                className="flex-1 p-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="submit"
                className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition-colors"
                title="Send comment"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
