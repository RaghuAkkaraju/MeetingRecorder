import React, { useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { RecorderControls } from './components/RecorderControls';
import { RecordingList } from './components/RecordingList';
import { SaveDialog } from './components/SaveDialog';
import { SettingsPanel } from './components/SettingsPanel';
import { useRecorder } from './hooks/useRecorder';
import { useStorage } from './hooks/useStorage';
import { RecorderSettings } from './types';
import {
  Video,
  Settings,
  FolderOpen,
  AlertCircle,
  X,
  Shield,
  Info,
} from 'lucide-react';

function App() {
  const [settings, setSettings] = useState<RecorderSettings>({
    videoQuality: 'medium',
    includeSystemAudio: true,
    includeMicrophone: true,
    autoSave: false,
  });

  const [showSettings, setShowSettings] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [pendingBlob, setPendingBlob] = useState<Blob | null>(null);
  const [activeTab, setActiveTab] = useState<'record' | 'library'>('record');

  const {
    status,
    elapsedTime,
    error,
    previewStream,
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
    resetRecorder,
    setError,
  } = useRecorder(settings);

  const { recordings, loading, saveRecording, deleteRecording, updateRecording } = useStorage();

  const handleStop = useCallback(async () => {
    try {
      const blob = await stopRecording();
      setPendingBlob(blob);
      setShowSaveDialog(true);
    } catch (err) {
      console.error('Error stopping recording:', err);
      setError('Failed to stop recording');
    }
  }, [stopRecording, setError]);

  const handleSave = useCallback(
    async (data: { name: string; platform: 'zoom' | 'teams' | 'other'; notes: string; tags: string[] }) => {
      if (!pendingBlob) return;

      const recording = {
        id: uuidv4(),
        name: data.name,
        date: new Date().toISOString(),
        duration: elapsedTime,
        blob: pendingBlob,
        url: '', // Will be created by storage
        notes: data.notes,
        tags: data.tags,
        platform: data.platform,
      };

      try {
        await saveRecording(recording);
        setShowSaveDialog(false);
        setPendingBlob(null);
        resetRecorder();
        setActiveTab('library');
      } catch (err) {
        console.error('Failed to save:', err);
        setError('Failed to save recording');
      }
    },
    [pendingBlob, elapsedTime, saveRecording, resetRecorder, setError]
  );

  const handleToggleSystemAudio = () => {
    setSettings((s) => ({ ...s, includeSystemAudio: !s.includeSystemAudio }));
  };

  const handleToggleMicrophone = () => {
    setSettings((s) => ({ ...s, includeMicrophone: !s.includeMicrophone }));
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/80 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Video size={20} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">Interview Recorder</h1>
              <p className="text-xs text-gray-400">Record & review your calls locally</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowSettings(true)}
              className="p-2.5 text-gray-400 hover:text-white hover:bg-gray-800 rounded-xl transition-colors"
              title="Settings"
            >
              <Settings size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
        {/* Error banner */}
        {error && (
          <div className="mb-4 flex items-center gap-3 bg-red-900/30 border border-red-800/50 rounded-xl px-4 py-3">
            <AlertCircle size={18} className="text-red-400 shrink-0" />
            <p className="text-sm text-red-300 flex-1">{error}</p>
            <button
              onClick={() => setError(null)}
              className="p-1 text-red-400 hover:text-red-300 transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Info banner */}
        {status === 'idle' && (
          <div className="mb-6 flex items-start gap-3 bg-blue-900/20 border border-blue-800/30 rounded-xl px-4 py-3">
            <Info size={18} className="text-blue-400 shrink-0 mt-0.5" />
            <div className="text-sm text-blue-300">
              <p className="font-medium mb-1">How to use:</p>
              <ol className="list-decimal list-inside space-y-0.5 text-blue-300/80">
                <li>Click "Start Recording" and select the Zoom/Teams window to share</li>
                <li>Enable "Share audio" in the browser dialog for call audio</li>
                <li>Allow microphone access when prompted (or disable in Settings if not needed)</li>
                <li>When done, click "Stop" and save your recording with notes</li>
                <li>Review recordings in the Library tab to practice and improve</li>
              </ol>
              <p className="mt-2 text-xs text-blue-400/70">
                💡 If microphone access is denied, click the 🔒 icon in your browser's address bar to allow it.
              </p>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-1 mb-6 bg-gray-800/50 p-1 rounded-xl w-fit">
          <button
            onClick={() => setActiveTab('record')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'record'
                ? 'bg-gray-700 text-white shadow-sm'
                : 'text-gray-400 hover:text-gray-300'
            }`}
          >
            <Video size={16} />
            Record
          </button>
          <button
            onClick={() => setActiveTab('library')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'library'
                ? 'bg-gray-700 text-white shadow-sm'
                : 'text-gray-400 hover:text-gray-300'
            }`}
          >
            <FolderOpen size={16} />
            Library
            {recordings.length > 0 && (
              <span className="ml-1 px-1.5 py-0.5 bg-blue-600 text-white text-xs rounded-full">
                {recordings.length}
              </span>
            )}
          </button>
        </div>

        {/* Tab content */}
        {activeTab === 'record' && (
          <RecorderControls
            status={status}
            elapsedTime={elapsedTime}
            includeSystemAudio={settings.includeSystemAudio}
            includeMicrophone={settings.includeMicrophone}
            onStart={startRecording}
            onPause={pauseRecording}
            onResume={resumeRecording}
            onStop={handleStop}
            onToggleSystemAudio={handleToggleSystemAudio}
            onToggleMicrophone={handleToggleMicrophone}
            previewStream={previewStream}
          />
        )}

        {activeTab === 'library' && (
          <RecordingList
            recordings={recordings}
            onDelete={deleteRecording}
            onUpdate={updateRecording}
            loading={loading}
          />
        )}

        {/* Privacy notice */}
        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-gray-500">
          <Shield size={14} />
          <span>All recordings are stored locally in your browser. Nothing is uploaded to any server.</span>
        </div>
      </main>

      {/* Modals */}
      <SaveDialog
        isOpen={showSaveDialog}
        onClose={() => {
          setShowSaveDialog(false);
          setPendingBlob(null);
          resetRecorder();
        }}
        onSave={handleSave}
      />

      <SettingsPanel
        settings={settings}
        onUpdate={setSettings}
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
      />
    </div>
  );
}

export default App;
