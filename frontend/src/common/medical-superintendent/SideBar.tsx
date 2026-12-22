import { Building2, FileHeart, GitPullRequest, UserCog } from 'lucide-react';
import { EndpointSideBar, type EndpointNavItem } from '../../components/EndpointShell';

const NAV_ITEMS: EndpointNavItem[] = [
  { to: '/dashboard/medical-superintendent', label: 'Executive Overview', icon: UserCog, end: true },
  { to: '/dashboard/medical-superintendent/capacity', label: 'Hospital Capacity', icon: Building2 },
  { to: '/dashboard/medical-superintendent#referrals', label: 'Referrals', icon: GitPullRequest },
  { to: '/dashboard/medical-superintendent#mortality', label: 'Mortality Oversight', icon: FileHeart },
];

export function SideBar() {
  return <EndpointSideBar portalLabel="Medical Superintendent" navItems={NAV_ITEMS} />;
}
