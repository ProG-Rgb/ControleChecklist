import type { ChecklistRecord, NonConformity } from '../types';

export const generateWhatsAppReport = (checklist: ChecklistRecord, nonConformities: NonConformity[]): string => {
  const checklistNonConformities = nonConformities.filter((nc) => nc.checklistId === checklist.id);

  const date = new Date(checklist.date).toLocaleDateString('pt-BR');
  const time = checklist.time;
  const header = `📋 RELATÓRIO DE CHECKLIST\n\n🏭 Equipamento: ${checklist.fleetNumber}\n⏰ Data: ${date} | Horário: ${time}\n📍 Frente: ${checklist.serviceFront}\n🔄 Turno: ${checklist.shift}\n`;

  if (checklistNonConformities.length === 0) {
    return `${header}✅ Equipamento inspecionado sem não conformidades. Demais itens conforme.`;
  }

  const defects = checklistNonConformities
    .map((nc, index) => {
      const osInfo = nc.gatecOs ? `\n🔗 O.S. GATEC: ${nc.gatecOs}` : '';
      const priorityEmoji = nc.priority === 'Alta' ? '🔴' : nc.priority === 'Média' ? '🟡' : '🟢';
      return `${index + 1}. ${priorityEmoji} ${nc.category}\n💬 ${nc.defect}${nc.observation ? `\n📝 Observação: ${nc.observation}` : ''}${osInfo}`;
    })
    .join('\n\n');

  return `${header}❌ NÃO CONFORMIDADES REGISTRADAS:\n\n${defects}\n\n✅ Demais itens conforme.`;
};

export const formatReportForEditing = (text: string): string => {
  return text;
};

export const formatReportForCopy = (text: string): string => {
  return text;
};
