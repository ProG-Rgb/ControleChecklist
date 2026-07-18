import { Box, Button, Card, CardContent, Grid, Stack, Typography } from '@mui/material';
import type { ChecklistRecord, NonConformity } from '../types';

interface ReportsPageProps {
  checklists: ChecklistRecord[];
  nonConformities: NonConformity[];
}

const ReportsPage = ({ checklists, nonConformities }: ReportsPageProps) => {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>Relatórios</Typography>
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6">Relatório de Checklist</Typography>
              <Typography color="text.secondary">Total de checklists: {checklists.length}</Typography>
              <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
                <Button variant="contained">PDF</Button>
                <Button variant="outlined">Excel</Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6">Relatório de Não Conformidades</Typography>
              <Typography color="text.secondary">Total de não conformidades: {nonConformities.length}</Typography>
              <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
                <Button variant="contained">WhatsApp</Button>
                <Button variant="outlined">Diário</Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ReportsPage;
