import React, { useState } from 'react';
import {
  Users,
  Mail,
  MapPin,
  CheckCircle2,
  Clock,
  Shield,
  Plus,
  Search,
  ExternalLink,
  Kanban
} from 'lucide-react';
import { useProject } from '../context/ProjectContext';
import { User } from '../types';

export const TeamPage: React.FC = () => {
  const { allUsers, tasks, setFilters, setCurrentPage } = useProject();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredUsers = allUsers.filter(
    u =>
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.department && u.department.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleFilterByMember = (userId: string) => {
    setFilters(prev => ({ ...prev, assigneeId: userId }));
    setCurrentPage('board');
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">
      {/* Header & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
            Team Directory & Roles
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Workspace collaborators, skill competencies, and task workload distribution
          </p>
        </div>

        <div className="relative max-w-xs w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Search by name, role..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Team Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredUsers.map(user => {
          const userTasks = tasks.filter(t => t.assigneeId === user.id);
          const activeTasks = userTasks.filter(t => t.status !== 'DONE').length;
          const completedTasks = userTasks.filter(t => t.status === 'DONE').length;

          return (
            <div
              key={user.id}
              className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4 hover:border-indigo-400 dark:hover:border-indigo-600 transition-all flex flex-col justify-between"
            >
              {/* Profile Top */}
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="relative">
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-14 h-14 rounded-2xl object-cover border border-slate-200 dark:border-slate-700 shadow-xs"
                    />
                    <span
                      className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-slate-900 ${
                        user.isOnline !== false ? 'bg-emerald-500' : 'bg-slate-400'
                      }`}
                    />
                  </div>

                  <span className="text-[10px] font-semibold uppercase px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800/60">
                    {user.department || 'Engineering'}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    {user.name}
                  </h3>
                  <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">
                    {user.role}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">{user.email}</p>
                </div>

                {user.bio && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {user.bio}
                  </p>
                )}

                {/* Skills Chips */}
                {user.skills && user.skills.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {user.skills.map((skill, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Workload Stats & Action */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
                <div className="grid grid-cols-2 gap-2 text-center text-xs">
                  <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800">
                    <p className="text-slate-400 text-[10px] uppercase font-semibold">Active Tasks</p>
                    <p className="text-base font-bold text-slate-900 dark:text-slate-100">
                      {activeTasks}
                    </p>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800">
                    <p className="text-slate-400 text-[10px] uppercase font-semibold">Completed</p>
                    <p className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                      {completedTasks}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => handleFilterByMember(user.id)}
                  className="w-full py-2 rounded-xl bg-slate-100 hover:bg-indigo-50 dark:bg-slate-800 dark:hover:bg-indigo-950/60 text-slate-700 hover:text-indigo-600 dark:text-slate-200 dark:hover:text-indigo-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Kanban className="w-3.5 h-3.5" />
                  <span>View Member Board</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
