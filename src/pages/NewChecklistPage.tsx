import { Box, Button, Card, CardContent, Chip, Grid, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import type { Category, ChecklistItem, ChecklistRecord, Fleet, FleetType, NonConformity, Shift, WhatsAppReport } from '../types';
import { getChecklistTemplate } from '../data/checklistTemplates';
import { generateWhatsAppReport } from '../utils/reportGenerator';
import WhatsAppReportDialog from '../components/WhatsAppReportDialog';

interface NewChecklistPageProps {
  fleets: Fleet[];
  items: ChecklistItem[];
  categories: Category[];
  allChecklists: ChecklistRecord[];
  onSaveChecklist: (record: ChecklistRecord) => void;
  onSaveNonConformity: (entry: NonConformity) => void;
  onSaveWhatsAppReport: (report: WhatsAppReport) => void;
  lastSavedChecklist: ChecklistRecord | null;
  nonConformities: NonConformity[];
}

interface NonConformityDraft {
  categoryId: string;
  defect: string;
  observation: string;
  priority: 'Baixa' | 'Média' | 'Alta';
  gatecOs: string;
}

const NewChecklistPage = ({ 
  fleets, 
  items, 
  categories,
  allChecklists,
  onSaveChecklist, 
  onSaveNonConformity, 
  onSaveWhatsAppReport, 
  lastSavedChecklist, 
  nonConformities 
}: NewChecklistPageProps) => {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState(new Date().toTimeString().slice(0, 5));
  const [selectedTurns, setSelectedTurns] = useState<Shift[]>(['A']);
  const [reportDialogOpen, setReportDialogOpen] = useState(false);
  const [generatedReportText, setGeneratedReportText] = useState('');
  const [fleetId, setFleetId] = useState('');
  const [draft, setDraft] = useState<NonConformityDraft>({
    categoryId: '',
    defect: '',
    observation: '',
    priority: 'Média',
    gatecOs: '',
  });
  const [defects, setDefects] = useState<NonConformityDraft[]>([]);

  useEffect(() => {
    if (fleets.length > 0 && !fleetId) {
      setFleetId(fleets[0].id);
    }
  }, [fleets, fleetId]);

  useEffect(() => {
    if (lastSavedChecklist) {
      const checklistNonConformities = nonConformities.filter((nc) => nc.checklistId === lastSavedChecklist.id);
      const reportText = generateWhatsAppReport(lastSavedChecklist, checklistNonConformities, allChecklists);
      setGeneratedReportText(reportText);
      setReportDialogOpen(true);
    }
  }, [lastSavedChecklist, nonConformities]);

  const selectedFleet = useMemo(() => fleets.find((fleet) => fleet.id === fleetId), [fleets, fleetId]);
  const checklistTemplate = useMemo(() => (selectedFleet ? getChecklistTemplate(selectedFleet.type) : undefined), [selectedFleet]);
  const templateCategories = useMemo(() => checklistTemplate?.categories ?? [], [checklistTemplate]);

  useEffect(() => {
    if (templateCategories.length > 0 && !templateCategories.some((category) => category.id === draft.categoryId)) {
      setDraft((current) => ({ ...current, categoryId: templateCategories[0].id }));
    }
  }, [templateCategories, draft.categoryId]);

  const handleAddDefect = () => {
    if (!draft.defect.trim()) return;
    setDefects((current) => [...current, draft]);
    setDraft((current) => ({ ...current, defect: '', observation: '', priority: 'Média', gatecOs: '' }));
  };

  const handleSubmit = () => {
    if (!selectedFleet) return;

    const createdAt = new Date().toISOString();
    const checklistItems: ChecklistRecord['items'] = templateCategories.map((category) => {
      const defect = defects.find((entry) => entry.categoryId === category.id);
      return {
        itemId: category.id,
        itemName: category.name,
        categoryId: category.id,
        categoryName: category.name,
        status: defect ? 'NÃO CONFORME' : 'CONFORME',
        defectDescription: defect?.defect,
        observation: defect?.observation,
        priority: defect?.priority,
      };
    });

    const checklist: ChecklistRecord = {
      id: crypto.randomUUID(),
      date,
      time,
      turnos: selectedTurns,
      fleetId: selectedFleet.id,
      fleetNumber: selectedFleet.fleetNumber,
      fleetType: selectedFleet.type,
      serviceFront: selectedFleet.serviceFront,
      items: checklistItems,
      createdAt,
    };

    onSaveChecklist(checklist);

    defects.forEach((entry) => {
      const category = templateCategories.find((item) => item.id === entry.categoryId);
      const nonConformity: NonConformity = {
        id: crypto.randomUUID(),
        checklistId: checklist.id,
        date,
        time,
        turnos: selectedTurns,
        serviceFront: selectedFleet.serviceFront,
        fleetId: selectedFleet.id,
        fleetNumber: selectedFleet.fleetNumber,
        fleetType: selectedFleet.type,
        category: category?.name ?? 'Geral',
        item: category?.name ?? 'Geral',
        defect: entry.defect,
        observation: entry.observation,
        priority: entry.priority,
        gatecOs: entry.gatecOs,
        status: 'Pendente',
        createdAt,
      };
      onSaveNonConformity(nonConformity);
    });

    setDate(new Date().toISOString().slice(0, 10));
    setTime(new Date().toTimeString().slice(0, 5));
    setSelectedTurns(['A']);
    setFleetId(fleets[0]?.id ?? '');
    setDraft({ categoryId: templateCategories[0]?.id ?? '', defect: '', observation: '', priority: 'Média', gatecOs: '' });
    setDefects([]);
  };

  const handleCopyReport = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      if (lastSavedChecklist) {
        const report: WhatsAppReport = {
          id: crypto.randomUUID(),
          checklistId: lastSavedChecklist.id,
          text,
          createdAt: new Date().toISOString(),
        };
        onSaveWhatsAppReport(report);
      }
    } catch (error) {
      console.error('Erro ao copiar:', error);
      throw error;
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Novo Checklist</Typography>
      <Card sx={{ mb: 3, bgcolor: '#f5f7fb', border: '2px solid #1976d2' }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
            📝 Dados do Checklist
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={3}>
              <TextField 
                label="Data do Checklist" 
                type="date" 
                value={date} 
                onChange={(e) => setDate(e.target.value)} 
                fullWidth 
                InputLabelProps={{ shrink: true }}
                helperText="Clique para alterar"
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField 
                label="Horário do Checklist" 
                type="time" 
                value={time} 
                onChange={(e) => setTime(e.target.value)} 
                fullWidth 
                InputLabelProps={{ shrink: true }}
                helperText="Clique para alterar"
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <Box sx={{ border: '1px solid #d0d7de', borderRadius: 1, p: 2 }}>
                <Typography variant="subtitle2" gutterBottom>Turnos realizados</Typography>
                <Stack spacing={1}>
                  {(['A', 'B', 'C'] as Shift[]).map((turno) => (
                    <label key={turno} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <input
                        type="checkbox"
                        checked={selectedTurns.includes(turno)}
                        onChange={() => {
                          setSelectedTurns((current) => {
                            if (current.includes(turno)) {
                              return current.filter((item) => item !== turno);
                            }
                            return [...current, turno];
                          });
                        }}
                      />
                      <span>Turno {turno}</span>
                    </label>
                  ))}
                </Stack>
              </Box>
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField select label="Frota" value={fleetId} onChange={(e) => setFleetId(e.target.value)} fullWidth>
                {fleets.map((fleet) => (
                  <MenuItem key={fleet.id} value={fleet.id}>{fleet.fleetNumber}</MenuItem>
                ))}
              </TextField>
            </Grid>
          </Grid>
          {selectedFleet ? (
            <Paper sx={{ p: 2, mt: 2 }}>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <TextField label="Tipo do equipamento" value={selectedFleet.type} fullWidth InputProps={{ readOnly: true }} />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField label="Frente de Serviço" value={selectedFleet.serviceFront} fullWidth InputProps={{ readOnly: true }} />
                </Grid>
              </Grid>
            </Paper>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>Não Conformidades</Typography>
          <Stack spacing={2}>
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <TextField select label="Categoria" value={draft.categoryId} onChange={(e) => setDraft((current) => ({ ...current, categoryId: e.target.value }))} fullWidth>
                  {templateCategories.map((category) => (
                    <MenuItem key={category.id} value={category.id}>{category.name}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField select label="Prioridade" value={draft.priority} onChange={(e) => setDraft((current) => ({ ...current, priority: e.target.value as NonConformityDraft['priority'] }))} fullWidth>
                  <MenuItem value="Baixa">Baixa</MenuItem>
                  <MenuItem value="Média">Média</MenuItem>
                  <MenuItem value="Alta">Alta</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField label="Número da O.S. GATEC" value={draft.gatecOs} onChange={(e) => setDraft((current) => ({ ...current, gatecOs: e.target.value }))} fullWidth />
              </Grid>
            </Grid>
            <TextField label="Descrição do defeito" multiline minRows={3} value={draft.defect} onChange={(e) => setDraft((current) => ({ ...current, defect: e.target.value }))} fullWidth required sx={{ mt: 2 }} />
            <TextField label="Observação" multiline minRows={2} value={draft.observation} onChange={(e) => setDraft((current) => ({ ...current, observation: e.target.value }))} fullWidth sx={{ mt: 2 }} />
            <Button variant="contained" sx={{ mt: 2 }} onClick={handleAddDefect}>
              + Adicionar Não Conformidade
            </Button>
          </Stack>

          {defects.length > 0 ? (
            <Stack spacing={1} sx={{ mt: 3 }}>
              <Typography variant="subtitle2">Não conformidades registradas</Typography>
              {defects.map((entry, index) => {
                const category = templateCategories.find((item) => item.id === entry.categoryId);
                return (
                  <Paper key={`${entry.categoryId}-${index}`} sx={{ p: 2 }}>
                    <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" spacing={1}>
                      <Box>
                        <Typography fontWeight={600}>{category?.name ?? 'Categoria'}</Typography>
                        <Typography color="text.secondary">{entry.priority} • O.S. {entry.gatecOs || 'não informada'}</Typography>
                        <Typography variant="body2">{entry.defect}</Typography>
                        {entry.observation ? <Typography variant="body2" color="text.secondary">{entry.observation}</Typography> : null}
                      </Box>
                      <Chip label="Não Conforme" color="error" />
                    </Stack>
                  </Paper>
                );
              })}
            </Stack>
          ) : null}

          <Button variant="contained" sx={{ mt: 3 }} onClick={handleSubmit} disabled={selectedTurns.length === 0}>
            Finalizar Checklist
          </Button>
        </CardContent>
      </Card>

      <WhatsAppReportDialog
        open={reportDialogOpen}
        reportText={generatedReportText}
        onClose={() => setReportDialogOpen(false)}
        onCopy={handleCopyReport}
      />
    </Box>
  );
};

export default NewChecklistPage;
