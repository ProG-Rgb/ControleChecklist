import type { Category, ChecklistItem, Fleet, ServiceFront } from '../types';

export const serviceFronts: ServiceFront[] = ['4001', '4002', '4003'];

export const officialCategoryNames = [
  'Sistema Elétrico',
  'Condições Externas',
  'Condições Internas',
  'Elevador',
  'Mesa de Giro',
  'Motor',
  'Radiadores',
  'Corte de Pontas',
  'Divisor de Linhas',
  'Corte de Base',
  'Trem de Rolo',
  'Picador',
  'Extrator Primário',
  'Extrator Secundário',
  'Compartimento de Bombas',
  'Material Rodante',
  'Cabine',
  'Estrutura Geral',
];

export const getOfficialCategories = (): Category[] =>
  officialCategoryNames.map((name, index) => ({ id: `cat-${index + 1}`, name, active: true }));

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

export const seedCategories: Category[] = getOfficialCategories();

export const seedItems: ChecklistItem[] = getOfficialCategories().map((category, index) => ({
  id: `item-${index + 1}`,
  categoryId: category.id,
  name: `Registro ${category.name}`,
  active: true,
}));
