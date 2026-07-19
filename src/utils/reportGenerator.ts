import type { ChecklistRecord, NonConformity, Shift } from '../types';

const shiftLabels: Record<Shift, string> = {
  A: 'Turno A',
  B: 'Turno B',
  C: 'Turno C',
};

export interface ShiftMetric {
  name: string;
  shift: Shift;
  checklistCount: number;
  equipmentCount: number;
  itemCount: number;
  nonConformItemCount: number;
  participationPercent: number;
}

export const getShiftSummary = (checklists: ChecklistRecord[]): ShiftMetric[] => {
  const totalChecklists = checklists.length;

  return (['A', 'B', 'C'] as Shift[]).map((shift) => {
    const shiftChecklists = checklists.filter((record) => record.turnos.includes(shift));
    const totalItems = shiftChecklists.reduce((sum, record) => sum + record.items.length, 0);
    const nonConformItems = shiftChecklists.reduce(
      (sum, record) => sum + record.items.filter((item) => item.status === 'NÃO CONFORME').length,
      0,
    );
    const equipmentCount = new Set(shiftChecklists.map((record) => record.fleetNumber)).size;
    const participationPercent = totalChecklists > 0 ? Math.round((shiftChecklists.length / totalChecklists) * 100) : 0;

    return {
      name: shiftLabels[shift],
      shift,
      checklistCount: shiftChecklists.length,
      equipmentCount,
      itemCount: totalItems,
      nonConformItemCount: nonConformItems,
      participationPercent,
    };
  });
};

const buildShiftSummaryText = (checklists: ChecklistRecord[]): string => {
  const shiftSummary = getShiftSummary(checklists);
  const winner = shiftSummary.reduce((best, current) => current.checklistCount > best.checklistCount ? current : best, shiftSummary[0]);

  const lines = shiftSummary.map((metric) => `${metric.name}: ${metric.checklistCount} checklists (${metric.participationPercent}%)`);

  return `📊 RESUMO POR TURNO\n\n${lines.join('\n')}\n\n🏆 Turno com maior produtividade: ${winner.name}`;
};

export const generateWhatsAppReport = (
  checklist: ChecklistRecord,
  nonConformities: NonConformity[],
  allChecklists: ChecklistRecord[] = [checklist],
): string => {
  const checklistNonConformities = nonConformities.filter((nc) => nc.checklistId === checklist.id);
  const summaryBlock = buildShiftSummaryText(allChecklists);

  const date = new Date(checklist.date).toLocaleDateString('pt-BR');
  const time = checklist.time;
  const header = `📋 RELATÓRIO DE CHECKLIST\n\n🏭 Equipamento: ${checklist.fleetNumber}\n⏰ Data: ${date} | Horário: ${time}\n📍 Frente: ${checklist.serviceFront}\n🔄 Turnos realizados: ${checklist.turnos.join(', ')}\n`;

  if (checklistNonConformities.length === 0) {
    return `${header}✅ Equipamento inspecionado sem não conformidades. Demais itens conforme.\n\n${summaryBlock}`;
  }

  const defects = checklistNonConformities
    .map((nc, index) => {
      const osInfo = nc.gatecOs ? `\n🔗 O.S. GATEC: ${nc.gatecOs}` : '';
      const priorityEmoji = nc.priority === 'Alta' ? '🔴' : nc.priority === 'Média' ? '🟡' : '🟢';
      return `${index + 1}. ${priorityEmoji} ${nc.category}\n💬 ${nc.defect}${nc.observation ? `\n📝 Observação: ${nc.observation}` : ''}${osInfo}`;
    })
    .join('\n\n');

  return `${header}❌ NÃO CONFORMIDADES REGISTRADAS:\n\n${defects}\n\n✅ Demais itens conforme.\n\n${summaryBlock}`;
};

export const formatReportForEditing = (text: string): string => {
  return text;
};

export const formatReportForCopy = (text: string): string => {
  return text;
};
