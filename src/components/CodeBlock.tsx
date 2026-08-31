import React, { useState } from 'react';
import { CodeSnippet } from '../types';
import { Check, Copy, Terminal } from 'lucide-react';
import { useSocial } from '../context/SocialContext';

interface CodeBlockProps {
  snippet: CodeSnippet;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({ snippet }) => {
  const [copied, setCopied] = useState(false);
  const { addFlash } = useSocial();

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(snippet.code);
    setCopied(true);
    addFlash('Code copied to clipboard! 📋', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  const lines = snippet.code.split('\n');

  return (
    <div
      className="my-3.5 rounded-2xl overflow-hidden border border-neutral-800 bg-[#0f141c] text-neutral-200 font-mono text-xs shadow-lg"
      onClick={e => e.stopPropagation()}
    >
      {/* Header bar */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-[#171e2b] border-b border-neutral-800">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
          </div>
          <div className="flex items-center gap-1.5 text-neutral-400">
            <Terminal className="w-3.5 h-3.5 text-indigo-400" />
            <span className="text-xs font-semibold text-neutral-300">
              {snippet.title || `snippet.${snippet.language || 'ts'}`}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
            {snippet.language || 'typescript'}
          </span>
          <button
            onClick={handleCopy}
            title="Copy code"
            className="flex items-center gap-1 px-2 py-1 rounded-md text-neutral-300 hover:text-white bg-neutral-800 hover:bg-neutral-700 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="text-[11px]">{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>

      {/* Code body with line numbers */}
      <div className="p-4 overflow-x-auto max-h-80 select-text leading-relaxed">
        <table className="w-full text-left border-collapse">
          <tbody>
            {lines.map((line, index) => (
              <tr key={index} className="hover:bg-neutral-800/40">
                <td className="pr-4 py-0.5 text-right select-none text-neutral-600 w-8 text-[11px]">
                  {index + 1}
                </td>
                <td className="py-0.5 text-neutral-200 whitespace-pre">
                  {line}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
