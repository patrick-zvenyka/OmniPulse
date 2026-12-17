import { Activity, ClipboardPlus, GitPullRequest, Pill, Stethoscope } from 'lucide-react';
import { EndpointSideBar, type EndpointNavItem } from '../../components/EndpointShell';

const NAV_ITEMS: EndpointNavItem[] = [
  { to: '/dashboard/doctor', label: 'Clinical Dashboard', icon: Stethoscope },
  { to: '/dashboard/doctor#encounters', label: 'Active Encounters', icon: Activity },
  { to: '/dashboard/doctor#diagnoses', label: 'Diagnoses (ICD-11)', icon: ClipboardPlus },
  { to: '/dashboard/doctor#prescriptions', label: 'Prescriptions', icon: Pill },
  { to: '/dashboard/doctor#referrals', label: 'Referrals', icon: GitPullRequest },
];

export function SideBar() {
  return <EndpointSideBar portalLabel="Doctor Portal" navItems={NAV_ITEMS} />;
}

