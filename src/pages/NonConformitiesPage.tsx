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
                <Typography variant="h6">{entry.category}</Typography>
                <Typography color="text.secondary">{formatDate(entry.date)} • {entry.time} • Turnos: {entry.turnos.join(', ')}</Typography>
                <Typography color="text.secondary">Frente: {entry.serviceFront} • Frota: {entry.fleetNumber}</Typography>
                <Typography sx={{ mt: 1 }}>{entry.defect}</Typography>
                {entry.observation ? <Typography color="text.secondary" sx={{ mt: 1 }}>{entry.observation}</Typography> : null}
                <Box sx={{ mt: 2 }}>
                  <Chip label={entry.priority} sx={{ mr: 1 }} />
                  {entry.gatecOs ? <Chip label={`O.S. ${entry.gatecOs}`} sx={{ mr: 1 }} /> : null}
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
