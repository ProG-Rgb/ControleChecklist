import type { ChecklistItem, Category, FleetType } from '../types';

export interface ChecklistTemplate {
  type: FleetType;
  categories: Category[];
  items: ChecklistItem[];
}

export const checklistTemplates: ChecklistTemplate[] = [
  {
    type: 'Trator',
    categories: [
      { id: 'tractor-cat-1', name: 'Segurança', active: true },
      { id: 'tractor-cat-2', name: 'Operação', active: true },
      { id: 'tractor-cat-3', name: 'Manutenção', active: true },
    ],
    items: [
      { id: 'tractor-item-1', categoryId: 'tractor-cat-1', name: 'Cinto de segurança', active: true },
      { id: 'tractor-item-2', categoryId: 'tractor-cat-1', name: 'Extintor', active: true },
      { id: 'tractor-item-3', categoryId: 'tractor-cat-2', name: 'Nível de combustível', active: true },
      { id: 'tractor-item-4', categoryId: 'tractor-cat-2', name: 'Funcionamento da transmissão', active: true },
      { id: 'tractor-item-5', categoryId: 'tractor-cat-3', name: 'Pressão dos pneus', active: true },
    ],
  },
  {
    type: 'Colhedora',
    categories: [
      { id: 'harvester-cat-1', name: 'Segurança', active: true },
      { id: 'harvester-cat-2', name: 'Operação', active: true },
      { id: 'harvester-cat-3', name: 'Manutenção', active: true },
    ],
    items: [
      { id: 'harvester-item-1', categoryId: 'harvester-cat-1', name: 'Cinto de segurança', active: true },
      { id: 'harvester-item-2', categoryId: 'harvester-cat-1', name: 'Extintor', active: true },
      { id: 'harvester-item-3', categoryId: 'harvester-cat-2', name: 'Nível de óleo', active: true },
      { id: 'harvester-item-4', categoryId: 'harvester-cat-2', name: 'Funcionamento da plataforma', active: true },
      { id: 'harvester-item-5', categoryId: 'harvester-cat-3', name: 'Estado das lâminas', active: true },
    ],
  },
];

export const getChecklistTemplate = (type: FleetType) => checklistTemplates.find((template) => template.type === type);
