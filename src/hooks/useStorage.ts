import { useState, useEffect, useCallback } from 'react';
import { Recording } from '../types';

const DB_NAME = 'CallRecorderDB';
const STORE_NAME = 'recordings';
const DB_VERSION = 1;

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('date', 'date', { unique: false });
        store.createIndex('platform', 'platform', { unique: false });
      }
    };
  });
}

export function useStorage() {
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [loading, setLoading] = useState(true);

  const loadRecordings = useCallback(async () => {
    try {
      const db = await openDB();
      const transaction = db.transaction(STORE_NAME, 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => {
        const results = request.result as Recording[];
        // Create URLs for playback
        const withUrls = results.map(r => ({
          ...r,
          url: URL.createObjectURL(r.blob),
        }));
        // Sort by date descending
        withUrls.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        setRecordings(withUrls);
        setLoading(false);
      };

      request.onerror = () => {
        console.error('Failed to load recordings:', request.error);
        setLoading(false);
      };
    } catch (err) {
      console.error('Database error:', err);
      setLoading(false);
    }
  }, []);

  const saveRecording = useCallback(async (recording: Recording) => {
    try {
      const db = await openDB();
      const transaction = db.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);

      // Store without URL (will be recreated on load)
      const { url, ...toStore } = recording;
      store.put(toStore);

      await new Promise<void>((resolve, reject) => {
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
      });

      await loadRecordings();
    } catch (err) {
      console.error('Failed to save recording:', err);
      throw err;
    }
  }, [loadRecordings]);

  const deleteRecording = useCallback(async (id: string) => {
    try {
      const db = await openDB();
      const transaction = db.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      store.delete(id);

      await new Promise<void>((resolve, reject) => {
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
      });

      // Revoke URL
      const recording = recordings.find(r => r.id === id);
      if (recording?.url) {
        URL.revokeObjectURL(recording.url);
      }

      await loadRecordings();
    } catch (err) {
      console.error('Failed to delete recording:', err);
      throw err;
    }
  }, [recordings, loadRecordings]);

  const updateRecording = useCallback(async (id: string, updates: Partial<Recording>) => {
    try {
      const db = await openDB();
      const transaction = db.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);

      const getReq = store.get(id);
      getReq.onsuccess = () => {
        const existing = getReq.result;
        if (existing) {
          const updated = { ...existing, ...updates };
          store.put(updated);
        }
      };

      await new Promise<void>((resolve, reject) => {
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
      });

      await loadRecordings();
    } catch (err) {
      console.error('Failed to update recording:', err);
      throw err;
    }
  }, [loadRecordings]);

  useEffect(() => {
    loadRecordings();
  }, [loadRecordings]);

  return {
    recordings,
    loading,
    saveRecording,
    deleteRecording,
    updateRecording,
    loadRecordings,
  };
}
