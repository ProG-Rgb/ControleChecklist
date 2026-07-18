import { Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, InputLabel, MenuItem, Select, Stack, TextField, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import type { ChecklistItem, NonConformityPriority } from '../types';

interface NonConformityDialogProps {
  open: boolean;
  item: ChecklistItem & { categoryName?: string } | null;
  onClose: () => void;
  onSave: (payload: { defectDescription: string; observation: string; priority: NonConformityPriority; gatecOs: string }) => void;
}

const NonConformityDialog = ({ open, item, onClose, onSave }: NonConformityDialogProps) => {
  const [defectDescription, setDefectDescription] = useState('');
  const [observation, setObservation] = useState('');
  const [priority, setPriority] = useState<NonConformityPriority>('Média');
  const [gatecOs, setGatecOs] = useState('');

  useEffect(() => {
    if (!open) {
      setDefectDescription('');
      setObservation('');
      setPriority('Média');
      setGatecOs('');
    }
  }, [open]);

  const handleSave = () => {
    onSave({ defectDescription, observation, priority, gatecOs });
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Registrar não conformidade</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <Typography variant="body2" color="text.secondary">
            Categoria: {item?.categoryName ?? 'Categoria selecionada'}
          </Typography>
          <TextField label="Descrição do defeito" multiline minRows={3} value={defectDescription} onChange={(e) => setDefectDescription(e.target.value)} fullWidth required />
          <TextField label="Observação" multiline minRows={2} value={observation} onChange={(e) => setObservation(e.target.value)} fullWidth />
          <TextField label="Número da O.S. GATEC" value={gatecOs} onChange={(e) => setGatecOs(e.target.value)} fullWidth />
          <FormControl fullWidth>
            <InputLabel>Prioridade</InputLabel>
            <Select label="Prioridade" value={priority} onChange={(e) => setPriority(e.target.value as NonConformityPriority)}>
              <MenuItem value="Baixa">Baixa</MenuItem>
              <MenuItem value="Média">Média</MenuItem>
              <MenuItem value="Alta">Alta</MenuItem>
            </Select>
          </FormControl>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancelar</Button>
        <Button variant="contained" onClick={handleSave}>Salvar</Button>
      </DialogActions>
    </Dialog>
  );
};

export default NonConformityDialog;
