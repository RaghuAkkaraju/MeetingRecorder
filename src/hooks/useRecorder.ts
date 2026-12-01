import { useState, useRef, useCallback, useEffect } from 'react';
import { RecordingStatus, RecorderSettings } from '../types';

export function useRecorder(settings: RecorderSettings) {
  const [status, setStatus] = useState<RecordingStatus>('idle');
  const [elapsedTime, setElapsedTime] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [previewStream, setPreviewStream] = useState<MediaStream | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const pausedTimeRef = useRef<number>(0);
  const streamRef = useRef<MediaStream | null>(null);

  const getVideoConstraints = useCallback(() => {
    switch (settings.videoQuality) {
      case 'low':
        return { width: 1280, height: 720, frameRate: 15 };
      case 'medium':
        return { width: 1920, height: 1080, frameRate: 30 };
      case 'high':
        return { width: 3840, height: 2160, frameRate: 30 };
      default:
        return { width: 1920, height: 1080, frameRate: 30 };
    }
  }, [settings.videoQuality]);

  const startTimer = useCallback(() => {
    startTimeRef.current = Date.now() - pausedTimeRef.current * 1000;
    timerRef.current = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
      setElapsedTime(elapsed);
    }, 100);
  }, []);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startRecording = useCallback(async () => {
    try {
      setError(null);
      chunksRef.current = [];

      // Request microphone permission FIRST if enabled (before screen share)
      let micStream: MediaStream | null = null;
      if (settings.includeMicrophone) {
        try {
          micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        } catch (micErr: any) {
          console.warn('Microphone access denied:', micErr);
          // Continue without microphone - will show warning to user
          micStream = null;
        }
      }

      // Request screen capture
      const displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: getVideoConstraints(),
        audio: settings.includeSystemAudio,
      });

      const tracks: MediaStreamTrack[] = [...displayStream.getTracks()];

      // Add microphone tracks if we got them
      if (micStream) {
        tracks.push(...micStream.getAudioTracks());
      } else if (settings.includeMicrophone) {
        // Mic was requested but failed - show warning
        setError('⚠️ Microphone access denied. Recording screen + system audio only. To fix: click the 🔒 icon in the address bar → Allow microphone, then try again.');
      }

      const combinedStream = new MediaStream(tracks);
      streamRef.current = combinedStream;
      setPreviewStream(combinedStream);

      // Determine supported MIME type
      const mimeTypes = [
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm;codecs=h264,opus',
        'video/webm',
        'video/mp4',
      ];

      let selectedMime = '';
      for (const mime of mimeTypes) {
        if (MediaRecorder.isTypeSupported(mime)) {
          selectedMime = mime;
          break;
        }
      }

      const mediaRecorder = new MediaRecorder(combinedStream, {
        mimeType: selectedMime || undefined,
        videoBitsPerSecond: settings.videoQuality === 'high' ? 8000000 : settings.videoQuality === 'medium' ? 4000000 : 2000000,
      });

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        // Clean up stream tracks
        combinedStream.getTracks().forEach(track => track.stop());
      };

      // Handle when user stops sharing via browser UI
      displayStream.getVideoTracks()[0].onended = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
          mediaRecorderRef.current.stop();
          setStatus('stopped');
          stopTimer();
        }
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start(1000); // Collect data every second
      setStatus('recording');
      pausedTimeRef.current = 0;
      startTimer();

      // Auto-clear microphone warning after 10 seconds
      if (!micStream && settings.includeMicrophone) {
        setTimeout(() => {
          setError(null);
        }, 10000);
      }
    } catch (err: any) {
      if (err.name === 'NotAllowedError') {
        setError('Screen sharing permission was denied. Please allow screen sharing to record.');
      } else {
        setError(`Failed to start recording: ${err.message}`);
      }
      setStatus('idle');
    }
  }, [settings, getVideoConstraints, startTimer, stopTimer]);

  const pauseRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.pause();
      setStatus('paused');
      stopTimer();
      pausedTimeRef.current = elapsedTime;
    }
  }, [elapsedTime, stopTimer]);

  const resumeRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'paused') {
      mediaRecorderRef.current.resume();
      setStatus('recording');
      startTimer();
    }
  }, [startTimer]);

  const stopRecording = useCallback((): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      if (!mediaRecorderRef.current || mediaRecorderRef.current.state === 'inactive') {
        reject(new Error('No active recording'));
        return;
      }

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        chunksRef.current = [];
        setStatus('stopped');
        stopTimer();
        setPreviewStream(null);

        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
          streamRef.current = null;
        }

        resolve(blob);
      };

      mediaRecorderRef.current.stop();
    });
  }, [stopTimer]);

  const resetRecorder = useCallback(() => {
    setStatus('idle');
    setElapsedTime(0);
    setError(null);
    setPreviewStream(null);
    pausedTimeRef.current = 0;
    stopTimer();
  }, [stopTimer]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopTimer();
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [stopTimer]);

  return {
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
  };
}
