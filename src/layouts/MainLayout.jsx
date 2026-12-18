import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { AppWinterWatermark } from '../components/FestiveArt';

export default function MainLayout() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-main">
        <AppWinterWatermark />
        <div className="app-content-layer">
          <Outlet />
        </div>
      </main>
      <Footer />
    </div>
  );
}
