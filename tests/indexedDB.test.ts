import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
// This is a simplified mock. For a real project, a more robust mock like 'fake-indexeddb' would be better.
const mockIDB = () => {
  let databases = {};
  return {
    open: vi.fn((name, version) => {
      const request = {
        onerror: null,
        onsuccess: null,
        onupgradeneeded: null,
        result: {
          name,
          version,
          objectStoreNames: databases[name] ? Object.keys(databases[name].stores) : [],
          createObjectStore: (storeName, options) => {
            if (!databases[name]) databases[name] = { stores: {} };
            databases[name].stores[storeName] = { data: new Map(), options };
            request.result.objectStoreNames.push(storeName);
            return { createIndex: vi.fn() };
          },
          transaction: (storeNames, mode) => ({
            objectStore: (storeName) => ({
              get: (key) => {
                const store = databases[name]?.stores[storeName];
                const result = store ? { result: store.data.get(key) } : { result: undefined };
                setTimeout(() => result.onsuccess?.(), 0);
                return result;
              },
              put: (value) => {
                const store = databases[name]?.stores[storeName];
                if (store) store.data.set(value[store.options.keyPath], value);
                const result = {};
                setTimeout(() => result.onsuccess?.(), 0);
                return result;
              },
              delete: (key) => {
                const store = databases[name]?.stores[storeName];
                if (store) store.data.delete(key);
                const result = {};
                setTimeout(() => result.onsuccess?.(), 0);
                return result;
              },
              getAll: () => {
                const store = databases[name]?.stores[storeName];
                const result = store ? { result: Array.from(store.data.values()) } : { result: [] };
                setTimeout(() => result.onsuccess?.(), 0);
                return result;
              },
              clear: () => {
                const store = databases[name]?.stores[storeName];
                if (store) store.data.clear();
                const result = {};
                setTimeout(() => result.onsuccess?.(), 0);
                return result;
              },
            }),
          }),
        },
      };
      setTimeout(() => {
        if (!databases[name]) {
          request.onupgradeneeded?.({ oldVersion: 0, newVersion: version, target: request });
        }
        request.onsuccess?.({ target: request });
      }, 0);
      return request;
    }),
    deleteDatabase: vi.fn(),
  };
};
vi.stubGlobal('indexedDB', mockIDB());
import * as db from '../src/lib/indexedDB';
import type { QuizProgress, QuizResult } from '@shared/types';
describe('IndexedDB Helper', () => {
  beforeEach(() => {
    // Reset mock before each test
    vi.stubGlobal('indexedDB', mockIDB());
  });
  it('should save and retrieve progress', async () => {
    const progress: QuizProgress = { id: 'current', currentIndex: 5, selectedAnswers: { 1: 'A' }, startTime: Date.now() };
    await db.setProgress(progress);
    const retrieved = await db.getProgress();
    expect(retrieved).toEqual(progress);
  });
  it('should clear progress', async () => {
    const progress: QuizProgress = { id: 'current', currentIndex: 5, selectedAnswers: { 1: 'A' }, startTime: Date.now() };
    await db.setProgress(progress);
    await db.clearProgress();
    const retrieved = await db.getProgress();
    expect(retrieved).toBeNull();
  });
  it('should save a result', async () => {
    const result: Omit<QuizResult, 'id'> = { timestamp: Date.now(), score: 8, correctCount: 8, wrongCount: 2, totalQuestions: 10, duration: 120, answers: {} };
    await db.saveResult(result);
    const results = await db.listResults();
    expect(results.length).toBe(1);
    expect(results[0]).toMatchObject(result);
  });
  it('should list results sorted by timestamp descending', async () => {
    const result1 = { timestamp: Date.now() - 1000, score: 5, correctCount: 5, wrongCount: 5, totalQuestions: 10, duration: 100, answers: {} };
    const result2 = { timestamp: Date.now(), score: 8, correctCount: 8, wrongCount: 2, totalQuestions: 10, duration: 120, answers: {} };
    await db.saveResult(result1);
    await db.saveResult(result2);
    const results = await db.listResults();
    expect(results.length).toBe(2);
    expect(results[0].timestamp).toBe(result2.timestamp);
    expect(results[1].timestamp).toBe(result1.timestamp);
  });
  it('should delete a specific result', async () => {
    const result1 = { timestamp: Date.now() - 1000, score: 5, correctCount: 5, wrongCount: 5, totalQuestions: 10, duration: 100, answers: {} };
    await db.saveResult(result1);
    const resultsBefore = await db.listResults();
    const resultId = resultsBefore[0].id;
    expect(resultsBefore.length).toBe(1);
    await db.deleteResult(resultId!);
    const resultsAfter = await db.listResults();
    expect(resultsAfter.length).toBe(0);
  });
  it('should clear all results', async () => {
    await db.saveResult({ timestamp: Date.now(), score: 8, correctCount: 8, wrongCount: 2, totalQuestions: 10, duration: 120, answers: {} });
    await db.saveResult({ timestamp: Date.now(), score: 5, correctCount: 5, wrongCount: 5, totalQuestions: 10, duration: 100, answers: {} });
    await db.clearResults();
    const results = await db.listResults();
    expect(results.length).toBe(0);
  });
  it('should return null for corrupted progress', async () => {
    const corruptedProgress = { id: 'current', currentIndex: 1, selectedAnswers: { 'invalid-key': 'A' }, startTime: Date.now() };
    // Manually put corrupted data
    await db.setProgress(corruptedProgress as any);
    const retrieved = await db.getProgress();
    expect(retrieved).toBeNull();
  });
});