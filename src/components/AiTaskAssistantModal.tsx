import React, { useState } from 'react';
import {
  X,
  Sparkles,
  CheckCircle2,
  ListTodo,
  Tag,
  Clock,
  ArrowRight,
  Plus,
  Wand2
} from 'lucide-react';
import { useProject } from '../context/ProjectContext';
import { TaskPriority } from '../types';

export const AiTaskAssistantModal: React.FC = () => {
  const {
    isAiCopilotOpen,
    setIsAiCopilotOpen,
    generateAiBreakdown,
    createTask,
    activeProject,
    projects
  } = useProject();

  const [prompt, setPrompt] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState(activeProject?.id || projects[0]?.id || '');
  const [isLoading, setIsLoading] = useState(false);
  const [generatedResult, setGeneratedResult] = useState<any>(null);

  if (!isAiCopilotOpen) return null;

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setIsLoading(true);
    const selectedProj = projects.find(p => p.id === selectedProjectId);
    const data = await generateAiBreakdown(prompt, '', selectedProj?.category);
    if (data) {
      setGeneratedResult(data);
    }
    setIsLoading(false);
  };

  const handleCreateTaskFromAi = async () => {
    if (!generatedResult) return;

    await createTask({
      title: generatedResult.suggestedTitle || prompt,
      description: generatedResult.suggestedDescription || '',
      priority: (generatedResult.suggestedPriority as TaskPriority) || 'medium',
      projectId: selectedProjectId || activeProject?.id,
      labels: generatedResult.suggestedLabels || ['AI-Generated'],
      checklist: (generatedResult.suggestedSubtasks || []).map((text: string) => ({
        text,
        completed: false
      })),
      estimatedHours: generatedResult.estimatedHours || 6,
      status: 'TODO'
    });

    setIsAiCopilotOpen(false);
    setGeneratedResult(null);
    setPrompt('');
  };

  const examplePrompts = [
    'OAuth 2.0 Google Workspace login integration',
    'Real-time WebSocket notifications and live badge updates',
    'Stripe recurring subscription checkout and billing portal',
    'Kanban board drag-and-drop column reordering with optimistic UI'
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="fixed inset-0" onClick={() => setIsAiCopilotOpen(false)} />

      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 z-10 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-purple-500/10 via-indigo-500/10 to-transparent">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/20">
              <Sparkles className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <span>Gemini AI Task Architect</span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                  GenAI 2.5
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Transform natural language goals into complete technical task breakdowns & checklists
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsAiCopilotOpen(false)}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
          {/* Prompt Form */}
          <form onSubmit={handleGenerate} className="space-y-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Target Project Board
              </label>
              <select
                value={selectedProjectId}
                onChange={e => setSelectedProjectId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
              >
                {projects.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.key})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Feature / User Story Prompt
              </label>
              <div className="relative">
                <textarea
                  rows={3}
                  required
                  value={prompt}
                  onChange={e => setPrompt(e.target.value)}
                  placeholder="e.g. Build an automated CSV report export with scheduled cron triggers and email dispatch..."
                  className="w-full p-3 pr-24 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-sans"
                />
                <button
                  type="submit"
                  disabled={isLoading || !prompt.trim()}
                  className="absolute right-2 bottom-3 px-3 py-1.5 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold flex items-center gap-1 shadow-sm disabled:opacity-50 transition-all"
                >
                  <Wand2 className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                  <span>{isLoading ? 'Thinking...' : 'Break Down'}</span>
                </button>
              </div>
            </div>

            {/* Quick Inspiration Chips */}
            <div>
              <p className="text-[11px] text-slate-400 mb-1 font-medium">Try asking:</p>
              <div className="flex flex-wrap gap-1.5">
                {examplePrompts.map(ex => (
                  <button
                    type="button"
                    key={ex}
                    onClick={() => setPrompt(ex)}
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-300 border border-slate-200 dark:border-slate-700 transition-colors text-left"
                  >
                    "{ex}"
                  </button>
                ))}
              </div>
            </div>
          </form>

          {/* AI Result Card */}
          {generatedResult && (
            <div className="p-4 rounded-xl bg-purple-50/40 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900/60 space-y-3 animate-in fade-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-purple-950 dark:text-purple-200">
                  {generatedResult.suggestedTitle}
                </span>
                <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-purple-200 dark:bg-purple-900 text-purple-800 dark:text-purple-200 uppercase">
                  {generatedResult.suggestedPriority} Priority
                </span>
              </div>

              <div className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-white/70 dark:bg-slate-900/60 p-3 rounded-lg border border-purple-100 dark:border-purple-950">
                {generatedResult.suggestedDescription}
              </div>

              {/* Subtasks checklist */}
              {generatedResult.suggestedSubtasks && (
                <div className="space-y-1">
                  <p className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                    <ListTodo className="w-3.5 h-3.5 text-purple-600" />
                    <span>Generated Subtasks Checklist ({generatedResult.suggestedSubtasks.length}):</span>
                  </p>
                  <div className="space-y-1 pl-1">
                    {generatedResult.suggestedSubtasks.map((sub: string, i: number) => (
                      <div key={i} className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        <span>{sub}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tags & Estimated Hours */}
              <div className="flex items-center justify-between pt-2 border-t border-purple-100 dark:border-purple-900/60">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {generatedResult.suggestedLabels?.map((l: string) => (
                    <span
                      key={l}
                      className="text-[10px] px-2 py-0.5 rounded bg-white dark:bg-slate-900 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800"
                    >
                      #{l}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Est: {generatedResult.estimatedHours || 6}h</span>
                </div>
              </div>

              {/* Button to push to board */}
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={handleCreateTaskFromAi}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center gap-1.5 shadow-md shadow-indigo-500/20 transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Task to Kanban Board</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
