import type { LucideIcon } from 'lucide-react';
import {
  Boxes,
  FileText,
  History,
  LayoutDashboard,
  LineChart,
  PackageCheck,
  PackageSearch,
  QrCode,
  ReceiptText,
  ScanLine,
  Settings,
  ShoppingCart,
  Tag,
  Truck,
  Users,
  Wrench,
} from 'lucide-react';

export type NavGroup = 'Workspace' | 'Admin';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  group: NavGroup;
  description: string;
}

export const navItems: NavItem[] = [
  { to: '/app', label: 'My work', icon: LayoutDashboard, group: 'Workspace', description: 'Your role-based queue and priorities' },
  { to: '/app/customers', label: 'Customers', icon: Users, group: 'Workspace', description: 'Customer records, contacts and history' },
  { to: '/app/quotations', label: 'Quotations', icon: FileText, group: 'Workspace', description: 'Quotes, versions and follow-ups' },
  { to: '/app/orders', label: 'Orders', icon: ShoppingCart, group: 'Workspace', description: 'Sales orders and fulfilment' },
  { to: '/app/billing', label: 'Billing', icon: ReceiptText, group: 'Workspace', description: 'Estimates, bills and thermal printing' },
  { to: '/app/service', label: 'Service', icon: Wrench, group: 'Workspace', description: 'Repair jobs, estimates and QC' },
  { to: '/app/inbound', label: 'Inbound', icon: PackageSearch, group: 'Workspace', description: 'Expected supplier shipments and ETAs' },
  { to: '/app/receiving', label: 'Receiving', icon: PackageCheck, group: 'Workspace', description: 'Goods receipt, damage and labels' },
  { to: '/app/inventory', label: 'Inventory', icon: Boxes, group: 'Workspace', description: 'Stock overview and movement ledger' },
  { to: '/app/labels', label: 'Labels', icon: Tag, group: 'Workspace', description: 'Label batches, print jobs and templates' },
  { to: '/app/scan', label: 'Scan to sell', icon: ScanLine, group: 'Workspace', description: 'Scan a unit code at the counter' },
  { to: '/app/units', label: 'Units', icon: QrCode, group: 'Workspace', description: 'Individual unit history and labels' },
  { to: '/app/dispatch', label: 'Dispatch', icon: Truck, group: 'Workspace', description: 'LR, tracking and proof of delivery' },
  { to: '/app/insights', label: 'Insights', icon: LineChart, group: 'Workspace', description: 'Analysis, charts and saved views' },
  { to: '/app/activity', label: 'Activity', icon: History, group: 'Workspace', description: 'Who did what, when and why' },
  { to: '/app/settings', label: 'Settings', icon: Settings, group: 'Admin', description: 'Workspace, roles, labels and integrations' },
];

export const segmentLabels: Record<string, string> = {
  app: 'Workspace',
  customers: 'Customers',
  quotations: 'Quotations',
  orders: 'Orders',
  billing: 'Billing',
  service: 'Service',
  inbound: 'Inbound',
  receiving: 'Receiving',
  inventory: 'Inventory',
  labels: 'Labels',
  scan: 'Scan to sell',
  units: 'Units',
  dispatch: 'Dispatch',
  insights: 'Insights',
  activity: 'Activity',
  settings: 'Settings',
};
