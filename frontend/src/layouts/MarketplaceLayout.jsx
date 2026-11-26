import { Outlet } from 'react-router-dom';
import SiteFooter from '../components/navigation/SiteFooter.jsx';
import SiteHeader from '../components/navigation/SiteHeader.jsx';

export default function MarketplaceLayout() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main>
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  );
}
