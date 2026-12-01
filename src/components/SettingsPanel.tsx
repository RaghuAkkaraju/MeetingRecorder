import React from 'react';
import { RecorderSettings } from '../types';
import { Settings as SettingsIcon, Monitor, Volume2, Mic, X } from 'lucide-react';

interface SettingsPanelProps {
  settings: RecorderSettings;
  onUpdate: (settings: RecorderSettings) => void;
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsPanel({ settings, onUpdate, isOpen, onClose }: SettingsPanelProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <SettingsIcon size={20} className="text-gray-400" />
            <h2 className="text-xl font-bold text-white">Settings</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-5">
          {/* Video Quality */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-2">
              <Monitor size={16} />
              Video Quality
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['low', 'medium', 'high'] as const).map((quality) => (
                <button
                  key={quality}
                  onClick={() => onUpdate({ ...settings, videoQuality: quality })}
                  className={`px-3 py-2 rounded-xl text-sm font-medium border transition-all ${
                    settings.videoQuality === quality
                      ? 'bg-blue-600/20 border-blue-500 text-blue-400'
                      : 'bg-gray-700 border-gray-600 text-gray-400 hover:border-gray-500'
                  }`}
                >
                  {quality === 'low' ? '720p' : quality === 'medium' ? '1080p' : '4K'}
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-1.5">
              Higher quality = larger file size. 1080p recommended for most use cases.
            </p>
          </div>

          {/* System Audio */}
          <div className="flex items-center justify-between p-3 bg-gray-700/50 rounded-xl border border-gray-600">
            <div className="flex items-center gap-2">
              <Volume2 size={16} className="text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-200">System Audio</p>
                <p className="text-xs text-gray-500">Record audio from the call</p>
              </div>
            </div>
            <button
              onClick={() => onUpdate({ ...settings, includeSystemAudio: !settings.includeSystemAudio })}
              className={`relative w-11 h-6 rounded-full transition-colors ${
                settings.includeSystemAudio ? 'bg-blue-600' : 'bg-gray-600'
              }`}
            >
              <div
                className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform shadow-sm ${
                  settings.includeSystemAudio ? 'translate-x-5.5 left-0.5' : 'left-0.5'
                }`}
                style={{ transform: settings.includeSystemAudio ? 'translateX(20px)' : 'translateX(0)' }}
              />
            </button>
          </div>

          {/* Microphone */}
          <div className="flex items-center justify-between p-3 bg-gray-700/50 rounded-xl border border-gray-600">
            <div className="flex items-center gap-2">
              <Mic size={16} className="text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-200">Microphone</p>
                <p className="text-xs text-gray-500">Record your voice</p>
              </div>
            </div>
            <button
              onClick={() => onUpdate({ ...settings, includeMicrophone: !settings.includeMicrophone })}
              className={`relative w-11 h-6 rounded-full transition-colors ${
                settings.includeMicrophone ? 'bg-green-600' : 'bg-gray-600'
              }`}
            >
              <div
                className="absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform shadow-sm"
                style={{ transform: settings.includeMicrophone ? 'translateX(20px)' : 'translateX(0)', left: '2px' }}
              />
            </button>
          </div>

          {/* Info */}
          <div className="bg-blue-900/20 border border-blue-800/50 rounded-xl p-3">
            <p className="text-xs text-blue-300 mb-2">
              💡 <strong>Tip:</strong> When starting a recording, your browser will ask you to select a screen/window to share. 
              Select the Zoom/Teams window and make sure to check "Share audio" in the browser dialog for best results.
            </p>
            <p className="text-xs text-blue-300">
              🎤 <strong>Microphone:</strong> If you get a microphone permission error, click the lock icon in your browser's address bar and allow microphone access for this site.
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full mt-5 px-4 py-2.5 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-xl font-medium transition-colors"
        >
          Done
        </button>
      </div>
    </div>
  );
}
