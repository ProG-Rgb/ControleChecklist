import { Box, Card, CardContent, Chip, Grid, Typography } from '@mui/material';
import type { NonConformity } from '../types';
import { formatDate } from '../utils/formatters';

interface NonConformitiesPageProps {
  nonConformities: NonConformity[];
}

const NonConformitiesPage = ({ nonConformities }: NonConformitiesPageProps) => {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>Não Conformidades</Typography>
      <Grid container spacing={2}>
        {nonConformities.map((entry) => (
          <Grid item xs={12} md={6} key={entry.id}>
            <Card>
              <CardContent>
                <Typography variant="h6">{entry.item}</Typography>
                <Typography color="text.secondary">{formatDate(entry.date)} • {entry.time} • {entry.shift}</Typography>
                <Typography color="text.secondary">Frente: {entry.serviceFront} • Frota: {entry.fleetNumber}</Typography>
                <Typography sx={{ mt: 1 }}>{entry.defect}</Typography>
                <Box sx={{ mt: 2 }}>
                  <Chip label={entry.priority} sx={{ mr: 1 }} />
                  <Chip label={entry.status} color={entry.status === 'Concluída' ? 'success' : 'warning'} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default NonConformitiesPage;
