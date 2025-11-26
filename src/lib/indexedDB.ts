import type { QuizProgress, QuizResult } from '@shared/types';
const DB_NAME = 'kuis_bisnis_db';
const DB_VERSION = 2; // Incremented version
const PROGRESS_STORE = 'progress';
const RESULTS_STORE = 'results';
let db: IDBDatabase | null = null;
function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (db) {
      return resolve(db);
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => {
      console.error('IndexedDB error:', request.error);
      reject(new Error('Failed to open IndexedDB.'));
    };
    request.onsuccess = (event) => {
      db = (event.target as IDBOpenDBRequest).result;
      resolve(db);
    };
    request.onupgradeneeded = (event) => {
      const database = (event.target as IDBOpenDBRequest).result;
      if (event.oldVersion < 1) {
        if (!database.objectStoreNames.contains(PROGRESS_STORE)) {
          database.createObjectStore(PROGRESS_STORE, { keyPath: 'id' });
        }
        if (!database.objectStoreNames.contains(RESULTS_STORE)) {
          database.createObjectStore(RESULTS_STORE, { keyPath: 'id', autoIncrement: true });
        }
      }
      if (event.oldVersion < 2) {
        // Future upgrade logic can go here. For now, just log it.
        console.log('Upgrading IndexedDB from version 1 to 2.');
      }
    };
  });
}
export async function getProgress(): Promise<QuizProgress | null> {
  try {
    const database = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(PROGRESS_STORE, 'readonly');
      const store = transaction.objectStore(PROGRESS_STORE);
      const request = store.get('current');
      request.onsuccess = async () => {
        const progress = request.result as QuizProgress | null;
        if (progress?.selectedAnswers) {
          const invalidKeys = Object.keys(progress.selectedAnswers).some(key => isNaN(Number(key)));
          if (invalidKeys) {
            console.warn('Corrupted progress data found. Clearing progress.');
            await clearProgress();
            resolve(null);
            return;
          }
        }
        resolve(progress || null);
      };
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.warn('Failed to get progress:', error);
    return null;
  }
}
export async function setProgress(progress: QuizProgress): Promise<void> {
  try {
    const database = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(PROGRESS_STORE, 'readwrite');
      const store = transaction.objectStore(PROGRESS_STORE);
      const request = store.put(progress);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.warn('Failed to set progress:', error);
  }
}
export async function clearProgress(): Promise<void> {
  try {
    const database = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(PROGRESS_STORE, 'readwrite');
      const store = transaction.objectStore(PROGRESS_STORE);
      const request = store.delete('current');
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.warn('Failed to clear progress:', error);
  }
}
export async function saveResult(result: Omit<QuizResult, 'id'>): Promise<void> {
  try {
    const database = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(RESULTS_STORE, 'readwrite');
      const store = transaction.objectStore(RESULTS_STORE);
      const request = store.add(result);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.warn('Failed to save result:', error);
  }
}
export async function listResults(): Promise<QuizResult[]> {
  try {
    const database = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(RESULTS_STORE, 'readonly');
      const store = transaction.objectStore(RESULTS_STORE);
      const request = store.getAll();
      request.onsuccess = () => {
        resolve(request.result.sort((a, b) => b.timestamp - a.timestamp));
      };
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.warn('Failed to list results:', error);
    return [];
  }
}
export async function deleteResult(id: number): Promise<void> {
  try {
    const database = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(RESULTS_STORE, 'readwrite');
      const store = transaction.objectStore(RESULTS_STORE);
      const request = store.delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.warn('Failed to delete result:', error);
  }
}
export async function clearResults(): Promise<void> {
  try {
    const database = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(RESULTS_STORE, 'readwrite');
      const store = transaction.objectStore(RESULTS_STORE);
      const request = store.clear();
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.warn('Failed to clear results:', error);
  }
}
// Debounce utility to prevent excessive writes
export function debounce<T extends (...args: any[]) => void>(func: T, wait: number): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout> | null;
  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null;
      func(...args);
    };
    if (timeout) {
      clearTimeout(timeout);
    }
    timeout = setTimeout(later, wait);
  };
}