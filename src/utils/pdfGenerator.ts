import type { ChecklistRecord, NonConformity } from '../types';
import { formatDate } from './formatters';

export const generateChecklistPDF = (checklists: ChecklistRecord[], nonConformities: NonConformity[]) => {
  const content = `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Relatório de Checklists</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: Arial, sans-serif;
          color: #333;
          background: white;
          padding: 40px;
        }
        
        h1 {
          text-align: center;
          color: #1976d2;
          margin-bottom: 10px;
          font-size: 24px;
        }
        
        .header {
          text-align: center;
          margin-bottom: 30px;
          border-bottom: 2px solid #1976d2;
          padding-bottom: 15px;
        }
        
        .date {
          color: #666;
          font-size: 12px;
        }
        
        .summary {
          background: #f5f5f5;
          padding: 15px;
          border-radius: 5px;
          margin-bottom: 20px;
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 10px;
        }
        
        .summary-item {
          background: white;
          padding: 10px;
          border-left: 4px solid #1976d2;
        }
        
        .summary-label {
          font-size: 12px;
          color: #666;
          text-transform: uppercase;
        }
        
        .summary-value {
          font-size: 18px;
          font-weight: bold;
          color: #1976d2;
        }
        
        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 30px;
        }
        
        th {
          background: #1976d2;
          color: white;
          padding: 12px;
          text-align: left;
          font-weight: bold;
        }
        
        td {
          padding: 12px;
          border-bottom: 1px solid #ddd;
        }
        
        tr:nth-child(even) {
          background: #f9f9f9;
        }
        
        .status-conforme {
          color: green;
          font-weight: bold;
        }
        
        .status-nao-conforme {
          color: red;
          font-weight: bold;
        }
        
        .page-break {
          page-break-after: always;
        }
        
        @media print {
          body {
            padding: 20px;
          }
          
          h1 {
            font-size: 20px;
          }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>📋 RELATÓRIO DE CHECKLISTS</h1>
        <p class="date">Gerado em ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}</p>
      </div>
      
      <div class="summary">
        <div class="summary-item">
          <div class="summary-label">Total de Checklists</div>
          <div class="summary-value">${checklists.length}</div>
        </div>
        <div class="summary-item">
          <div class="summary-label">Equipamentos Inspecionados</div>
          <div class="summary-value">${new Set(checklists.map((c) => c.fleetNumber)).size}</div>
        </div>
        <div class="summary-item">
          <div class="summary-label">Itens Conforme</div>
          <div class="summary-value">${checklists.reduce((sum, c) => sum + c.items.filter((i) => i.status === 'CONFORME').length, 0)}</div>
        </div>
        <div class="summary-item">
          <div class="summary-label">Itens Não Conforme</div>
          <div class="summary-value">${checklists.reduce((sum, c) => sum + c.items.filter((i) => i.status === 'NÃO CONFORME').length, 0)}</div>
        </div>
        <div class="summary-item">
          <div class="summary-label">Não Conformidades Registradas</div>
          <div class="summary-value">${nonConformities.length}</div>
        </div>
      </div>
      
      <h2 style="color: #1976d2; margin-top: 30px; margin-bottom: 15px;">📊 Detalhamento de Checklists</h2>
      
      <table>
        <thead>
          <tr>
            <th>Data</th>
            <th>Hora</th>
            <th>Frota</th>
            <th>Turno</th>
            <th>Frente</th>
            <th>Itens Conforme</th>
            <th>Itens Não Conforme</th>
          </tr>
        </thead>
        <tbody>
          ${checklists
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            .map(
              (checklist) => `
            <tr>
              <td>${formatDate(checklist.date)}</td>
              <td>${checklist.time}</td>
              <td>${checklist.fleetNumber}</td>
              <td>${checklist.shift}</td>
              <td>${checklist.serviceFront}</td>
              <td><span class="status-conforme">${checklist.items.filter((i) => i.status === 'CONFORME').length}</span></td>
              <td><span class="status-nao-conforme">${checklist.items.filter((i) => i.status === 'NÃO CONFORME').length}</span></td>
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>
      
      ${
        nonConformities.length > 0
          ? `
        <div class="page-break"></div>
        <h2 style="color: #1976d2; margin-bottom: 15px;">❌ Não Conformidades Registradas</h2>
        
        <table>
          <thead>
            <tr>
              <th>Data</th>
              <th>Frota</th>
              <th>Categoria</th>
              <th>Defeito</th>
              <th>Prioridade</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${nonConformities
              .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
              .map(
                (nc) => `
              <tr>
                <td>${formatDate(nc.date)}</td>
                <td>${nc.fleetNumber}</td>
                <td>${nc.category}</td>
                <td>${nc.defect}</td>
                <td>${nc.priority}</td>
                <td>${nc.status}</td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      `
          : ''
      }
    </body>
    </html>
  `;

  const printWindow = window.open('', '', 'width=800,height=600');
  if (printWindow) {
    printWindow.document.write(content);
    printWindow.document.close();
    printWindow.print();
  }
};

export const generateNonConformityPDF = (nonConformities: NonConformity[]) => {
  const categoryCounts = Object.entries(
    nonConformities.reduce<Record<string, number>>((acc, entry) => {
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
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: Arial, sans-serif;
          color: #333;
          background: white;
          padding: 40px;
        }
        
        h1 {
          text-align: center;
          color: #d32f2f;
          margin-bottom: 10px;
          font-size: 24px;
        }
        
        .header {
          text-align: center;
          margin-bottom: 30px;
          border-bottom: 2px solid #d32f2f;
          padding-bottom: 15px;
        }
        
        .date {
          color: #666;
          font-size: 12px;
        }
        
        .summary {
          background: #fff3e0;
          padding: 15px;
          border-radius: 5px;
          margin-bottom: 20px;
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 10px;
        }
        
        .summary-item {
          background: white;
          padding: 10px;
          border-left: 4px solid #d32f2f;
        }
        
        .summary-label {
          font-size: 12px;
          color: #666;
          text-transform: uppercase;
        }
        
        .summary-value {
          font-size: 18px;
          font-weight: bold;
          color: #d32f2f;
        }
        
        h2 {
          color: #d32f2f;
          margin-top: 30px;
          margin-bottom: 15px;
        }
        
        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 30px;
        }
        
        th {
          background: #d32f2f;
          color: white;
          padding: 12px;
          text-align: left;
          font-weight: bold;
        }
        
        td {
          padding: 12px;
          border-bottom: 1px solid #ddd;
        }
        
        tr:nth-child(even) {
          background: #f9f9f9;
        }
        
        .priority-alta {
          color: red;
          font-weight: bold;
        }
        
        .priority-media {
          color: orange;
          font-weight: bold;
        }
        
        .priority-baixa {
          color: green;
          font-weight: bold;
        }
        
        .bar {
          background: linear-gradient(to right, #d32f2f 0%, #ff6f00);
          height: 20px;
          border-radius: 3px;
          margin-top: 5px;
          display: inline-block;
          width: 100%;
        }
        
        @media print {
          body {
            padding: 20px;
          }
          
          h1 {
            font-size: 20px;
          }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>❌ RELATÓRIO DE NÃO CONFORMIDADES</h1>
        <p class="date">Gerado em ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}</p>
      </div>
      
      <div class="summary">
        <div class="summary-item">
          <div class="summary-label">Total de Registros</div>
          <div class="summary-value">${nonConformities.length}</div>
        </div>
        <div class="summary-item">
          <div class="summary-label">Equipamentos Afetados</div>
          <div class="summary-value">${new Set(nonConformities.map((nc) => nc.fleetNumber)).size}</div>
        </div>
        <div class="summary-item">
          <div class="summary-label">Categorias</div>
          <div class="summary-value">${categoryCounts.length}</div>
        </div>
      </div>
      
      <h2>📊 Não Conformidades por Categoria</h2>
      <table>
        <thead>
          <tr>
            <th>Categoria</th>
            <th>Quantidade</th>
            <th>Percentual</th>
          </tr>
        </thead>
        <tbody>
          ${categoryCounts
            .map(
              ([category, count]) => `
            <tr>
              <td>${category}</td>
              <td>${count}</td>
              <td>${((count / nonConformities.length) * 100).toFixed(1)}%</td>
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>
      
      <h2>📋 Detalhamento de Não Conformidades</h2>
      <table>
        <thead>
          <tr>
            <th>Data</th>
            <th>Frota</th>
            <th>Categoria</th>
            <th>Defeito</th>
            <th>Prioridade</th>
            <th>Status</th>
            <th>O.S. GATEC</th>
          </tr>
        </thead>
        <tbody>
          ${nonConformities
            .sort((a, b) => {
              const priorityOrder = { Alta: 0, Média: 1, Baixa: 2 };
              return priorityOrder[a.priority] - priorityOrder[b.priority];
            })
            .map(
              (nc) => `
            <tr>
              <td>${formatDate(nc.date)}</td>
              <td>${nc.fleetNumber}</td>
              <td>${nc.category}</td>
              <td>${nc.defect}</td>
              <td><span class="priority-${nc.priority.toLowerCase()}">${nc.priority}</span></td>
              <td>${nc.status}</td>
              <td>${nc.gatecOs || '-'}</td>
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>
    </body>
    </html>
  `;

  const printWindow = window.open('', '', 'width=800,height=600');
  if (printWindow) {
    printWindow.document.write(content);
    printWindow.document.close();
    printWindow.print();
  }
};
