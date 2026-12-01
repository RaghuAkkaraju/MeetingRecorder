import React, { useRef, useEffect } from 'react';
import { RecordingStatus } from '../types';
import {
  Circle,
  Square,
  Pause,
  Play,
  Monitor,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
} from 'lucide-react';

interface RecorderControlsProps {
  status: RecordingStatus;
  elapsedTime: number;
  includeSystemAudio: boolean;
  includeMicrophone: boolean;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onToggleSystemAudio: () => void;
  onToggleMicrophone: () => void;
  previewStream: MediaStream | null;
}

function formatTime(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  if (hrs > 0) {
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function RecorderControls({
  status,
  elapsedTime,
  includeSystemAudio,
  includeMicrophone,
  onStart,
  onPause,
  onResume,
  onStop,
  onToggleSystemAudio,
  onToggleMicrophone,
  previewStream,
}: RecorderControlsProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && previewStream) {
      videoRef.current.srcObject = previewStream;
    }
  }, [previewStream]);

  const isRecording = status === 'recording';
  const isPaused = status === 'paused';
  const isIdle = status === 'idle';
  const isActive = isRecording || isPaused;

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Preview */}
      <div className="relative w-full max-w-2xl aspect-video bg-gray-900 rounded-2xl overflow-hidden border border-gray-700 shadow-2xl">
        {previewStream ? (
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            className="w-full h-full object-contain"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
            <Monitor size={64} className="mb-4 opacity-50" />
            <p className="text-lg font-medium">Screen Preview</p>
            <p className="text-sm opacity-70 mt-1">
              {isActive ? 'Recording in progress...' : 'Start recording to see preview'}
            </p>
          </div>
        )}

        {/* Recording indicator */}
        {isRecording && (
          <div className="absolute top-4 left-4 flex items-center gap-2 bg-red-600/90 backdrop-blur-sm px-3 py-1.5 rounded-full">
            <div className="w-2.5 h-2.5 bg-white rounded-full animate-pulse" />
            <span className="text-white text-sm font-semibold">REC</span>
          </div>
        )}

        {isPaused && (
          <div className="absolute top-4 left-4 flex items-center gap-2 bg-yellow-600/90 backdrop-blur-sm px-3 py-1.5 rounded-full">
            <Pause size={14} className="text-white" />
            <span className="text-white text-sm font-semibold">PAUSED</span>
          </div>
        )}

        {/* Timer overlay */}
        {isActive && (
          <div className="absolute top-4 right-4 bg-black/70 backdrop-blur-sm px-3 py-1.5 rounded-full">
            <span className="text-white text-sm font-mono font-semibold">
              {formatTime(elapsedTime)}
            </span>
          </div>
        )}
      </div>

      {/* Timer display below video */}
      {isActive && (
        <div className="text-3xl font-mono font-bold text-white tracking-wider">
          {formatTime(elapsedTime)}
        </div>
      )}

      {/* Audio toggles */}
      {isIdle && (
        <div className="flex gap-3">
          <button
            onClick={onToggleSystemAudio}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition-all ${
              includeSystemAudio
                ? 'bg-blue-600/20 border-blue-500 text-blue-400'
                : 'bg-gray-800 border-gray-600 text-gray-400 hover:border-gray-500'
            }`}
          >
            {includeSystemAudio ? <Volume2 size={18} /> : <VolumeX size={18} />}
            <span className="text-sm font-medium">System Audio</span>
          </button>
          <button
            onClick={onToggleMicrophone}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition-all ${
              includeMicrophone
                ? 'bg-green-600/20 border-green-500 text-green-400'
                : 'bg-gray-800 border-gray-600 text-gray-400 hover:border-gray-500'
            }`}
          >
            {includeMicrophone ? <Mic size={18} /> : <MicOff size={18} />}
            <span className="text-sm font-medium">Microphone</span>
          </button>
        </div>
      )}

      {/* Control buttons */}
      <div className="flex items-center gap-4">
        {isIdle && (
          <button
            onClick={onStart}
            className="flex items-center gap-3 px-8 py-4 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-semibold text-lg transition-all shadow-lg shadow-red-600/30 hover:shadow-red-600/50 hover:scale-105 active:scale-95"
          >
            <Circle size={24} fill="white" />
            Start Recording
          </button>
        )}

        {isRecording && (
          <>
            <button
              onClick={onPause}
              className="flex items-center gap-2 px-6 py-3 bg-yellow-600 hover:bg-yellow-700 text-white rounded-xl font-semibold transition-all hover:scale-105 active:scale-95"
            >
              <Pause size={20} />
              Pause
            </button>
            <button
              onClick={onStop}
              className="flex items-center gap-2 px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-xl font-semibold transition-all hover:scale-105 active:scale-95"
            >
              <Square size={20} />
              Stop
            </button>
          </>
        )}

        {isPaused && (
          <>
            <button
              onClick={onResume}
              className="flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-semibold transition-all hover:scale-105 active:scale-95"
            >
              <Play size={20} />
              Resume
            </button>
            <button
              onClick={onStop}
              className="flex items-center gap-2 px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-xl font-semibold transition-all hover:scale-105 active:scale-95"
            >
              <Square size={20} />
              Stop
            </button>
          </>
        )}
      </div>
    </div>
  );
}
