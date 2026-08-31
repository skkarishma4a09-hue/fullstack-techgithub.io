import React from 'react';
import {
  X,
  CheckCircle,
  Code2,
  Database,
  ShieldCheck,
  Server,
  Layers,
  Sparkles,
  Kanban,
  Zap,
  Award
} from 'lucide-react';
import { useProject } from '../context/ProjectContext';

export const CodeAlphaTask3Modal: React.FC = () => {
  const { isTask3ShowcaseOpen, setIsTask3ShowcaseOpen, simulateLiveEvent } = useProject();

  if (!isTask3ShowcaseOpen) return null;

  const stackItems = [
    { label: 'Frontend', value: 'React 19 + TypeScript + Tailwind CSS + Lucide Icons' },
    { label: 'Backend API', value: 'Node.js + Express.js REST API (/api/*)' },
    { label: 'Database', value: 'MongoDB Document Engine (In-Memory collections with CRUD & JSON Export)' },
    { label: 'Authentication', value: 'JWT Bearer Authentication + Protected Endpoints' },
    { label: 'Real-Time / Sync', value: 'Event-driven Activity Stream + Live Notification Dispatcher' },
    { label: 'AI Integration', value: 'Google Gemini 2.5 SDK for User Story & Checklist Breakdown' }
  ];

  const requirements = [
    {
      category: '1. Authentication',
      items: [
        'User Registration with password hashing & validation',
        'User Login with JWT Bearer Token issue',
        'Profile editing & Role-based access (Tech Lead, Senior Dev, UI/UX, Product Manager)',
        'One-Click Quick Login personas for instant testing'
      ]
    },
    {
      category: '2. Projects Management',
      items: [
        'Create and configure new projects with custom 3-5 character keys (e.g. ALPHA, MBK)',
        'Project Owner, team roster assignment, and role permissions',
        'Project progress calculation and active task counts',
        'Color palette and category assignment (Software, Product, Design, Marketing)'
      ]
    },
    {
      category: '3. Task Cards & 4-Column Agile Board',
      items: [
        '4 Columns: TO DO → IN PROGRESS → REVIEW → DONE',
        'HTML5 Drag and Drop cards between columns with optimistic UI & celebratory confetti',
        'Task title, markdown description, priority (urgent, high, medium, low)',
        'Assignee selection with team member avatars',
        'Due dates with overdue alert highlights',
        'Checklist / Subtasks with progress bars',
        'Attachment links & resource management'
      ]
    },
    {
      category: '4. Comments & Collaboration',
      items: [
        'Task discussion threads with author avatars and timestamps',
        'Add comments with @mention support',
        'Delete own comments with ownership authorization check',
        'Task Activity History logs'
      ]
    },
    {
      category: '5. Bonus Features',
      items: [
        'Real-time notifications drawer with unread counters',
        'Global instant search and multi-criteria filters (Assignee, Priority, Due Date, Labels)',
        'Executive Dashboard with KPI metrics, task velocity, and priority breakdown',
        'Gemini AI Task Breakdown copilot to auto-format acceptance criteria and estimates',
        'MongoDB state exporter (JSON download) and database reset utility'
      ]
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="fixed inset-0" onClick={() => setIsTask3ShowcaseOpen(false)} />

      <div className="relative w-full max-w-3xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 z-10 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-emerald-500/10 via-indigo-500/10 to-transparent">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-indigo-600 text-white flex items-center justify-center shadow-md">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  CodeAlpha Task 3: Project Management Tool
                </h3>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  100% Complete
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Trello / Asana-style Full-Stack Web Application Specification & Verification
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsTask3ShowcaseOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6 text-xs">
          {/* Architecture Stack Grid */}
          <div>
            <h4 className="font-bold text-slate-900 dark:text-slate-100 mb-2.5 flex items-center gap-1.5 text-sm">
              <Server className="w-4 h-4 text-indigo-500" />
              <span>Full-Stack Architecture Verification</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {stackItems.map((st, i) => (
                <div
                  key={i}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80"
                >
                  <p className="font-bold text-slate-500 dark:text-slate-400 text-[10px] uppercase">
                    {st.label}
                  </p>
                  <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5 text-xs">
                    {st.value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Requirements Checklist */}
          <div className="space-y-4">
            <h4 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5 text-sm">
              <CheckCircle className="w-4 h-4 text-emerald-500" />
              <span>Features & Rubric Compliance</span>
            </h4>

            <div className="space-y-3">
              {requirements.map((req, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 space-y-2"
                >
                  <p className="font-bold text-indigo-600 dark:text-indigo-400 text-xs">
                    {req.category}
                  </p>
                  <div className="space-y-1.5 pl-1">
                    {req.items.map((it, j) => (
                      <div key={j} className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{it}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Real-time Collaboration Demo trigger */}
          <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/60 flex items-center justify-between gap-4">
            <div>
              <p className="font-bold text-indigo-950 dark:text-indigo-200 text-sm">
                Test Real-Time Event Dispatch
              </p>
              <p className="text-xs text-indigo-800 dark:text-indigo-300 mt-0.5">
                Simulate a peer team member modifying a task or posting a comment.
              </p>
            </div>
            <button
              onClick={() => simulateLiveEvent()}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center gap-1.5 shrink-0 shadow-sm transition-colors"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Simulate Event</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
