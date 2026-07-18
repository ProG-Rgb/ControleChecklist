import { Box, Card, CardContent, Chip, Grid, Typography } from '@mui/material';
import type { ChecklistRecord } from '../types';
import { formatDate } from '../utils/formatters';

interface HistoryPageProps {
  checklists: ChecklistRecord[];
}

const HistoryPage = ({ checklists }: HistoryPageProps) => {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>Histórico</Typography>
      <Grid container spacing={2}>
        {checklists.map((checklist) => (
          <Grid item xs={12} md={6} key={checklist.id}>
            <Card>
              <CardContent>
                <Typography variant="h6">Checklist {checklist.fleetNumber}</Typography>
                <Typography color="text.secondary">{formatDate(checklist.date)} • {checklist.time} • {checklist.shift}</Typography>
                <Typography color="text.secondary">Frota: {checklist.fleetNumber} • Frente: {checklist.serviceFront}</Typography>
                <Typography sx={{ mt: 1 }}>Itens: {checklist.items.length}</Typography>
                <Box sx={{ mt: 1 }}>
                  {checklist.items.slice(0, 3).map((item) => (
                    <Chip key={item.itemId} label={`${item.itemName}: ${item.status}`} color={item.status === 'CONFORME' ? 'success' : 'error'} sx={{ mr: 1, mb: 1 }} />
                  ))}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default HistoryPage;
