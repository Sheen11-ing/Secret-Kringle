import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import WinterAtmosphere from '../components/WinterAtmosphere';
import FlyingSanta from '../components/FlyingSanta';
import PageTransition from '../components/PageTransition';

export default function MainLayout() {
  return (
    <div className="app-shell">
      <WinterAtmosphere />
      <FlyingSanta />
      <Navbar />
      <main className="app-main">
        <div className="app-content-layer">
          <PageTransition>
            <Outlet />
          </PageTransition>
        </div>
      </main>
      <Footer />
    </div>
  );
}
