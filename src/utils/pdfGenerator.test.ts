import { describe, expect, it } from 'vitest';
import type { ChecklistRecord, NonConformity } from '../types';
import { buildChecklistWhatsAppReportText } from './pdfGenerator';

const makeChecklist = (overrides: Partial<ChecklistRecord> = {}): ChecklistRecord => ({
  id: 'checklist-1',
  date: '2024-01-10',
  time: '08:00',
  shift: 'Manhã',
  fleetId: 'fleet-1',
  fleetNumber: '4001',
  fleetType: 'Trator',
  serviceFront: '4001',
  items: [
    {
      itemId: 'item-1',
      itemName: 'Motor',
      categoryId: 'cat-1',
      categoryName: 'Motor',
      status: 'CONFORME',
    },
    {
      itemId: 'item-2',
      itemName: 'Pneu',
      categoryId: 'cat-2',
      categoryName: 'Pneu',
      status: 'NÃO CONFORME',
      defectDescription: 'Pneu com desgaste',
      observation: 'Trocar até 24h',
      priority: 'Alta',
      nonConformityId: 'nc-1',
    },
  ],
  createdAt: '2024-01-10T08:00:00.000Z',
  ...overrides,
});

describe('buildChecklistWhatsAppReportText', () => {
  it('inclui apenas itens não conforme e a frase final', () => {
    const checklist = makeChecklist();
    const nonConformities: NonConformity[] = [
      {
        id: 'nc-1',
        checklistId: checklist.id,
        date: checklist.date,
        time: checklist.time,
        shift: checklist.shift,
        serviceFront: checklist.serviceFront,
        fleetId: checklist.fleetId,
        fleetNumber: checklist.fleetNumber,
        fleetType: checklist.fleetType,
        category: 'Pneu',
        item: 'Pneu',
        defect: 'Pneu com desgaste',
        observation: 'Trocar até 24h',
        priority: 'Alta',
        gatecOs: 'OS-100',
        status: 'Pendente',
        createdAt: checklist.createdAt,
      },
    ];

    const report = buildChecklistWhatsAppReportText([checklist], nonConformities);

    expect(report).toContain('NÃO CONFORMIDADES');
    expect(report).toContain('Categoria: Pneu');
    expect(report).toContain('Defeito: Pneu com desgaste');
    expect(report).toContain('Demais itens conforme.');
    expect(report).not.toContain('Motor');
  });
});
