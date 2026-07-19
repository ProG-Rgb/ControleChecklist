import { useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes, Link, useLocation } from 'react-router-dom';
import {
  AppBar,
  Box,
  CssBaseline,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import BuildRoundedIcon from '@mui/icons-material/BuildRounded';
import FactCheckRoundedIcon from '@mui/icons-material/FactCheckRounded';
import HistoryRoundedIcon from '@mui/icons-material/HistoryRounded';
import ReportProblemRoundedIcon from '@mui/icons-material/ReportProblemRounded';
import AssessmentRoundedIcon from '@mui/icons-material/AssessmentRounded';
import SettingsRoundedIcon from '@mui/icons-material/SettingsRounded';
import type { Category, ChecklistItem, ChecklistRecord, Fleet, NonConformity, ServiceFront, Shift, WhatsAppReport } from './types';
import { storageService } from './services/storage';
import DashboardPage from './pages/DashboardPage';
import EquipmentPage from './pages/EquipmentPage';
import NewChecklistPage from './pages/NewChecklistPage';
import HistoryPage from './pages/HistoryPage';
import NonConformitiesPage from './pages/NonConformitiesPage';
import ReportsPage from './pages/ReportsPage';
import SettingsPage from './pages/SettingsPage';

const drawerWidth = 240;

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: <DashboardRoundedIcon /> },
  { path: '/equipamentos', label: 'Equipamentos', icon: <BuildRoundedIcon /> },
  { path: '/novo-checklist', label: 'Novo Checklist', icon: <FactCheckRoundedIcon /> },
  { path: '/historico', label: 'Histórico', icon: <HistoryRoundedIcon /> },
  { path: '/nao-conformidades', label: 'Não Conformidades', icon: <ReportProblemRoundedIcon /> },
  { path: '/relatorios', label: 'Relatórios', icon: <AssessmentRoundedIcon /> },
  { path: '/configuracoes', label: 'Configurações', icon: <SettingsRoundedIcon /> },
];

