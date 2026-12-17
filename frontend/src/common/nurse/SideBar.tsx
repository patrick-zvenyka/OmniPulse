import { Activity, BedDouble, HeartPulse, Users } from 'lucide-react';
import { EndpointSideBar, type EndpointNavItem } from '../../components/EndpointShell';

const NAV_ITEMS: EndpointNavItem[] = [
  { to: '/dashboard/nurse', label: 'Ward Dashboard', icon: HeartPulse },
  { to: '/dashboard/nurse#patients', label: 'Admitted Patients', icon: Users },
  { to: '/dashboard/nurse#vitals', label: 'Vital Signs', icon: Activity },
  { to: '/dashboard/nurse#beds', label: 'Bed Occupancy', icon: BedDouble },
];

export function SideBar() {
  return <EndpointSideBar portalLabel="Nurse Portal" navItems={NAV_ITEMS} />;
}

