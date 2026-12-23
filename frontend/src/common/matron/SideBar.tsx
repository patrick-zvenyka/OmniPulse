import { BedDouble, ClipboardList, UserCheck, Users } from 'lucide-react';
import { EndpointSideBar, type EndpointNavItem } from '../../components/EndpointShell';

const NAV_ITEMS: EndpointNavItem[] = [
  { to: '/dashboard/matron', label: 'Nursing Overview', icon: ClipboardList, end: true },
  { to: '/dashboard/matron/ward-beds', label: 'Ward Bed Board', icon: BedDouble },
  { to: '/dashboard/matron/nursing-staff', label: 'Nursing Staff', icon: Users },
  { to: '/dashboard/matron/admissions', label: 'Admissions', icon: UserCheck },
];

export function SideBar() {
  return <EndpointSideBar portalLabel="Matron Portal" navItems={NAV_ITEMS} />;
}
