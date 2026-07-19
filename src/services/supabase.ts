import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Category, ChecklistItem, ChecklistRecord, Fleet, NonConformity, WhatsAppReport } from '../types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export interface RemoteSnapshot {
  fleets: Fleet[];
  categories: Category[];
  items: ChecklistItem[];
  checklists: ChecklistRecord[];
  nonConformities: NonConformity[];
  whatsappReports: WhatsAppReport[];
}

export const supabaseClient: SupabaseClient | null = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export const isSupabaseConfigured = () => Boolean(supabaseClient);

const TABLES = {
  fleets: 'fleets',
  categories: 'categories',
  items: 'checklist_items',
  checklists: 'checklists',
  nonConformities: 'non_conformities',
  whatsappReports: 'whatsapp_reports',
} as const;

const readCollection = async <T>(table: string): Promise<T[]> => {
  if (!supabaseClient) return [];

  const { data, error } = await supabaseClient.from(table).select('*');
  if (error) {
    console.warn(`Supabase read failed for ${table}:`, error.message);
    return [];
  }

  return (data as T[]) ?? [];
};

const upsertCollection = async <T extends { id: string }>(table: string, rows: T[]): Promise<void> => {
  if (!supabaseClient || rows.length === 0) return;

  const { error } = await supabaseClient.from(table).upsert(rows, { onConflict: 'id' });
  if (error) {
    console.warn(`Supabase write failed for ${table}:`, error.message);
  }
};

export const loadRemoteSnapshot = async (): Promise<RemoteSnapshot | null> => {
  if (!supabaseClient) return null;

  try {
    const [fleets, categories, items, checklists, nonConformities, whatsappReports] = await Promise.all([
      readCollection<Fleet>(TABLES.fleets),
      readCollection<Category>(TABLES.categories),
      readCollection<ChecklistItem>(TABLES.items),
      readCollection<ChecklistRecord>(TABLES.checklists),
      readCollection<NonConformity>(TABLES.nonConformities),
      readCollection<WhatsAppReport>(TABLES.whatsappReports),
    ]);

    return {
      fleets,
      categories,
      items,
      checklists,
      nonConformities,
      whatsappReports,
    };
  } catch (error) {
    console.warn('Supabase sync failed during load:', error);
    return null;
  }
};

export const saveRemoteSnapshot = async (snapshot: RemoteSnapshot): Promise<void> => {
  if (!supabaseClient) return;

  try {
    await Promise.all([
      upsertCollection(TABLES.fleets, snapshot.fleets),
      upsertCollection(TABLES.categories, snapshot.categories),
      upsertCollection(TABLES.items, snapshot.items),
      upsertCollection(TABLES.checklists, snapshot.checklists),
      upsertCollection(TABLES.nonConformities, snapshot.nonConformities),
      upsertCollection(TABLES.whatsappReports, snapshot.whatsappReports),
    ]);
  } catch (error) {
    console.warn('Supabase sync failed during save:', error);
  }
};
