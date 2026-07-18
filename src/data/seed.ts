import type { Category, ChecklistItem, Fleet, ServiceFront } from '../types';

export const serviceFronts: ServiceFront[] = ['4001', '4002', '4003'];

export const seedFleets: Fleet[] = [
  {
    id: 'fleet-1',
    fleetNumber: '001',
    type: 'Colhedora',
    serviceFront: '4001',
    status: 'Ativo',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'fleet-2',
    fleetNumber: '002',
    type: 'Trator',
    serviceFront: '4002',
    status: 'Ativo',
    createdAt: new Date().toISOString(),
  },
];

export const seedCategories: Category[] = [
  { id: 'cat-1', name: 'Segurança', active: true },
  { id: 'cat-2', name: 'Operação', active: true },
  { id: 'cat-3', name: 'Manutenção', active: true },
];

export const seedItems: ChecklistItem[] = [
  { id: 'item-1', categoryId: 'cat-1', name: 'Cinto de segurança', active: true },
  { id: 'item-2', categoryId: 'cat-1', name: 'Extintor', active: true },
  { id: 'item-3', categoryId: 'cat-2', name: 'Nível de combustível', active: true },
  { id: 'item-4', categoryId: 'cat-2', name: 'Funcionamento da bomba', active: true },
  { id: 'item-5', categoryId: 'cat-3', name: 'Estado dos pneus', active: true },
];
