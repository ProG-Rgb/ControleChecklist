import { Box, Button, Card, CardContent, Chip, Grid, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import type { Category, ChecklistItem, ChecklistRecord, Fleet, FleetType, NonConformity, Shift } from '../types';
import { getChecklistTemplate } from '../data/checklistTemplates';

interface NewChecklistPageProps {
  fleets: Fleet[];
  items: ChecklistItem[];
  categories: Category[];
  onSaveChecklist: (record: ChecklistRecord) => void;
  onSaveNonConformity: (entry: NonConformity) => void;
}

interface NonConformityDraft {
  categoryId: string;
  itemId: string;
  defect: string;
  observation: string;
  priority: 'Baixa' | 'Média' | 'Alta';
}

const NewChecklistPage = ({ fleets, items, categories, onSaveChecklist, onSaveNonConformity }: NewChecklistPageProps) => {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState(new Date().toTimeString().slice(0, 5));
  const [shift, setShift] = useState<Shift>('Manhã');
  const [fleetId, setFleetId] = useState('');
  const [draft, setDraft] = useState<NonConformityDraft>({
    categoryId: '',
    itemId: '',
    defect: '',
    observation: '',
    priority: 'Média',
  });
  const [defects, setDefects] = useState<NonConformityDraft[]>([]);

  useEffect(() => {
    if (fleets.length > 0 && !fleetId) {
      setFleetId(fleets[0].id);
    }
  }, [fleets, fleetId]);

  const selectedFleet = useMemo(() => fleets.find((fleet) => fleet.id === fleetId), [fleets, fleetId]);
  const checklistTemplate = useMemo(() => (selectedFleet ? getChecklistTemplate(selectedFleet.type) : undefined), [selectedFleet]);
  const templateCategories = useMemo(() => checklistTemplate?.categories ?? [], [checklistTemplate]);

  useEffect(() => {
    if (templateCategories.length > 0 && !templateCategories.some((category) => category.id === draft.categoryId)) {
      setDraft((current) => ({ ...current, categoryId: templateCategories[0].id }));
    }
  }, [templateCategories, draft.categoryId]);
  const templateItems = useMemo(() => checklistTemplate?.items ?? [], [checklistTemplate]);
  const availableItems = useMemo(
    () => templateItems.filter((item) => item.categoryId === draft.categoryId && item.active),
    [templateItems, draft.categoryId]
  );

  useEffect(() => {
    if (!availableItems.some((item) => item.id === draft.itemId) && availableItems.length > 0) {
      setDraft((current) => ({ ...current, itemId: availableItems[0].id }));
    }
  }, [availableItems, draft.itemId]);

  const handleAddDefect = () => {
    if (!draft.defect.trim()) return;
    setDefects((current) => [...current, draft]);
    setDraft((current) => ({ ...current, defect: '', observation: '', priority: 'Média' }));
  };

  const handleSubmit = () => {
    if (!selectedFleet) return;

    const createdAt = new Date().toISOString();
    const checklistItems: ChecklistRecord['items'] = templateItems.map((item) => {
      const defect = defects.find((entry) => entry.itemId === item.id);
      const category = templateCategories.find((category) => category.id === item.categoryId);
      return {
        itemId: item.id,
        itemName: item.name,
        categoryId: item.categoryId,
        categoryName: category?.name ?? 'Geral',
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
      shift,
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
      const item = templateItems.find((currentItem) => currentItem.id === entry.itemId);
      const nonConformity: NonConformity = {
        id: crypto.randomUUID(),
        checklistId: checklist.id,
        date,
        time,
        shift,
        serviceFront: selectedFleet.serviceFront,
        fleetId: selectedFleet.id,
        fleetNumber: selectedFleet.fleetNumber,
        fleetType: selectedFleet.type,
        category: category?.name ?? 'Geral',
        item: item?.name ?? 'Item',
        defect: entry.defect,
        priority: entry.priority,
        gatecOs: '',
        status: 'Pendente',
        createdAt,
      };
      onSaveNonConformity(nonConformity);
    });

    setDate(new Date().toISOString().slice(0, 10));
    setTime(new Date().toTimeString().slice(0, 5));
    setShift('Manhã');
    setFleetId(fleets[0]?.id ?? '');
    setDraft({ categoryId: templateCategories[0]?.id ?? '', itemId: '', defect: '', observation: '', priority: 'Média' });
    setDefects([]);
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Novo Checklist</Typography>
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} md={3}>
              <TextField label="Data" type="date" value={date} onChange={(e) => setDate(e.target.value)} fullWidth InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField label="Hora" type="time" value={time} onChange={(e) => setTime(e.target.value)} fullWidth InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField select label="Turno" value={shift} onChange={(e) => setShift(e.target.value as Shift)} fullWidth>
                <MenuItem value="Manhã">Manhã</MenuItem>
                <MenuItem value="Tarde">Tarde</MenuItem>
                <MenuItem value="Noite">Noite</MenuItem>
              </TextField>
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
              <Grid item xs={12} md={3}>
                <TextField select label="Categoria" value={draft.categoryId} onChange={(e) => setDraft((current) => ({ ...current, categoryId: e.target.value, itemId: '' }))} fullWidth>
                  {templateCategories.map((category) => (
                    <MenuItem key={category.id} value={category.id}>{category.name}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} md={3}>
                <TextField select label="Item" value={draft.itemId} onChange={(e) => setDraft((current) => ({ ...current, itemId: e.target.value }))} fullWidth>
                  {availableItems.map((item) => (
                    <MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} md={3}>
                <TextField select label="Prioridade" value={draft.priority} onChange={(e) => setDraft((current) => ({ ...current, priority: e.target.value as NonConformityDraft['priority'] }))} fullWidth>
                  <MenuItem value="Baixa">Baixa</MenuItem>
                  <MenuItem value="Média">Média</MenuItem>
                  <MenuItem value="Alta">Alta</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} md={3}>
                <Button variant="contained" fullWidth sx={{ height: '56px' }} onClick={handleAddDefect}>
                  + Adicionar Não Conformidade
                </Button>
              </Grid>
            </Grid>
            <TextField label="Descrição do defeito" multiline minRows={3} value={draft.defect} onChange={(e) => setDraft((current) => ({ ...current, defect: e.target.value }))} fullWidth required />
            <TextField label="Observação" multiline minRows={2} value={draft.observation} onChange={(e) => setDraft((current) => ({ ...current, observation: e.target.value }))} fullWidth />
          </Stack>

          {defects.length > 0 ? (
            <Stack spacing={1} sx={{ mt: 3 }}>
              <Typography variant="subtitle2">Não conformidades registradas</Typography>
              {defects.map((entry, index) => {
                const category = categories.find((item) => item.id === entry.categoryId);
                const item = items.find((currentItem) => currentItem.id === entry.itemId);
                return (
                  <Paper key={`${entry.itemId}-${index}`} sx={{ p: 2 }}>
                    <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" spacing={1}>
                      <Box>
                        <Typography fontWeight={600}>{item?.name ?? 'Item'}</Typography>
                        <Typography color="text.secondary">{category?.name ?? 'Geral'} • {entry.priority}</Typography>
                        <Typography variant="body2">{entry.defect}</Typography>
                      </Box>
                      <Chip label="Não Conforme" color="error" />
                    </Stack>
                  </Paper>
                );
              })}
            </Stack>
          ) : null}

          <Button variant="contained" sx={{ mt: 3 }} onClick={handleSubmit}>
            Finalizar Checklist
          </Button>
        </CardContent>
      </Card>
    </Box>
  );
};

export default NewChecklistPage;
