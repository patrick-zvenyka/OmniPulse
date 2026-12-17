import { Activity, BedDouble, ClipboardCheck, GraduationCap } from 'lucide-react';
import { EndpointSideBar, type EndpointNavItem } from '../../components/EndpointShell';

const NAV_ITEMS: EndpointNavItem[] = [
  { to: '/dashboard/student-nurse', label: 'Rotation Dashboard', icon: GraduationCap },
  { to: '/dashboard/student-nurse#triage', label: 'Triage Queue', icon: ClipboardCheck },
  { to: '/dashboard/student-nurse#vitals', label: 'Supervised Vitals', icon: Activity },
  { to: '/dashboard/student-nurse#beds', label: 'Ward Beds', icon: BedDouble },
];

export function SideBar() {
  return <EndpointSideBar portalLabel="Student Nurse Portal" navItems={NAV_ITEMS} />;
}

