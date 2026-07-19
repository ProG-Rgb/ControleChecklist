export type ServiceFront = '4001' | '4002' | '4003';

export type FleetType = 'Colhedora' | 'Trator';
export type FleetStatus = 'Ativo' | 'Inativo';
export type Shift = 'Manhã' | 'Tarde' | 'Noite';
export type ChecklistStatus = 'CONFORME' | 'NÃO CONFORME';
export type NonConformityPriority = 'Baixa' | 'Média' | 'Alta';
export type NonConformityStatus = 'Pendente' | 'O.S. Aberta' | 'Em Manutenção' | 'Concluída';

export interface Fleet {
  id: string;
  fleetNumber: string;
  type: FleetType;
  serviceFront: ServiceFront;
  status: FleetStatus;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  active: boolean;
}

export interface ChecklistItem {
  id: string;
  categoryId: string;
  name: string;
  active: boolean;
}

export interface ChecklistRecord {
  id: string;
  date: string;
  time: string;
  shift: Shift;
  fleetId: string;
  fleetNumber: string;
  fleetType: FleetType;
  serviceFront: ServiceFront;
  items: Array<{
    itemId: string;
    itemName: string;
    categoryId: string;
    categoryName: string;
    status: ChecklistStatus;
    defectDescription?: string;
    observation?: string;
    priority?: NonConformityPriority;
    nonConformityId?: string;
  }>;
  createdAt: string;
}

export interface NonConformity {
  id: string;
  checklistId: string;
  date: string;
  time: string;
  shift: Shift;
  serviceFront: ServiceFront;
  fleetId: string;
  fleetNumber: string;
  fleetType: FleetType;
  category: string;
  item?: string;
  defect: string;
  observation?: string;
  priority: NonConformityPriority;
  gatecOs?: string;
  status: NonConformityStatus;
  createdAt: string;
}

export interface WhatsAppReport {
  id: string;
  checklistId: string;
  text: string;
  createdAt: string;
}

export interface DashboardFilters {
  period?: string;
  startDate?: string;
  endDate?: string;
  serviceFront?: ServiceFront;
  fleetId?: string;
  fleetType?: FleetType;
  shift?: Shift;
}
