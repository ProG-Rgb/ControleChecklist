import type { ChecklistItem, Category, FleetType } from '../types';
import { getOfficialCategories } from './seed';

export interface ChecklistTemplate {
  type: FleetType;
  categories: Category[];
  items: ChecklistItem[];
}

const officialCategories = getOfficialCategories();

export const checklistTemplates: ChecklistTemplate[] = [
  {
    type: 'Trator',
    categories: officialCategories.map((category) => ({ ...category })),
    items: officialCategories.map((category, index) => ({
      id: `tractor-item-${index + 1}`,
      categoryId: category.id,
      name: `Verificar ${category.name}`,
      active: true,
    })),
  },
  {
    type: 'Colhedora',
    categories: officialCategories.map((category) => ({ ...category })),
    items: officialCategories.map((category, index) => ({
      id: `harvester-item-${index + 1}`,
      categoryId: category.id,
      name: `Verificar ${category.name}`,
      active: true,
    })),
  },
];

export const getChecklistTemplate = (type: FleetType) => checklistTemplates.find((template) => template.type === type);
