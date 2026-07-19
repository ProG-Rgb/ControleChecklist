import { useState } from 'react';
import { Box, Card, CardContent, Chip, Grid, Typography, IconButton, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, Button } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import type { ChecklistRecord } from '../types';
import { formatDate } from '../utils/formatters';

interface HistoryPageProps {
  checklists: ChecklistRecord[];
  onDeleteChecklist: (id: string) => void;
}

const HistoryPage = ({ checklists, onDeleteChecklist }: HistoryPageProps) => {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedChecklistId, setSelectedChecklistId] = useState<string | null>(null);
  const [selectedChecklistInfo, setSelectedChecklistInfo] = useState<{ fleet: string; date: string } | null>(null);

  const handleOpenDialog = (checklistId: string, fleetNumber: string, date: string) => {
    setSelectedChecklistId(checklistId);
    setSelectedChecklistInfo({ fleet: fleetNumber, date });
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedChecklistId(null);
    setSelectedChecklistInfo(null);
  };

  const handleConfirmDelete = () => {
    if (selectedChecklistId) {
      onDeleteChecklist(selectedChecklistId);
      handleCloseDialog();
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Histórico</Typography>
      <Grid container spacing={2}>
        {checklists.map((checklist) => (
          <Grid item xs={12} md={6} key={checklist.id}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="h6">Checklist {checklist.fleetNumber}</Typography>
                    <Typography color="text.secondary">{formatDate(checklist.date)} • {checklist.time} • Turnos: {checklist.turnos.join(', ')}</Typography>
                    <Typography color="text.secondary">Frota: {checklist.fleetNumber} • Frente: {checklist.serviceFront}</Typography>
                    <Typography sx={{ mt: 1 }}>Categorias: {checklist.items.length}</Typography>
                    <Box sx={{ mt: 1 }}>
                      {checklist.items.slice(0, 3).map((item) => (
                        <Chip key={item.itemId} label={`${item.categoryName}: ${item.status}`} color={item.status === 'CONFORME' ? 'success' : 'error'} sx={{ mr: 1, mb: 1 }} />
                      ))}
                    </Box>
                  </Box>
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => handleOpenDialog(checklist.id, checklist.fleetNumber, checklist.date)}
                    title="Deletar checklist"
                  >
                    <DeleteIcon />
                  </IconButton>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Dialog open={openDialog} onClose={handleCloseDialog}>
        <DialogTitle>Confirmar Exclusão</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Tem certeza que deseja excluir o checklist da frota <strong>{selectedChecklistInfo?.fleet}</strong> de <strong>{selectedChecklistInfo?.date}</strong>? Esta ação não pode ser desfeita.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog} color="primary">
            Cancelar
          </Button>
          <Button onClick={handleConfirmDelete} color="error" variant="contained">
            Deletar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default HistoryPage;
