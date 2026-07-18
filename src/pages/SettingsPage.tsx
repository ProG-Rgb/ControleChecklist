import { Box, Card, CardContent, Chip, Grid, Typography } from '@mui/material';
import type { Category } from '../types';

interface SettingsPageProps {
  categories: Category[];
}

const SettingsPage = ({ categories }: SettingsPageProps) => {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>Configurações</Typography>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6">Categorias oficiais</Typography>
              <Typography color="text.secondary" sx={{ mt: 1 }}>
                As categorias abaixo são fixas para Trator e Colhedora e não precisam ser alteradas.
              </Typography>
              <Box sx={{ mt: 2 }}>
                {categories.map((category) => (
                  <Box key={category.id} display="flex" justifyContent="space-between" alignItems="center" sx={{ py: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
                    <Typography>{category.name}</Typography>
                    <Chip label="Padrão" color="primary" />
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default SettingsPage;
