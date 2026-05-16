import {
  Building2,
  Bell,
  Boxes,
  Car,
  ClipboardList,
  FileWarning,
  Home,
  LayoutDashboard,
  MessageSquareWarning,
  Package,
  ParkingSquare,
  ShieldCheck,
  Users,
  UserCog,
} from 'lucide-react';
import { Rol } from '@conjuntos/shared';

export interface NavItem {
  label: string;
  to: string;
  icon: typeof Home;
  roles: Rol[];
  group: 'General' | 'Operación' | 'Comunicación' | 'Sistema';
}

export const NAV_ITEMS: NavItem[] = [
  // Superadmin
  {
    label: 'Dashboard',
    to: '/app',
    icon: LayoutDashboard,
    roles: [Rol.SUPERADMIN, Rol.ADMIN],
    group: 'General',
  },
  {
    label: 'Conjuntos',
    to: '/app/conjuntos',
    icon: Building2,
    roles: [Rol.SUPERADMIN],
    group: 'General',
  },
  {
    label: 'Administradores',
    to: '/app/administradores',
    icon: UserCog,
    roles: [Rol.SUPERADMIN],
    group: 'General',
  },
  // Administrador — estructura del conjunto
  {
    label: 'Torres',
    to: '/app/torres',
    icon: Building2,
    roles: [Rol.ADMIN],
    group: 'General',
  },
  {
    label: 'Apartamentos',
    to: '/app/apartamentos',
    icon: Home,
    roles: [Rol.ADMIN],
    group: 'General',
  },
  {
    label: 'Propietarios',
    to: '/app/propietarios',
    icon: Users,
    roles: [Rol.ADMIN],
    group: 'General',
  },
  {
    label: 'Inquilinos',
    to: '/app/inquilinos',
    icon: Users,
    roles: [Rol.ADMIN],
    group: 'General',
  },
  // Operación
  {
    label: 'Visitas',
    to: '/app/visitas',
    icon: ClipboardList,
    roles: [Rol.ADMIN],
    group: 'Operación',
  },
  {
    label: 'Vehículos',
    to: '/app/vehiculos',
    icon: Car,
    roles: [Rol.ADMIN],
    group: 'Operación',
  },
  {
    label: 'Parqueaderos',
    to: '/app/parqueaderos',
    icon: ParkingSquare,
    roles: [Rol.ADMIN],
    group: 'Operación',
  },
  {
    label: 'Paquetería',
    to: '/app/paqueteria',
    icon: Package,
    roles: [Rol.ADMIN],
    group: 'Operación',
  },
  {
    label: 'Vigilantes',
    to: '/app/vigilantes',
    icon: ShieldCheck,
    roles: [Rol.ADMIN],
    group: 'Operación',
  },
  // Comunicación
  {
    label: 'Comunicados',
    to: '/app/comunicados',
    icon: Bell,
    roles: [Rol.ADMIN],
    group: 'Comunicación',
  },
  {
    label: 'PQRS',
    to: '/app/pqrs',
    icon: MessageSquareWarning,
    roles: [Rol.ADMIN],
    group: 'Comunicación',
  },
  {
    label: 'Bitácora de incidentes',
    to: '/app/incidentes',
    icon: FileWarning,
    roles: [Rol.ADMIN],
    group: 'Comunicación',
  },
  // Sistema
  {
    label: 'Logs de acciones',
    to: '/app/logs',
    icon: Boxes,
    roles: [Rol.SUPERADMIN, Rol.ADMIN],
    group: 'Sistema',
  },
];
