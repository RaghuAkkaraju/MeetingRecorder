import React, { useState } from 'react';
import { Recording } from '../types';
import {
  Play,
  Download,
  Trash2,
  Clock,
  Tag,
  Edit3,
  X,
  Check,
  FileText,
  Monitor,
} from 'lucide-react';

interface RecordingListProps {
  recordings: Recording[];
  onDelete: (id: string) => void;
  onUpdate: (id: string, updates: Partial<Recording>) => void;
  loading: boolean;
}

function formatDuration(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  if (hrs > 0) {
    return `${hrs}h ${mins}m ${secs}s`;
  }
  if (mins > 0) {
    return `${mins}m ${secs}s`;
  }
  return `${secs}s`;
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });
}

function PlatformBadge({ platform }: { platform: string }) {
  const colors: Record<string, string> = {
    zoom: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    teams: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    other: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
  };

  const labels: Record<string, string> = {
    zoom: 'Zoom',
    teams: 'Teams',
    other: 'Other',
  };

  return (
    <span className={`px-2 py-0.5 text-xs font-medium rounded-full border ${colors[platform] || colors.other}`}>
      {labels[platform] || 'Other'}
    </span>
  );
}

function RecordingCard({
  recording,
  onDelete,
  onUpdate,
}: {
  recording: Recording;
  onDelete: (id: string) => void;
  onUpdate: (id: string, updates: Partial<Recording>) => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(recording.name);
  const [editNotes, setEditNotes] = useState(recording.notes);
  const [isPlaying, setIsPlaying] = useState(false);

  const handleDownload = () => {
    const url = URL.createObjectURL(recording.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${recording.name.replace(/[^a-zA-Z0-9-_ ]/g, '')}.webm`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSaveEdit = () => {
    onUpdate(recording.id, { name: editName, notes: editNotes });
    setIsEditing(false);
  };

  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-4 hover:border-gray-600 transition-all group">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          {isEditing ? (
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-1.5 text-white text-sm focus:outline-none focus:border-blue-500"
              autoFocus
            />
          ) : (
            <h3 className="text-white font-semibold text-sm truncate">{recording.name}</h3>
          )}
          <div className="flex items-center gap-3 mt-1.5">
            <PlatformBadge platform={recording.platform} />
            <span className="text-gray-400 text-xs flex items-center gap-1">
              <Clock size={12} />
              {formatDate(recording.date)}
            </span>
            <span className="text-gray-400 text-xs">
              {formatDuration(recording.duration)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
          {isEditing ? (
            <>
              <button
                onClick={handleSaveEdit}
                className="p-1.5 text-green-400 hover:bg-green-400/10 rounded-lg transition-colors"
                title="Save"
              >
                <Check size={16} />
              </button>
              <button
                onClick={() => setIsEditing(false)}
                className="p-1.5 text-gray-400 hover:bg-gray-400/10 rounded-lg transition-colors"
                title="Cancel"
              >
                <X size={16} />
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="p-1.5 text-blue-400 hover:bg-blue-400/10 rounded-lg transition-colors"
                title="Play"
              >
                <Play size={16} />
              </button>
              <button
                onClick={handleDownload}
                className="p-1.5 text-green-400 hover:bg-green-400/10 rounded-lg transition-colors"
                title="Download"
              >
                <Download size={16} />
              </button>
              <button
                onClick={() => setIsEditing(true)}
                className="p-1.5 text-yellow-400 hover:bg-yellow-400/10 rounded-lg transition-colors"
                title="Edit"
              >
                <Edit3 size={16} />
              </button>
              <button
                onClick={() => {
                  if (confirm('Delete this recording? This cannot be undone.')) {
                    onDelete(recording.id);
                  }
                }}
                className="p-1.5 text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                title="Delete"
              >
                <Trash2 size={16} />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Notes */}
      {isEditing ? (
        <textarea
          value={editNotes}
          onChange={(e) => setEditNotes(e.target.value)}
          placeholder="Add notes about this interview..."
          className="w-full mt-3 bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-gray-300 text-sm resize-none focus:outline-none focus:border-blue-500"
          rows={3}
        />
      ) : recording.notes ? (
        <div className="mt-2 flex items-start gap-2">
          <FileText size={14} className="text-gray-500 mt-0.5 shrink-0" />
          <p className="text-gray-400 text-xs line-clamp-2">{recording.notes}</p>
        </div>
      ) : null}

      {/* Tags */}
      {recording.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-2">
          {recording.tags.map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 bg-gray-700 text-gray-300 text-xs rounded-full flex items-center gap-1"
            >
              <Tag size={10} />
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Video Player */}
      {isPlaying && (
        <div className="mt-3 rounded-lg overflow-hidden border border-gray-600">
          <video
            src={recording.url}
            controls
            autoPlay
            className="w-full max-h-64 object-contain bg-black"
          />
        </div>
      )}
    </div>
  );
}

export function RecordingList({ recordings, onDelete, onUpdate, loading }: RecordingListProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (recordings.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-gray-400">
        <Monitor size={48} className="mb-3 opacity-50" />
        <p className="text-lg font-medium">No recordings yet</p>
        <p className="text-sm mt-1">Start a recording to see it here</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {recordings.map((recording) => (
        <RecordingCard
          key={recording.id}
          recording={recording}
          onDelete={onDelete}
          onUpdate={onUpdate}
        />
      ))}
    </div>
  );
}
