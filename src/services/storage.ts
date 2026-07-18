import type { Category, ChecklistItem, ChecklistRecord, Fleet, NonConformity, WhatsAppReport } from '../types';
import { getOfficialCategories, seedFleets, seedItems } from '../data/seed';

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

export const storageService = {
  init: () => {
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
  },
  
  // Fleets
  getFleets: () => readStorage<Fleet[]>(STORAGE_KEYS.fleets, []),
  saveFleets: (fleets: Fleet[]) => writeStorage(STORAGE_KEYS.fleets, fleets),
  
  // Categories
  getCategories: () => readStorage<Category[]>(STORAGE_KEYS.categories, []),
  saveCategories: (categories: Category[]) => writeStorage(STORAGE_KEYS.categories, categories),
  
  // Items
  getItems: () => readStorage<ChecklistItem[]>(STORAGE_KEYS.items, []),
  saveItems: (items: ChecklistItem[]) => writeStorage(STORAGE_KEYS.items, items),
  
  // Checklists com validação de duplicatas
  getChecklists: () => readStorage<ChecklistRecord[]>(STORAGE_KEYS.checklists, []),
  saveChecklists: (checklists: ChecklistRecord[]) => writeStorage(STORAGE_KEYS.checklists, checklists),
  saveChecklistIfNotDuplicate: (checklist: ChecklistRecord) => {
    const existing = readStorage<ChecklistRecord[]>(STORAGE_KEYS.checklists, []);
    const isDuplicate = existing.some(
      (item) =>
        item.date === checklist.date &&
        item.time === checklist.time &&
        item.fleetId === checklist.fleetId &&
        item.shift === checklist.shift
    );
    if (!isDuplicate) {
      const updated = [...existing, checklist];
      writeStorage(STORAGE_KEYS.checklists, updated);
      return checklist;
    }
    return null;
  },
  deleteChecklist: (checklistId: string) => {
    const checklists = readStorage<ChecklistRecord[]>(STORAGE_KEYS.checklists, []);
    const updated = checklists.filter((checklist) => checklist.id !== checklistId);
    writeStorage(STORAGE_KEYS.checklists, updated);
  },
  
  // Non-conformities com validação de duplicatas
  getNonConformities: () => readStorage<NonConformity[]>(STORAGE_KEYS.nonConformities, []),
  saveNonConformities: (items: NonConformity[]) => writeStorage(STORAGE_KEYS.nonConformities, items),
  saveNonConformityIfNotDuplicate: (nonConformity: NonConformity) => {
    const existing = readStorage<NonConformity[]>(STORAGE_KEYS.nonConformities, []);
    const isDuplicate = existing.some(
      (item) => item.checklistId === nonConformity.checklistId && item.category === nonConformity.category && item.defect === nonConformity.defect
    );
    if (!isDuplicate) {
      const updated = [...existing, nonConformity];
      writeStorage(STORAGE_KEYS.nonConformities, updated);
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
    return report;
  },
  deleteWhatsAppReport: (reportId: string) => {
    const reports = readStorage<WhatsAppReport[]>(STORAGE_KEYS.whatsappReports, []);
    const updated = reports.filter((report) => report.id !== reportId);
    writeStorage(STORAGE_KEYS.whatsappReports, updated);
  },
};

