import type { StoredData } from '../types';

const STORAGE_KEY = 'rita-expense-tracker-v1';

export function loadStoredData(): StoredData | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    return JSON.parse(raw) as StoredData;
  } catch (error) {
    console.warn('Unable to parse stored data', error);
    return null;
  }
}

export function saveStoredData(data: StoredData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.warn('Unable to save data', error);
  }
}

export function clearStoredData() {
  localStorage.removeItem(STORAGE_KEY);
}
