import { Outlet } from 'react-router-dom';
import { EndpointLayoutFrame } from '../../components/EndpointShell';
import { Footer } from './Footer';
import { SideBar } from './SideBar';
import { Topbar } from './Topbar';

export function Layout() {
  return (
    <EndpointLayoutFrame sidebar={<SideBar />} topbar={<Topbar />} footer={<Footer />}>
      <Outlet />
    </EndpointLayoutFrame>
  );
}

