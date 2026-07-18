import { Box, Card, CardContent, Grid, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { BarChart, Bar, CartesianGrid, LineChart, Line, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import type { Category, ChecklistRecord, DashboardFilters, Fleet, NonConformity, ChecklistItem, ServiceFront, Shift } from '../types';
import { formatDate } from '../utils/formatters';
import { serviceFronts } from '../data/seed';

interface DashboardPageProps {
  checklists: ChecklistRecord[];
  fleets: Fleet[];
  nonConformities: NonConformity[];
  items: ChecklistItem[];
  categories: Category[];
}

const DashboardPage = ({ checklists, fleets, nonConformities, items, categories }: DashboardPageProps) => {
  const [filters, setFilters] = useState<DashboardFilters>({});

  const filteredChecklists = checklists.filter((record) => {
    const matchesPeriod = !filters.period || record.date.includes(filters.period);
    const matchesFront = !filters.serviceFront || record.serviceFront === filters.serviceFront;
    const matchesFleet = !filters.fleetId || record.fleetId === filters.fleetId;
    const matchesType = !filters.fleetType || record.fleetType === filters.fleetType;
    const matchesShift = !filters.shift || record.shift === filters.shift;
    return matchesPeriod && matchesFront && matchesFleet && matchesType && matchesShift;
  });

  const filteredNonConformities = nonConformities.filter((entry) => {
    const matchesPeriod = !filters.period || entry.date.includes(filters.period);
    const matchesFront = !filters.serviceFront || entry.serviceFront === filters.serviceFront;
    const matchesFleet = !filters.fleetId || entry.fleetId === filters.fleetId;
    const matchesType = !filters.fleetType || entry.fleetType === filters.fleetType;
    const matchesShift = !filters.shift || entry.shift === filters.shift;
    return matchesPeriod && matchesFront && matchesFleet && matchesType && matchesShift;
  });

  const totalItems = filteredChecklists.reduce((sum, record) => sum + record.items.length, 0);
  const conformeItems = filteredChecklists.reduce((sum, record) => sum + record.items.filter((item) => item.status === 'CONFORME').length, 0);
  const nonConformeItems = totalItems - conformeItems;
  const compliancePercent = totalItems > 0 ? Math.round((conformeItems / totalItems) * 100) : 0;

  const fleetRanking = Object.values(
    filteredChecklists.reduce<Record<string, number>>((acc, record) => {
      acc[record.fleetNumber] = (acc[record.fleetNumber] || 0) + 1;
      return acc;
    }, {})
  ).sort((a, b) => b - a);

  const categoryRanking = Object.entries(
    filteredChecklists.reduce<Record<string, number>>((acc, record) => {
      record.items.forEach((item) => {
        const categoryName = item.categoryName || 'Geral';
        acc[categoryName] = (acc[categoryName] || 0) + 1;
      });
      return acc;
    }, {})
  ).sort((a, b) => b[1] - a[1]);

  const shiftData = ['Manhã', 'Tarde', 'Noite'].map((shift) => ({
    name: shift,
    value: filteredChecklists.filter((record) => record.shift === shift).length,
  }));

  const evolution = filteredChecklists.reduce<Record<string, number>>((acc, record) => {
    acc[record.date] = (acc[record.date] || 0) + 1;
    return acc;
  }, {});

  const evolutionData = Object.entries(evolution).map(([date, value]) => ({ name: formatDate(date), value }));

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>
      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Filtros
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} md={2}><TextField label="Período" value={filters.period ?? ''} onChange={(e) => setFilters({ ...filters, period: e.target.value })} fullWidth /></Grid>
          <Grid item xs={12} md={2}><TextField select label="Frente" value={filters.serviceFront ?? ''} onChange={(e) => setFilters({ ...filters, serviceFront: e.target.value as ServiceFront })} fullWidth><MenuItem value="">Todas</MenuItem>{serviceFronts.map((front) => <MenuItem key={front} value={front}>{front}</MenuItem>)}</TextField></Grid>
          <Grid item xs={12} md={2}><TextField select label="Frota" value={filters.fleetId ?? ''} onChange={(e) => setFilters({ ...filters, fleetId: e.target.value })} fullWidth><MenuItem value="">Todas</MenuItem>{fleets.map((fleet) => <MenuItem key={fleet.id} value={fleet.id}>{fleet.fleetNumber}</MenuItem>)}</TextField></Grid>
          <Grid item xs={12} md={2}><TextField select label="Tipo" value={filters.fleetType ?? ''} onChange={(e) => setFilters({ ...filters, fleetType: e.target.value as 'Colhedora' | 'Trator' })} fullWidth><MenuItem value="">Todos</MenuItem><MenuItem value="Colhedora">Colhedora</MenuItem><MenuItem value="Trator">Trator</MenuItem></TextField></Grid>
          <Grid item xs={12} md={2}><TextField select label="Turno" value={filters.shift ?? ''} onChange={(e) => setFilters({ ...filters, shift: e.target.value as Shift })} fullWidth><MenuItem value="">Todos</MenuItem><MenuItem value="Manhã">Manhã</MenuItem><MenuItem value="Tarde">Tarde</MenuItem><MenuItem value="Noite">Noite</MenuItem></TextField></Grid>
        </Grid>
      </Paper>
      <Grid container spacing={2}>
        {[
          { label: 'Total de Checklists', value: filteredChecklists.length },
          { label: 'Equipamentos Inspecionados', value: new Set(filteredChecklists.map((record) => record.fleetNumber)).size },
          { label: 'Itens Verificados', value: totalItems },
          { label: 'Itens Conforme', value: conformeItems },
          { label: 'Itens Não Conforme', value: nonConformeItems },
          { label: 'Percentual de Conformidade', value: `${compliancePercent}%` },
          { label: 'Não Conformidades', value: filteredNonConformities.length },
          { label: 'O.S.', value: filteredNonConformities.filter((entry) => entry.gatecOs).length },
        ].map((card) => (
          <Grid item xs={12} sm={6} md={3} key={card.label}><Card><CardContent><Typography color="text.secondary">{card.label}</Typography><Typography variant="h5">{card.value}</Typography></CardContent></Card></Grid>
        ))}
      </Grid>
      <Grid container spacing={2} sx={{ mt: 1 }}>
        <Grid item xs={12} md={6}><Card><CardContent><Typography variant="h6">Ranking por Frota</Typography><Stack spacing={1} sx={{ mt: 2 }}>{fleetRanking.slice(0, 5).map((value, index) => <Box key={index} display="flex" justifyContent="space-between"><span>Frota {index + 1}</span><strong>{value}</strong></Box>)}</Stack></CardContent></Card></Grid>
        <Grid item xs={12} md={6}><Card><CardContent><Typography variant="h6">Ranking por Categoria</Typography><Stack spacing={1} sx={{ mt: 2 }}>{categoryRanking.slice(0, 5).map(([name, value], index) => <Box key={name} display="flex" justifyContent="space-between"><span>{index + 1}. {name}</span><strong>{value}</strong></Box>)}</Stack></CardContent></Card></Grid>
      </Grid>
      <Grid container spacing={2} sx={{ mt: 1 }}>
        <Grid item xs={12} md={6}><Card><CardContent><Typography variant="h6">Comparativo por Turno</Typography><ResponsiveContainer width="100%" height={220}><BarChart data={shiftData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis /><Bar dataKey="value" fill="#1976d2" /></BarChart></ResponsiveContainer></CardContent></Card></Grid>
        <Grid item xs={12} md={6}><Card><CardContent><Typography variant="h6">Evolução diária</Typography><ResponsiveContainer width="100%" height={220}><LineChart data={evolutionData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis /><Line type="monotone" dataKey="value" stroke="#2e7d32" /></LineChart></ResponsiveContainer></CardContent></Card></Grid>
      </Grid>
    </Box>
  );
};

export default DashboardPage;
