import type { Category, ChecklistItem, ChecklistRecord, Fleet, NonConformity } from '../types';
import { seedCategories, seedFleets, seedItems } from '../data/seed';

const STORAGE_KEYS = {
  fleets: 'controlechecklist:fleet',
  categories: 'controlechecklist:categories',
  items: 'controlechecklist:items',
  checklists: 'controlechecklist:checklists',
  nonConformities: 'controlechecklist:nonConformities',
};

const readStorage = <T>(key: string, fallback: T): T => {
  if (typeof window === 'undefined') return fallback;
  const stored = window.localStorage.getItem(key);
  if (!stored) return fallback;
  try {
    return JSON.parse(stored) as T;
  } catch {
    return fallback;
  }
};

const writeStorage = <T>(key: string, value: T) => {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(key, JSON.stringify(value));
};

export const storageService = {
  init: () => {
    const fleets = readStorage<Fleet[]>(STORAGE_KEYS.fleets, []);
    if (fleets.length === 0) writeStorage(STORAGE_KEYS.fleets, seedFleets);

    const categories = readStorage<Category[]>(STORAGE_KEYS.categories, []);
    if (categories.length === 0) writeStorage(STORAGE_KEYS.categories, seedCategories);

    const items = readStorage<ChecklistItem[]>(STORAGE_KEYS.items, []);
    if (items.length === 0) writeStorage(STORAGE_KEYS.items, seedItems);

    const checklists = readStorage<ChecklistRecord[]>(STORAGE_KEYS.checklists, []);
    if (checklists.length === 0) writeStorage(STORAGE_KEYS.checklists, []);

    const nonConformities = readStorage<NonConformity[]>(STORAGE_KEYS.nonConformities, []);
    if (nonConformities.length === 0) writeStorage(STORAGE_KEYS.nonConformities, []);
  },
  getFleets: () => readStorage<Fleet[]>(STORAGE_KEYS.fleets, []),
  saveFleets: (fleets: Fleet[]) => writeStorage(STORAGE_KEYS.fleets, fleets),
  getCategories: () => readStorage<Category[]>(STORAGE_KEYS.categories, []),
  saveCategories: (categories: Category[]) => writeStorage(STORAGE_KEYS.categories, categories),
  getItems: () => readStorage<ChecklistItem[]>(STORAGE_KEYS.items, []),
  saveItems: (items: ChecklistItem[]) => writeStorage(STORAGE_KEYS.items, items),
  getChecklists: () => readStorage<ChecklistRecord[]>(STORAGE_KEYS.checklists, []),
  saveChecklists: (checklists: ChecklistRecord[]) => writeStorage(STORAGE_KEYS.checklists, checklists),
  getNonConformities: () => readStorage<NonConformity[]>(STORAGE_KEYS.nonConformities, []),
  saveNonConformities: (items: NonConformity[]) => writeStorage(STORAGE_KEYS.nonConformities, items),
};