function App() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [fleets, setFleets] = useState<Fleet[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [checklists, setChecklists] = useState<ChecklistRecord[]>([]);
  const [nonConformities, setNonConformities] = useState<NonConformity[]>([]);
  const [lastSavedChecklist, setLastSavedChecklist] = useState<ChecklistRecord | null>(null);
  const [activeFleetId, setActiveFleetId] = useState<string>('');

  useEffect(() => {
    storageService.init();
    const storedFleets = storageService.getFleets();
    const storedCategories = storageService.getCategories();
    const storedItems = storageService.getItems();
    const storedChecklists = storageService.getChecklists();
    const storedNonConformities = storageService.getNonConformities();

    setFleets(storedFleets);
    setCategories(storedCategories);
    setItems(storedItems);
    setChecklists(storedChecklists);
    setNonConformities(storedNonConformities);
    setActiveFleetId(storedFleets.find((fleet) => fleet.status === 'Ativo')?.id ?? '');
  }, []);

  const activeFleets = useMemo(() => fleets.filter((fleet) => fleet.status === 'Ativo'), [fleets]);

  const refreshData = () => {
    setFleets(storageService.getFleets());
    setCategories(storageService.getCategories());
    setItems(storageService.getItems());
    setChecklists(storageService.getChecklists());
    setNonConformities(storageService.getNonConformities());
  };

  const handleSaveFleet = (fleet: Fleet) => {
    const normalized = fleet.fleetNumber.trim().toUpperCase();
    const duplicate = fleets.some((item) => item.id !== fleet.id && item.fleetNumber.trim().toUpperCase() === normalized);
    if (duplicate) {
      return;
    }

    const next = [...fleets.filter((item) => item.id !== fleet.id), { ...fleet, fleetNumber: normalized }];
    next.sort((a, b) => a.fleetNumber.localeCompare(b.fleetNumber));
    storageService.saveFleets(next);
    setFleets(next);
  };

  const handleDeleteFleet = (id: string) => {
    const next = fleets.filter((fleet) => fleet.id !== id);
    storageService.saveFleets(next);
    setFleets(next);
  };

  const handleSaveCategory = (category: Category) => {
    const next = [...categories.filter((item) => item.id !== category.id), category];
    storageService.saveCategories(next);
    setCategories(next);
  };

  const handleDeleteCategory = (id: string) => {
    const next = categories.filter((category) => category.id !== id);
    storageService.saveCategories(next);
    setCategories(next);
  };

  const handleSaveItem = (item: ChecklistItem) => {
    const next = [...items.filter((entry) => entry.id !== item.id), item];
    storageService.saveItems(next);
    setItems(next);
  };

  const handleSaveChecklist = (record: ChecklistRecord) => {
    const savedChecklist = storageService.saveChecklistIfNotDuplicate(record);
    if (savedChecklist) {
      setLastSavedChecklist(savedChecklist);
      const updated = [...checklists, savedChecklist];
      setChecklists(updated);
      refreshData();
    }
  };

  const handleSaveNonConformity = (entry: NonConformity) => {
    const saved = storageService.saveNonConformityIfNotDuplicate(entry);
    if (saved) {
      const updated = [...nonConformities, saved];
      setNonConformities(updated);
      refreshData();
    }
  };

  const handleSaveWhatsAppReport = (report: WhatsAppReport) => {
    const saved = storageService.saveWhatsAppReport(report);
    setLastSavedChecklist(null);
    return saved;
  };

  const handleDeleteChecklist = (id: string) => {
    storageService.deleteChecklist(id);
    const next = checklists.filter((checklist) => checklist.id !== id);
    setChecklists(next);
  };

  const drawer = (
    <Box sx={{ width: drawerWidth, height: '100%' }}>
      <Toolbar>
        <Typography variant="h6">Checklist Agrícola</Typography>
      </Toolbar>
      <List>
        {navItems.map((item) => (
          <ListItemButton
            key={item.path}
            component={Link}
            to={item.path}
            selected={location.pathname === item.path}
            onClick={() => setMobileOpen(false)}
          >
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} />
          </ListItemButton>
        ))}
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f5f7fb' }}>
      <CssBaseline />
      <AppBar position="fixed" sx={{ zIndex: theme.zIndex.drawer + 1 }}>
        <Toolbar>
          <IconButton color="inherit" edge="start" onClick={() => setMobileOpen(!mobileOpen)} sx={{ mr: 2, display: { md: 'none' } }}>
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Sistema de Checklist Agrícola
          </Typography>
        </Toolbar>
      </AppBar>
      <Box component="nav" sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}>
        <Drawer
          variant={isMobile ? 'temporary' : 'permanent'}
          open={isMobile ? mobileOpen : true}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: drawerWidth,
              mt: { xs: 0, md: '64px' },
            },
          }}
        >
          {drawer}
        </Drawer>
      </Box>
      <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, md: 3 }, mt: { xs: 8, md: 8 } }}>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage checklists={checklists} fleets={fleets} nonConformities={nonConformities} items={items} categories={categories} />} />
          <Route path="/equipamentos" element={<EquipmentPage fleets={fleets} onSaveFleet={handleSaveFleet} onDeleteFleet={handleDeleteFleet} />} />
          <Route path="/novo-checklist" element={<NewChecklistPage fleets={activeFleets} items={items} categories={categories} allChecklists={checklists} onSaveChecklist={handleSaveChecklist} onSaveNonConformity={handleSaveNonConformity} onSaveWhatsAppReport={handleSaveWhatsAppReport} lastSavedChecklist={lastSavedChecklist} nonConformities={nonConformities} />} />
          <Route path="/historico" element={<HistoryPage checklists={checklists} onDeleteChecklist={handleDeleteChecklist} />} />
          <Route path="/nao-conformidades" element={<NonConformitiesPage nonConformities={nonConformities} />} />
          <Route path="/relatorios" element={<ReportsPage checklists={checklists} nonConformities={nonConformities} />} />
          <Route path="/configuracoes" element={<SettingsPage categories={categories} />} />
        </Routes>
      </Box>
    </Box>
  );
}

export default App;
