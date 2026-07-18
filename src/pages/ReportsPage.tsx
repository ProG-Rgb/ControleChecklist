import { Box, Button, Card, CardContent, Grid, Stack, Typography } from '@mui/material';
import type { ChecklistRecord, NonConformity } from '../types';

interface ReportsPageProps {
  checklists: ChecklistRecord[];
  nonConformities: NonConformity[];
}

const ReportsPage = ({ checklists, nonConformities }: ReportsPageProps) => {
  const categoryCounts = Object.entries(
    nonConformities.reduce<Record<string, number>>((acc, entry) => {
      const category = entry.category || 'Sem categoria';
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    }, {})
  ).sort((a, b) => b[1] - a[1]);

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
