import React from 'react';
import {
  FolderKanban,
  Plus,
  Calendar,
  Users,
  CheckCircle2,
  Clock,
  ArrowRight,
  Sparkles,
  Layers,
  Trash2,
  Edit2
} from 'lucide-react';
import { useProject } from '../context/ProjectContext';
import { Project } from '../types';

export const ProjectsPage: React.FC = () => {
  const {
    projects,
    tasks,
    setActiveProject,
    setCurrentPage,
    setIsCreateProjectOpen,
    deleteProject
  } = useProject();

  const handleOpenBoard = (p: Project) => {
    setActiveProject(p);
    setCurrentPage('board');
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
            Projects Portfolio
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Manage agile projects, team assignments, deliverables, and progress
          </p>
        </div>

        <button
          onClick={() => setIsCreateProjectOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Project</span>
        </button>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {projects.map(p => {
          const projectTasks = tasks.filter(t => t.projectId === p.id);
          const doneTasks = projectTasks.filter(t => t.status === 'DONE').length;
          const progressPercent =
            projectTasks.length > 0 ? Math.round((doneTasks / projectTasks.length) * 100) : 0;

          return (
            <div
              key={p.id}
              onClick={() => handleOpenBoard(p)}
              className="group relative bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/90 dark:border-slate-800 shadow-xs hover:shadow-xl hover:border-indigo-400/80 dark:hover:border-indigo-500/60 transition-all duration-200 cursor-pointer flex flex-col justify-between"
            >
              {/* Top Row: Category tag, Project Key, Color icon */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-8 h-8 rounded-xl flex items-center justify-center text-white font-bold shadow-xs"
                      style={{ backgroundColor: p.color }}
                    >
                      <FolderKanban className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="font-mono text-xs font-bold text-slate-500 dark:text-slate-400">
                        [{p.key}]
                      </span>
                      <span className="ml-1.5 text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                        {p.category}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                      p.status === 'active'
                        ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                    }`}
                  >
                    {p.status}
                  </span>
                </div>

                {/* Project Title */}
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors mb-1.5 line-clamp-1">
                  {p.name}
                </h3>

                {/* Description */}
                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed mb-4">
                  {p.description || 'No description provided.'}
                </p>
              </div>

              {/* Progress Bar & Stats */}
              <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <span>Progress</span>
                    <span>{progressPercent}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${progressPercent}%`, backgroundColor: p.color }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-0.5">
                    <span>{doneTasks} done</span>
                    <span>{projectTasks.length} tasks</span>
                  </div>
                </div>

                {/* Members Avatars & Due Date */}
                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center -space-x-1.5 overflow-hidden">
                    {p.members && p.members.length > 0 ? (
                      p.members.slice(0, 4).map((m, idx) => (
                        <img
                          key={idx}
                          src={m.user.avatar}
                          alt={m.user.name}
                          title={`${m.user.name} (${m.role})`}
                          className="inline-block h-6 w-6 rounded-full ring-2 ring-white dark:ring-slate-900 object-cover"
                        />
                      ))
                    ) : (
                      <span className="text-[11px] text-slate-400">1 member</span>
                    )}
                    {p.members && p.members.length > 4 && (
                      <span className="inline-flex items-center justify-center h-6 w-6 rounded-full ring-2 ring-white dark:ring-slate-900 bg-slate-200 dark:bg-slate-800 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                        +{p.members.length - 4}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{p.dueDate}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
