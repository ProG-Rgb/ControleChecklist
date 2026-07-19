import { describe, expect, it } from 'vitest';
import type { ChecklistRecord, NonConformity, Shift } from '../types';
import { generateWhatsAppReport } from './reportGenerator';

const makeChecklist = (overrides: Partial<ChecklistRecord> = {}): ChecklistRecord => ({
  id: 'checklist-1',
  date: '2024-01-10',
  time: '08:00',
  shift: 'Manhã',
  fleetId: 'fleet-1',
  fleetNumber: '4001',
  fleetType: 'Trator',
  serviceFront: '4001',
  items: [],
  createdAt: '2024-01-10T08:00:00.000Z',
  ...overrides,
});

describe('generateWhatsAppReport', () => {
  it('inclui o resumo por turno no final do relatório', () => {
    const checklist = makeChecklist();
    const allChecklists: ChecklistRecord[] = [
      makeChecklist({ id: '1', shift: 'Manhã' }),
      makeChecklist({ id: '2', shift: 'Manhã' }),
      makeChecklist({ id: '3', shift: 'Tarde' }),
      makeChecklist({ id: '4', shift: 'Noite' }),
    ];

    const report = generateWhatsAppReport(checklist, [], allChecklists);

    expect(report).toContain('📊 RESUMO POR TURNO');
    expect(report).toContain('Turno A: 2 checklists (50%)');
    expect(report).toContain('Turno B: 1 checklists (25%)');
    expect(report).toContain('Turno C: 1 checklists (25%)');
    expect(report).toContain('🏆 Turno com maior produtividade: Turno A');
  });
});
