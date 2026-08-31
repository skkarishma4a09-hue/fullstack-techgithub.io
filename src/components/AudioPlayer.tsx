import React, { useState, useEffect } from 'react';
import { AudioNote } from '../types';
import { Play, Pause, Mic, Volume2 } from 'lucide-react';

interface AudioPlayerProps {
  audioNote: AudioNote;
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({ audioNote }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let interval: any;
    if (isPlaying) {
      interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 100 / (audioNote.duration * 10);
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isPlaying, audioNote.duration]);

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsPlaying(!isPlaying);
  };

  const currentSeconds = Math.floor((progress / 100) * audioNote.duration);
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div
      className="my-3.5 p-3.5 rounded-2xl bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-950/40 dark:to-purple-950/30 border border-indigo-100 dark:border-indigo-900/60 flex items-center gap-3.5"
      onClick={e => e.stopPropagation()}
    >
      <button
        onClick={togglePlay}
        className="w-11 h-11 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center shadow-md shadow-indigo-500/20 transition-transform active:scale-95 flex-shrink-0"
      >
        {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
      </button>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <div className="flex items-center gap-1.5 truncate">
            <Mic className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 flex-shrink-0" />
            <span className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 truncate">
              {audioNote.title || 'Voice Note'}
            </span>
          </div>
          <span className="text-xs font-mono text-neutral-500 dark:text-neutral-400 flex-shrink-0">
            {formatTime(currentSeconds)} / {formatTime(audioNote.duration)}
          </span>
        </div>

        {/* Waveform bars */}
        <div className="flex items-center gap-1 h-7">
          {audioNote.waveform.map((height, i) => {
            const barProgress = (i / audioNote.waveform.length) * 100;
            const isFilled = progress >= barProgress;
            return (
              <div
                key={i}
                className="flex-1 rounded-full transition-all duration-150"
                style={{
                  height: `${Math.max(15, height)}%`,
                  backgroundColor: isFilled
                    ? '#6366f1'
                    : 'currentColor',
                  opacity: isFilled ? 1 : 0.25
                }}
              />
            );
          })}
        </div>
      </div>

      <Volume2 className="w-4 h-4 text-neutral-400 flex-shrink-0" />
    </div>
  );
};
