import { Box, Button, Card, CardContent, Chip, Grid, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import type { Category, ChecklistItem } from '../types';

interface SettingsPageProps {
  categories: Category[];
  items: ChecklistItem[];
  onSaveCategory: (category: Category) => void;
  onDeleteCategory: (id: string) => void;
  onSaveItem: (item: ChecklistItem) => void;
}

const SettingsPage = ({ categories, items, onSaveCategory, onDeleteCategory, onSaveItem }: SettingsPageProps) => {
  const [categoryName, setCategoryName] = useState('');
  const [itemName, setItemName] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('');

  const handleSaveCategory = () => {
    if (!categoryName.trim()) return;
    onSaveCategory({ id: crypto.randomUUID(), name: categoryName.trim(), active: true });
    setCategoryName('');
  };

  const handleSaveItem = () => {
    if (!itemName.trim() || !selectedCategoryId) return;
    onSaveItem({ id: crypto.randomUUID(), categoryId: selectedCategoryId, name: itemName.trim(), active: true });
    setItemName('');
    setSelectedCategoryId('');
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Configurações</Typography>
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6">Gerenciar Categorias</Typography>
              <Stack spacing={2} sx={{ mt: 2 }}>
                <TextField label="Nome da categoria" value={categoryName} onChange={(e) => setCategoryName(e.target.value)} fullWidth />
                <Button variant="contained" onClick={handleSaveCategory}>Adicionar categoria</Button>
                {categories.map((category) => (
                  <Box key={category.id} display="flex" justifyContent="space-between" alignItems="center">
                    <Typography>{category.name}</Typography>
                    <Button color="error" onClick={() => onDeleteCategory(category.id)}>Excluir</Button>
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6">Gerenciar Itens</Typography>
              <Stack spacing={2} sx={{ mt: 2 }}>
                <TextField label="Nome do item" value={itemName} onChange={(e) => setItemName(e.target.value)} fullWidth />
                <TextField select label="Categoria" value={selectedCategoryId} onChange={(e) => setSelectedCategoryId(e.target.value)} fullWidth>
                  {categories.map((category) => <MenuItem key={category.id} value={category.id}>{category.name}</MenuItem>)}
                </TextField>
                <Button variant="contained" onClick={handleSaveItem}>Adicionar item</Button>
                {items.map((item) => (
                  <Box key={item.id} display="flex" justifyContent="space-between" alignItems="center">
                    <Typography>{item.name}</Typography>
                    <Chip label={item.active ? 'Ativo' : 'Inativo'} color={item.active ? 'success' : 'default'} />
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default SettingsPage;
