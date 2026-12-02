// BIIL Property Management System Types

export type StatusColor = 'green' | 'yellow' | 'red';

export interface User {
  id: number;
  username: string;
  full_name: string;
  role: string;
  email?: string;
  phone?: string;
}

export interface Property {
  id: number;
  name: string;
  location: string;
  address?: string;
  property_type: string;
  total_units: number;
  occupied_units: number;
  occupancy_rate: number;
  manager_id?: number;
  manager_name?: string;
  status: StatusColor;
  notes?: string;
  created_at: string;
}

export interface Unit {
  id: number;
  property_id: number;
  unit_number: string;
  unit_type: string;
  bedrooms?: number;
  bathrooms?: number;
  size_sqm?: number;
  monthly_rent: number;
  status: 'vacant' | 'occupied' | 'maintenance';
  condition: 'excellent' | 'good' | 'fair' | 'poor';
  tenant_name?: string;
  tenant_phone?: string;
  payment_status?: string;
}

export interface Tenant {
  id: number;
  full_name: string;
  phone: string;
  email?: string;
  id_number?: string;
  unit_id?: number;
  unit_number?: string;
  property_id?: number;
  property_name?: string;
  property_location?: string;
  lease_start?: string;
  lease_end?: string;
  monthly_rent?: number;
  deposit_amount?: number;
  status: 'active' | 'terminated' | 'evicted';
  payment_status: 'current' | 'late' | 'defaulted';
  emergency_contact?: string;
  notes?: string;
  created_at: string;
}

export interface Issue {
  id: number;
  title: string;
  description: string;
  category: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: StatusColor;
  property_id?: number;
  property_name?: string;
  unit_id?: number;
  unit_number?: string;
  reported_by: number;
  reporter_name?: string;
  assigned_to?: number;
  assignee_name?: string;
  reported_date: string;
  due_date?: string;
  resolved_date?: string;
  resolution?: string;
  cost: number;
}

export interface BPRSession {
  id: number;
  session_date: string;
  week_number?: number;
  month?: string;
  year?: number;
  facilitator_id: number;
  facilitator_name?: string;
  attendees?: string;
  notes?: string;
  items?: BPRItem[];
  created_at: string;
}

export interface BPRItem {
  id: number;
  session_id: number;
  property_id?: number;
  property_name?: string;
  metric_name: string;
  target_value?: number;
  actual_value?: number;
  status: StatusColor;
  notes?: string;
  action_items?: string;
}

export interface Payment {
  id: number;
  tenant_id: number;
  unit_id: number;
  amount: number;
  payment_date: string;
  payment_method?: string;
  period_month?: string;
  period_year?: number;
  status: string;
  reference?: string;
  notes?: string;
}

export interface Expense {
  id: number;
  property_id?: number;
  unit_id?: number;
  category: string;
  amount: number;
  expense_date: string;
  vendor?: string;
  description?: string;
  receipt_number?: string;
  approved_by?: number;
  status: string;
}

export interface PortfolioMetrics {
  overview: {
    total_properties: number;
    total_units: number;
    occupied_units: number;
    active_tenants: number;
    overall_occupancy: number;
  };
  financial: {
    potential_monthly_revenue: number;
    actual_monthly_revenue: number;
    current_month_collected: number;
    current_month_expenses: number;
  };
  issues: {
    total_issues: number;
    red_issues: number;
    yellow_issues: number;
    resolved_issues: number;
    avg_resolution_days: number;
  };
}

export type Page =
  | 'dashboard'
  | 'properties'
  | 'tenants'
  | 'issues'
  | 'bpr'
  | 'metrics'
  | 'settings';
