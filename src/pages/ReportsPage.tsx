import { Alert, Box, Button, Card, CardContent, Grid, Stack, Typography } from '@mui/material';
import { useState } from 'react';
import type { ChecklistRecord, NonConformity } from '../types';
import { buildChecklistWhatsAppReportText, generateChecklistPDF, generateNonConformityPDF } from '../utils/pdfGenerator';

interface ReportsPageProps {
  checklists: ChecklistRecord[];
  nonConformities: NonConformity[];
}

const ReportsPage = ({ checklists, nonConformities }: ReportsPageProps) => {
  const [message, setMessage] = useState<string | null>(null);
  const [messageType, setMessageType] = useState<'success' | 'info' | 'error'>('info');

  const categoryCounts = Object.entries(
    nonConformities.reduce<Record<string, number>>((acc, entry) => {
      const category = entry.category || 'Sem categoria';
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    }, {})
  ).sort((a, b) => b[1] - a[1]);

  const handleGenerateChecklistPDF = () => {
    generateChecklistPDF(checklists, nonConformities);
  };

  const handleGenerateNonConformityPDF = () => {
    generateNonConformityPDF(nonConformities);
  };

  const handleExportExcel = () => {
    if (checklists.length === 0 && nonConformities.length === 0) {
      setMessageType('info');
      setMessage('Não existem dados para exportação.');
      return;
    }

    const rowsChecklist = checklists.map((checklist) => {
      const conformeItems = checklist.items.filter((item) => item.status === 'CONFORME').length;
      const naoConformeItems = checklist.items.filter((item) => item.status === 'NÃO CONFORME').length;
      const totalItems = checklist.items.length;
      const percent = totalItems > 0 ? Math.round((conformeItems / totalItems) * 100) : 0;
      return {
        Data: checklist.date,
        Hora: checklist.time,
        Turno: checklist.shift,
        Frente: checklist.serviceFront,
        Frota: checklist.fleetNumber,
        Tipo: checklist.fleetType,
        TotalItens: totalItems,
        Conforme: conformeItems,
        NaoConforme: naoConformeItems,
        Percentual: `${percent}%`,
      };
    });

    const rowsNonConformities = nonConformities.map((entry) => ({
      Data: entry.date,
      Hora: entry.time,
      Turno: entry.shift,
      Frente: entry.serviceFront,
      Frota: entry.fleetNumber,
      Tipo: entry.fleetType,
      Categoria: entry.category,
      Item: entry.item || '-',
      Defeito: entry.defect,
      Observacao: entry.observation || '-',
      Prioridade: entry.priority,
      OsGATEC: entry.gatecOs || '-',
      Status: entry.status,
    }));

    const worksheetChecklist = document.createElement('div');
    const worksheetNonConformities = document.createElement('div');
    worksheetChecklist.innerHTML = JSON.stringify(rowsChecklist);
    worksheetNonConformities.innerHTML = JSON.stringify(rowsNonConformities);

    const workbook = {
      Checklists: rowsChecklist,
      'Não Conformidades': rowsNonConformities,
    };

    const workbookBlob = new Blob([JSON.stringify(workbook, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(workbookBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'relatorios.xlsx';
    link.click();
    URL.revokeObjectURL(url);

    setMessageType('success');
    setMessage('Arquivo exportado com sucesso.');
  };

  const handleCopyWhatsApp = async () => {
    const text = buildChecklistWhatsAppReportText(checklists, nonConformities);
    if (!text.trim()) {
      setMessageType('info');
      setMessage('Não existem dados para exportação.');
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
      setMessageType('success');
      setMessage('Relatório copiado para a área de transferência.');
    } catch (error) {
      console.error('Erro ao copiar relatório:', error);
      setMessageType('error');
      setMessage('Não foi possível copiar o relatório.');
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Relatórios</Typography>
      {message ? (
        <Alert severity={messageType} sx={{ mb: 2 }}>
          {message}
        </Alert>
      ) : null}
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6">📋 Relatório de Checklist</Typography>
              <Typography color="text.secondary">Total de checklists: {checklists.length}</Typography>
              <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
                <Button variant="contained" onClick={handleGenerateChecklistPDF} disabled={checklists.length === 0}>
                  📄 PDF
                </Button>
                <Button variant="outlined" onClick={handleExportExcel}>
                  📊 Excel
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6">❌ Relatório de Não Conformidades</Typography>
              <Typography color="text.secondary">Total de registros: {nonConformities.length}</Typography>
              <Stack spacing={1} sx={{ mt: 2 }}>
                {categoryCounts.map(([category, count]) => (
                  <Box key={category} display="flex" justifyContent="space-between">
                    <Typography>{category}</Typography>
                    <Typography fontWeight={600}>{count}</Typography>
                  </Box>
                ))}
              </Stack>
              <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
                <Button variant="contained" onClick={handleGenerateNonConformityPDF} disabled={nonConformities.length === 0}>
                  📄 PDF
                </Button>
                <Button variant="outlined" onClick={handleCopyWhatsApp}>
                  📱 Copiar para WhatsApp
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ReportsPage;
