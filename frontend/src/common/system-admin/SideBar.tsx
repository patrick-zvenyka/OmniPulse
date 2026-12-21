import { FileSearch, KeyRound, ShieldAlert, ShieldCheck, Users } from 'lucide-react';
import { EndpointSideBar, type EndpointNavItem } from '../../components/EndpointShell';

const NAV_ITEMS: EndpointNavItem[] = [
  { to: '/dashboard/system-admin', label: 'Dashboard', icon: ShieldCheck, end: true },
  { to: '/dashboard/system-admin/roles', label: 'RBAC Roles', icon: KeyRound },
  { to: '/dashboard/system-admin/staff', label: 'Staff Accounts', icon: Users },
  { to: '/dashboard/system-admin/break-glass', label: 'Break-Glass Review', icon: ShieldAlert },
  { to: '/dashboard/system-admin/audit-logs', label: 'Audit Logs', icon: FileSearch },
];

export function SideBar() {
  return <EndpointSideBar portalLabel="System Admin Portal" navItems={NAV_ITEMS} />;
}
