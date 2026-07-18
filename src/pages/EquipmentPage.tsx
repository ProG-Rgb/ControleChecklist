import { Box, Button, Card, CardContent, Chip, Grid, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { useMemo, useState } from 'react';
import type { Fleet, ServiceFront } from '../types';
import { serviceFronts } from '../data/seed';

interface EquipmentPageProps {
  fleets: Fleet[];
  onSaveFleet: (fleet: Fleet) => void;
  onDeleteFleet: (id: string) => void;
}

const emptyFleet = (): Fleet => ({
  id: crypto.randomUUID(),
  fleetNumber: '',
  type: 'Colhedora',
  serviceFront: '4001',
  status: 'Ativo',
  createdAt: new Date().toISOString(),
});

const EquipmentPage = ({ fleets, onSaveFleet, onDeleteFleet }: EquipmentPageProps) => {
  const [draft, setDraft] = useState<Fleet>(emptyFleet());
  const [error, setError] = useState('');

  const activeFleets = useMemo(() => fleets.filter((fleet) => fleet.status === 'Ativo'), [fleets]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const normalizedFleetNumber = draft.fleetNumber.trim().toUpperCase();
    const duplicate = fleets.some((fleet) => fleet.fleetNumber.trim().toUpperCase() === normalizedFleetNumber && fleet.id !== draft.id);
    if (duplicate) {
      setError('Já existe uma frota com este número.');
      return;
    }
    if (!normalizedFleetNumber) {
      setError('Informe o número da frota.');
      return;
    }

    onSaveFleet({ ...draft, fleetNumber: normalizedFleetNumber });
    setDraft(emptyFleet());
    setError('');
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Equipamentos</Typography>
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>Cadastro de Frota</Typography>
          <form onSubmit={handleSubmit}>
            <Stack spacing={2}>
              <TextField label="Número da Frota" value={draft.fleetNumber} onChange={(e) => setDraft({ ...draft, fleetNumber: e.target.value.toUpperCase() })} fullWidth required helperText="Use um número único para a frota." />
              <TextField select label="Tipo" value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value as Fleet['type'] })} fullWidth>
                <MenuItem value="Colhedora">Colhedora</MenuItem>
                <MenuItem value="Trator">Trator</MenuItem>
              </TextField>
              <TextField select label="Frente de Serviço" value={draft.serviceFront} onChange={(e) => setDraft({ ...draft, serviceFront: e.target.value as ServiceFront })} fullWidth helperText="Frentes permitidas: 4001, 4002 ou 4003">
                {serviceFronts.map((front) => <MenuItem key={front} value={front}>{front}</MenuItem>)}
              </TextField>
              <TextField select label="Status" value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value as Fleet['status'] })} fullWidth>
                <MenuItem value="Ativo">Ativo</MenuItem>
                <MenuItem value="Inativo">Inativo</MenuItem>
              </TextField>
              {error ? <Typography color="error">{error}</Typography> : null}
              <Button type="submit" variant="contained">Salvar Frota</Button>
            </Stack>
          </form>
        </CardContent>
      </Card>
      <Grid container spacing={2}>
        {fleets.map((fleet) => (
          <Grid item xs={12} md={6} key={fleet.id}>
            <Card>
              <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="h6">Frota {fleet.fleetNumber}</Typography>
                  <Chip label={fleet.status} color={fleet.status === 'Ativo' ? 'success' : 'default'} />
                </Stack>
                <Typography color="text.secondary">Tipo: {fleet.type}</Typography>
                <Typography color="text.secondary">Frente: {fleet.serviceFront}</Typography>
                <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
                  <Button variant="outlined" onClick={() => setDraft(fleet)}>Editar</Button>
                  <Button color="error" variant="outlined" onClick={() => onDeleteFleet(fleet.id)}>Excluir</Button>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
      <Typography sx={{ mt: 3 }} color="text.secondary">Frotas ativas disponíveis no checklist: {activeFleets.length}</Typography>
    </Box>
  );
};

export default EquipmentPage;
