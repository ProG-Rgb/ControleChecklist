import type { Category, ChecklistItem, ChecklistRecord, Fleet, NonConformity, WhatsAppReport } from '../types';
import { getOfficialCategories, seedFleets, seedItems } from '../data/seed';
import { isSupabaseConfigured, loadRemoteSnapshot, saveRemoteSnapshot, type RemoteSnapshot } from './supabase';

const STORAGE_KEYS = {
  fleets: 'controlechecklist:fleet',
  categories: 'controlechecklist:categories',
  items: 'controlechecklist:items',
  checklists: 'controlechecklist:checklists',
  nonConformities: 'controlechecklist:nonConformities',
  whatsappReports: 'controlechecklist:whatsappReports',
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

export const mergeCollections = <T extends { id: string }>(local: T[], remote: T[]): T[] => {
  const byId = new Map<string, T>();

  remote.forEach((item) => byId.set(item.id, item));
  local.forEach((item) => {
    if (!byId.has(item.id)) {
      byId.set(item.id, item);
    }
  });

  return Array.from(byId.values());
};

const syncWithSupabase = async () => {
  if (!isSupabaseConfigured()) return;

  const remoteSnapshot = await loadRemoteSnapshot();
  if (!remoteSnapshot) return;

  const mergedSnapshot: RemoteSnapshot = {
    fleets: mergeCollections(readStorage<Fleet[]>(STORAGE_KEYS.fleets, []), remoteSnapshot.fleets),
    categories: mergeCollections(readStorage<Category[]>(STORAGE_KEYS.categories, []), remoteSnapshot.categories),
    items: mergeCollections(readStorage<ChecklistItem[]>(STORAGE_KEYS.items, []), remoteSnapshot.items),
    checklists: mergeCollections(readStorage<ChecklistRecord[]>(STORAGE_KEYS.checklists, []), remoteSnapshot.checklists),
    nonConformities: mergeCollections(readStorage<NonConformity[]>(STORAGE_KEYS.nonConformities, []), remoteSnapshot.nonConformities),
    whatsappReports: mergeCollections(readStorage<WhatsAppReport[]>(STORAGE_KEYS.whatsappReports, []), remoteSnapshot.whatsappReports),
  };

  Object.entries(STORAGE_KEYS).forEach(([key, storageKey]) => {
    if (key === 'fleets') writeStorage(storageKey, mergedSnapshot.fleets);
    if (key === 'categories') writeStorage(storageKey, mergedSnapshot.categories);
    if (key === 'items') writeStorage(storageKey, mergedSnapshot.items);
    if (key === 'checklists') writeStorage(storageKey, mergedSnapshot.checklists);
    if (key === 'nonConformities') writeStorage(storageKey, mergedSnapshot.nonConformities);
    if (key === 'whatsappReports') writeStorage(storageKey, mergedSnapshot.whatsappReports);
  });

  await saveRemoteSnapshot(mergedSnapshot);
};

export const storageService = {
  init: async () => {
    const fleets = readStorage<Fleet[]>(STORAGE_KEYS.fleets, []);
    if (fleets.length === 0) writeStorage(STORAGE_KEYS.fleets, seedFleets);

    // Categorias: mesclar com oficiais sem duplicar
    const categories = readStorage<Category[]>(STORAGE_KEYS.categories, []);
    const officialCategories = getOfficialCategories();
    const mergedCategories = [
      ...officialCategories,
      ...categories.filter((cat) => !officialCategories.some((official) => official.name === cat.name)),
    ];
    if (categories.length === 0 || mergedCategories.length !== categories.length) {
      writeStorage(STORAGE_KEYS.categories, mergedCategories);
    }

    // Itens: mesclar com oficiais sem duplicar por categoryId
    const items = readStorage<ChecklistItem[]>(STORAGE_KEYS.items, []);
    if (items.length === 0) writeStorage(STORAGE_KEYS.items, seedItems);

    const checklists = readStorage<ChecklistRecord[]>(STORAGE_KEYS.checklists, []);
    if (checklists.length === 0) writeStorage(STORAGE_KEYS.checklists, []);

    const nonConformities = readStorage<NonConformity[]>(STORAGE_KEYS.nonConformities, []);
    if (nonConformities.length === 0) writeStorage(STORAGE_KEYS.nonConformities, []);

    const whatsappReports = readStorage<WhatsAppReport[]>(STORAGE_KEYS.whatsappReports, []);
    if (whatsappReports.length === 0) writeStorage(STORAGE_KEYS.whatsappReports, []);

    await syncWithSupabase();
  },
  
  // Fleets
  getFleets: () => readStorage<Fleet[]>(STORAGE_KEYS.fleets, []),
  saveFleets: (fleets: Fleet[]) => {
    writeStorage(STORAGE_KEYS.fleets, fleets);
    if (isSupabaseConfigured()) {
      void saveRemoteSnapshot({
        fleets,
        categories: readStorage<Category[]>(STORAGE_KEYS.categories, []),
        items: readStorage<ChecklistItem[]>(STORAGE_KEYS.items, []),
        checklists: readStorage<ChecklistRecord[]>(STORAGE_KEYS.checklists, []),
        nonConformities: readStorage<NonConformity[]>(STORAGE_KEYS.nonConformities, []),
        whatsappReports: readStorage<WhatsAppReport[]>(STORAGE_KEYS.whatsappReports, []),
      });
    }
  },
  
  // Categories
  getCategories: () => readStorage<Category[]>(STORAGE_KEYS.categories, []),
  saveCategories: (categories: Category[]) => {
    writeStorage(STORAGE_KEYS.categories, categories);
    if (isSupabaseConfigured()) {
      void saveRemoteSnapshot({
        fleets: readStorage<Fleet[]>(STORAGE_KEYS.fleets, []),
        categories,
        items: readStorage<ChecklistItem[]>(STORAGE_KEYS.items, []),
        checklists: readStorage<ChecklistRecord[]>(STORAGE_KEYS.checklists, []),
        nonConformities: readStorage<NonConformity[]>(STORAGE_KEYS.nonConformities, []),
        whatsappReports: readStorage<WhatsAppReport[]>(STORAGE_KEYS.whatsappReports, []),
      });
    }
  },
  
  // Items
  getItems: () => readStorage<ChecklistItem[]>(STORAGE_KEYS.items, []),
  saveItems: (items: ChecklistItem[]) => {
    writeStorage(STORAGE_KEYS.items, items);
    if (isSupabaseConfigured()) {
      void saveRemoteSnapshot({
        fleets: readStorage<Fleet[]>(STORAGE_KEYS.fleets, []),
        categories: readStorage<Category[]>(STORAGE_KEYS.categories, []),
        items,
        checklists: readStorage<ChecklistRecord[]>(STORAGE_KEYS.checklists, []),
        nonConformities: readStorage<NonConformity[]>(STORAGE_KEYS.nonConformities, []),
        whatsappReports: readStorage<WhatsAppReport[]>(STORAGE_KEYS.whatsappReports, []),
      });
    }
  },
  
  // Checklists com validação de duplicatas
  getChecklists: () => readStorage<ChecklistRecord[]>(STORAGE_KEYS.checklists, []),
  saveChecklists: (checklists: ChecklistRecord[]) => {
    writeStorage(STORAGE_KEYS.checklists, checklists);
    if (isSupabaseConfigured()) {
      void saveRemoteSnapshot({
        fleets: readStorage<Fleet[]>(STORAGE_KEYS.fleets, []),
        categories: readStorage<Category[]>(STORAGE_KEYS.categories, []),
        items: readStorage<ChecklistItem[]>(STORAGE_KEYS.items, []),
        checklists,
        nonConformities: readStorage<NonConformity[]>(STORAGE_KEYS.nonConformities, []),
        whatsappReports: readStorage<WhatsAppReport[]>(STORAGE_KEYS.whatsappReports, []),
      });
    }
  },
  saveChecklistIfNotDuplicate: (checklist: ChecklistRecord) => {
    const existing = readStorage<ChecklistRecord[]>(STORAGE_KEYS.checklists, []);
    const isDuplicate = existing.some(
      (item) =>
        item.date === checklist.date &&
        item.time === checklist.time &&
        item.fleetId === checklist.fleetId &&
        item.turnos.join(',') === checklist.turnos.join(',')
    );
    if (!isDuplicate) {
      const updated = [...existing, checklist];
      writeStorage(STORAGE_KEYS.checklists, updated);
      if (isSupabaseConfigured()) {
        void saveRemoteSnapshot({
          fleets: readStorage<Fleet[]>(STORAGE_KEYS.fleets, []),
          categories: readStorage<Category[]>(STORAGE_KEYS.categories, []),
          items: readStorage<ChecklistItem[]>(STORAGE_KEYS.items, []),
          checklists: updated,
          nonConformities: readStorage<NonConformity[]>(STORAGE_KEYS.nonConformities, []),
          whatsappReports: readStorage<WhatsAppReport[]>(STORAGE_KEYS.whatsappReports, []),
        });
      }
      return checklist;
    }
    return null;
  },
  deleteChecklist: (checklistId: string) => {
    const checklists = readStorage<ChecklistRecord[]>(STORAGE_KEYS.checklists, []);
    const updated = checklists.filter((checklist) => checklist.id !== checklistId);
    writeStorage(STORAGE_KEYS.checklists, updated);
    if (isSupabaseConfigured()) {
      void saveRemoteSnapshot({
        fleets: readStorage<Fleet[]>(STORAGE_KEYS.fleets, []),
        categories: readStorage<Category[]>(STORAGE_KEYS.categories, []),
        items: readStorage<ChecklistItem[]>(STORAGE_KEYS.items, []),
        checklists: updated,
        nonConformities: readStorage<NonConformity[]>(STORAGE_KEYS.nonConformities, []),
        whatsappReports: readStorage<WhatsAppReport[]>(STORAGE_KEYS.whatsappReports, []),
      });
    }
  },
  
  // Non-conformities com validação de duplicatas
  getNonConformities: () => readStorage<NonConformity[]>(STORAGE_KEYS.nonConformities, []),
  saveNonConformities: (items: NonConformity[]) => {
    writeStorage(STORAGE_KEYS.nonConformities, items);
    if (isSupabaseConfigured()) {
      void saveRemoteSnapshot({
        fleets: readStorage<Fleet[]>(STORAGE_KEYS.fleets, []),
        categories: readStorage<Category[]>(STORAGE_KEYS.categories, []),
        items: readStorage<ChecklistItem[]>(STORAGE_KEYS.items, []),
        checklists: readStorage<ChecklistRecord[]>(STORAGE_KEYS.checklists, []),
        nonConformities: items,
        whatsappReports: readStorage<WhatsAppReport[]>(STORAGE_KEYS.whatsappReports, []),
      });
    }
  },
  saveNonConformityIfNotDuplicate: (nonConformity: NonConformity) => {
    const existing = readStorage<NonConformity[]>(STORAGE_KEYS.nonConformities, []);
    const isDuplicate = existing.some(
      (item) => item.checklistId === nonConformity.checklistId && item.category === nonConformity.category && item.defect === nonConformity.defect
    );
    if (!isDuplicate) {
      const updated = [...existing, nonConformity];
      writeStorage(STORAGE_KEYS.nonConformities, updated);
      if (isSupabaseConfigured()) {
        void saveRemoteSnapshot({
          fleets: readStorage<Fleet[]>(STORAGE_KEYS.fleets, []),
          categories: readStorage<Category[]>(STORAGE_KEYS.categories, []),
          items: readStorage<ChecklistItem[]>(STORAGE_KEYS.items, []),
          checklists: readStorage<ChecklistRecord[]>(STORAGE_KEYS.checklists, []),
          nonConformities: updated,
          whatsappReports: readStorage<WhatsAppReport[]>(STORAGE_KEYS.whatsappReports, []),
        });
      }
      return nonConformity;
    }
    return null;
  },
  
  // WhatsApp Reports
  getWhatsAppReports: () => readStorage<WhatsAppReport[]>(STORAGE_KEYS.whatsappReports, []),
  saveWhatsAppReport: (report: WhatsAppReport) => {
    const existing = readStorage<WhatsAppReport[]>(STORAGE_KEYS.whatsappReports, []);
    const isDuplicate = existing.some((item) => item.checklistId === report.checklistId);
    if (isDuplicate) {
      const updated = existing.map((item) => (item.checklistId === report.checklistId ? report : item));
      writeStorage(STORAGE_KEYS.whatsappReports, updated);
      return report;
    }
    const updated = [...existing, report];
    writeStorage(STORAGE_KEYS.whatsappReports, updated);
    if (isSupabaseConfigured()) {
      void saveRemoteSnapshot({
        fleets: readStorage<Fleet[]>(STORAGE_KEYS.fleets, []),
        categories: readStorage<Category[]>(STORAGE_KEYS.categories, []),
        items: readStorage<ChecklistItem[]>(STORAGE_KEYS.items, []),
        checklists: readStorage<ChecklistRecord[]>(STORAGE_KEYS.checklists, []),
        nonConformities: readStorage<NonConformity[]>(STORAGE_KEYS.nonConformities, []),
        whatsappReports: updated,
      });
    }
    return report;
  },
  deleteWhatsAppReport: (reportId: string) => {
    const reports = readStorage<WhatsAppReport[]>(STORAGE_KEYS.whatsappReports, []);
    const updated = reports.filter((report) => report.id !== reportId);
    writeStorage(STORAGE_KEYS.whatsappReports, updated);
    if (isSupabaseConfigured()) {
      void saveRemoteSnapshot({
        fleets: readStorage<Fleet[]>(STORAGE_KEYS.fleets, []),
        categories: readStorage<Category[]>(STORAGE_KEYS.categories, []),
        items: readStorage<ChecklistItem[]>(STORAGE_KEYS.items, []),
        checklists: readStorage<ChecklistRecord[]>(STORAGE_KEYS.checklists, []),
        nonConformities: readStorage<NonConformity[]>(STORAGE_KEYS.nonConformities, []),
        whatsappReports: updated,
      });
    }
  },
};

