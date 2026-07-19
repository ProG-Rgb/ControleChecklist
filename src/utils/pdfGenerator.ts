import type { ChecklistRecord, NonConformity } from '../types';
import { formatDate } from './formatters';

const escapeHtml = (value: string | undefined | null) => {
  if (!value) return '-';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

const sortChronologically = <T extends { date: string; time: string; createdAt?: string }>(items: T[]) => {
  return [...items].sort((a, b) => {
    const aDate = a.createdAt ? new Date(a.createdAt).getTime() : new Date(`${a.date}T${a.time}`).getTime();
    const bDate = b.createdAt ? new Date(b.createdAt).getTime() : new Date(`${b.date}T${b.time}`).getTime();
    return bDate - aDate;
  });
};

const buildChecklistDetails = (checklists: ChecklistRecord[], nonConformities: NonConformity[]) => {
  const nonConformityByChecklist = new Map<string, NonConformity[]>();
  nonConformities.forEach((entry) => {
    const existing = nonConformityByChecklist.get(entry.checklistId) ?? [];
    existing.push(entry);
    nonConformityByChecklist.set(entry.checklistId, existing);
  });

  return sortChronologically(checklists).map((checklist) => {
    const checklistNonConformities = sortChronologically(nonConformityByChecklist.get(checklist.id) ?? []);
    const totalItems = checklist.items.length;
    const conformeItems = checklist.items.filter((item) => item.status === 'CONFORME').length;
    const naoConformeItems = checklist.items.filter((item) => item.status === 'NÃO CONFORME').length;
    const compliancePercent = totalItems > 0 ? Math.round((conformeItems / totalItems) * 100) : 0;

    return {
      checklist,
      checklistNonConformities,
      totalItems,
      conformeItems,
      naoConformeItems,
      compliancePercent,
    };
  });
};

export const buildChecklistWhatsAppReportText = (checklists: ChecklistRecord[], nonConformities: NonConformity[]) => {
  const details = buildChecklistDetails(checklists, nonConformities);

  return details
    .map(({ checklist, checklistNonConformities, totalItems, conformeItems, naoConformeItems, compliancePercent }) => {
      const lines: string[] = [];
      lines.push('RELATÓRIO DE CHECKLIST');
      lines.push('');
      lines.push(`Data: ${formatDate(checklist.date)}`);
      lines.push(`Hora: ${checklist.time}`);
      lines.push(`Turnos realizados: ${checklist.turnos.join(', ')}`);
      lines.push(`Frente: ${checklist.serviceFront}`);
      lines.push(`Frota: ${checklist.fleetNumber}`);
      lines.push(`Tipo: ${checklist.fleetType}`);
      lines.push('');
      lines.push('NÃO CONFORMIDADES');
      lines.push('');

      if (checklistNonConformities.length === 0) {
        lines.push('Nenhuma não conformidade registrada.');
      } else {
        checklistNonConformities.forEach((entry) => {
          lines.push(`Categoria: ${entry.category}`);
          lines.push(`Item: ${entry.item || '-'}`);
          lines.push(`Defeito: ${entry.defect}`);
          if (entry.observation) lines.push(`Observação: ${entry.observation}`);
          lines.push(`Prioridade: ${entry.priority}`);
          if (entry.gatecOs) lines.push(`O.S. GATEC: ${entry.gatecOs}`);
          lines.push(`Status: ${entry.status}`);
          lines.push('');
        });
      }

      lines.push('Demais itens conforme.');
      lines.push('');
      lines.push('Resumo:');
      lines.push(`• Total de itens verificados: ${totalItems}`);
      lines.push(`• Itens conformes: ${conformeItems}`);
      lines.push(`• Itens não conformes: ${naoConformeItems}`);
      lines.push(`• Percentual de conformidade: ${compliancePercent}%`);

      return lines.join('\n');
    })
    .join('\n\n');
};

export const generateChecklistPDF = (checklists: ChecklistRecord[], nonConformities: NonConformity[]) => {
  const details = buildChecklistDetails(checklists, nonConformities);

  if (details.length === 0) {
    window.alert('Não existem dados para exportação.');
    return;
  }

  const content = `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Relatório de Checklists</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: Arial, sans-serif; color: #333; background: white; padding: 32px; line-height: 1.4; }
        h1 { text-align: center; color: #1976d2; margin-bottom: 8px; font-size: 24px; }
        .header { text-align: center; margin-bottom: 24px; border-bottom: 2px solid #1976d2; padding-bottom: 12px; }
        .date { color: #666; font-size: 12px; }
        .card { border: 1px solid #d8dce6; border-radius: 8px; padding: 14px; margin-bottom: 18px; background: #fafafa; }
        .label { font-size: 12px; color: #666; text-transform: uppercase; }
        .value { font-size: 15px; font-weight: bold; color: #1976d2; }
        .section-title { color: #1976d2; margin: 18px 0 10px; font-size: 18px; }
        .item { margin-bottom: 12px; padding: 10px 12px; border-left: 3px solid #1976d2; background: white; }
        .muted { color: #666; font-size: 12px; }
        .page-break { page-break-after: always; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>📋 RELATÓRIO DE CHECKLISTS</h1>
        <p class="date">Gerado em ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}</p>
      </div>
      ${details
        .map(({ checklist, checklistNonConformities, totalItems, conformeItems, naoConformeItems, compliancePercent }) => `
          <div class="card">
            <div class="section-title">Checklist ${escapeHtml(checklist.fleetNumber)}</div>
            <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 10px; margin-bottom: 10px;">
              <div><div class="label">Data</div><div class="value">${escapeHtml(formatDate(checklist.date))}</div></div>
              <div><div class="label">Hora</div><div class="value">${escapeHtml(checklist.time)}</div></div>
              <div><div class="label">Turnos</div><div class="value">${escapeHtml(checklist.turnos.join(', '))}</div></div>
              <div><div class="label">Frente</div><div class="value">${escapeHtml(checklist.serviceFront)}</div></div>
              <div><div class="label">Frota</div><div class="value">${escapeHtml(checklist.fleetNumber)}</div></div>
              <div><div class="label">Tipo</div><div class="value">${escapeHtml(checklist.fleetType)}</div></div>
            </div>
            <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 10px; margin-bottom: 10px;">
              <div><div class="label">Total de itens</div><div class="value">${totalItems}</div></div>
              <div><div class="label">Conforme</div><div class="value">${conformeItems}</div></div>
              <div><div class="label">Não Conforme</div><div class="value">${naoConformeItems}</div></div>
              <div><div class="label">Percentual</div><div class="value">${compliancePercent}%</div></div>
            </div>
            <div class="section-title">Itens Não Conforme</div>
            ${checklistNonConformities.length === 0 ? '<div class="item">Nenhuma não conformidade registrada.</div>' : checklistNonConformities.map((entry) => `
              <div class="item">
                <div><strong>Categoria</strong><div>${escapeHtml(entry.category)}</div></div>
                <div><strong>Item</strong><div>${escapeHtml(entry.item || '-')}</div></div>
                <div><strong>Descrição do defeito</strong><div>${escapeHtml(entry.defect)}</div></div>
                ${entry.observation ? `<div><strong>Observação</strong><div>${escapeHtml(entry.observation)}</div></div>` : ''}
                <div><strong>Prioridade</strong><div>${escapeHtml(entry.priority)}</div></div>
                ${entry.gatecOs ? `<div><strong>Número da O.S. GATEC</strong><div>${escapeHtml(entry.gatecOs)}</div></div>` : ''}
                <div><strong>Status</strong><div>${escapeHtml(entry.status)}</div></div>
              </div>
            `).join('')}
            <div class="muted">Demais itens conforme.</div>
          </div>
        `).join('')}
    </body>
    </html>
  `;

  const printWindow = window.open('', '', 'width=900,height=700');
  if (printWindow) {
    printWindow.document.write(content);
    printWindow.document.close();
    printWindow.print();
  }
};

export const generateNonConformityPDF = (nonConformities: NonConformity[]) => {
  const sorted = sortChronologically(nonConformities);
  if (sorted.length === 0) {
    window.alert('Não existem dados para exportação.');
    return;
  }

  const categoryCounts = Object.entries(
    sorted.reduce<Record<string, number>>((acc, entry) => {
      acc[entry.category] = (acc[entry.category] || 0) + 1;
      return acc;
    }, {})
  ).sort((a, b) => b[1] - a[1]);

  const content = `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Relatório de Não Conformidades</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: Arial, sans-serif; color: #333; background: white; padding: 32px; line-height: 1.4; }
        h1 { text-align: center; color: #d32f2f; margin-bottom: 8px; font-size: 24px; }
        .header { text-align: center; margin-bottom: 24px; border-bottom: 2px solid #d32f2f; padding-bottom: 12px; }
        .date { color: #666; font-size: 12px; }
        .card { border: 1px solid #f3c5c5; border-radius: 8px; padding: 14px; margin-bottom: 16px; background: #fffafa; }
        .label { font-size: 12px; color: #666; text-transform: uppercase; }
        .value { font-size: 14px; font-weight: bold; color: #d32f2f; }
        .item { margin-bottom: 10px; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>❌ RELATÓRIO DE NÃO CONFORMIDADES</h1>
        <p class="date">Gerado em ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}</p>
      </div>
      <div class="card">
        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 10px;">
          <div><div class="label">Total de registros</div><div class="value">${sorted.length}</div></div>
          <div><div class="label">Equipamentos afetados</div><div class="value">${new Set(sorted.map((nc) => nc.fleetNumber)).size}</div></div>
          <div><div class="label">Categorias</div><div class="value">${categoryCounts.length}</div></div>
        </div>
      </div>
      ${sorted.map((nc) => `
        <div class="card">
          <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 10px; margin-bottom: 8px;">
            <div><div class="label">Data</div><div class="value">${escapeHtml(formatDate(nc.date))}</div></div>
            <div><div class="label">Hora</div><div class="value">${escapeHtml(nc.time)}</div></div>
            <div><div class="label">Turnos</div><div class="value">${escapeHtml(nc.turnos.join(', '))}</div></div>
            <div><div class="label">Frente</div><div class="value">${escapeHtml(nc.serviceFront)}</div></div>
            <div><div class="label">Frota</div><div class="value">${escapeHtml(nc.fleetNumber)}</div></div>
            <div><div class="label">Tipo</div><div class="value">${escapeHtml(nc.fleetType)}</div></div>
          </div>
          <div class="item"><strong>Categoria:</strong> ${escapeHtml(nc.category)}</div>
          <div class="item"><strong>Item:</strong> ${escapeHtml(nc.item || '-')}</div>
          <div class="item"><strong>Descrição do defeito:</strong> ${escapeHtml(nc.defect)}</div>
          ${nc.observation ? `<div class="item"><strong>Observação:</strong> ${escapeHtml(nc.observation)}</div>` : ''}
          <div class="item"><strong>Prioridade:</strong> ${escapeHtml(nc.priority)}</div>
          ${nc.gatecOs ? `<div class="item"><strong>Número da O.S. GATEC:</strong> ${escapeHtml(nc.gatecOs)}</div>` : ''}
          <div class="item"><strong>Status:</strong> ${escapeHtml(nc.status)}</div>
        </div>
      `).join('')}
    </body>
    </html>
  `;

  const printWindow = window.open('', '', 'width=900,height=700');
  if (printWindow) {
    printWindow.document.write(content);
    printWindow.document.close();
    printWindow.print();
  }
};
