import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { Gift, LogOut, Menu, ShoppingBag, User, X } from 'lucide-react';
import Button from './Button';
import { BRAND } from '../config/brand';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/secret-santa', label: 'Secret Santa' },
  { to: '/wishlist', label: 'Wishlist' },
  { to: '/shop', label: 'Gift Shop' },
  { to: '/party-hub', label: 'Party Hub' },
  { to: '/gift-assistant', label: 'AI Gifts' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAuthenticated, signOut } = useAuth();
  const navigate = useNavigate();

  const closeMenu = () => setMobileOpen(false);

  async function handleLogout() {
    await signOut();
    closeMenu();
    navigate('/');
  }

  return (
    <header className="navbar">
      <div className="festive-lights" aria-hidden="true" />
      <div className="container navbar-inner">
        <Link to="/" className="brand-link" onClick={closeMenu}>
          <span className="brand-mark" aria-hidden="true">
            <Gift size={20} />
          </span>
          <span className="brand-text">
            <span className="brand-name">{BRAND.name}</span>
            <span className="brand-sub">{BRAND.shortTag}</span>
          </span>
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="nav-actions">
          {isAuthenticated ? (
            <>
              <Link to="/profile" className="nav-user-pill">
                <User size={15} />
                <span>{user.name.split(' ')[0]}</span>
              </Link>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut size={15} />
                Log out
              </Button>
            </>
          ) : (
            <>
              <Button to="/login" variant="ghost" size="sm">
                Log in
              </Button>
              <Button to="/signup" variant="gold" size="sm">
                Sign up
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <div className={`mobile-drawer ${mobileOpen ? 'open' : ''}`}>
        <div className="mobile-drawer-links">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={closeMenu}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              {item.to === '/shop' && <ShoppingBag size={14} style={{ marginRight: '0.4rem', verticalAlign: 'text-bottom' }} />}
              {item.label}
            </NavLink>
          ))}
        </div>
        <div className="mobile-drawer-actions">
          {isAuthenticated ? (
            <>
              <Button to="/profile" variant="outline" size="sm" onClick={closeMenu}>
                <User size={15} />
                {user.name}
              </Button>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut size={15} />
                Log out
              </Button>
            </>
          ) : (
            <>
              <Button to="/login" variant="outline" size="sm" onClick={closeMenu}>
                Log in
              </Button>
              <Button to="/signup" variant="gold" size="sm" onClick={closeMenu}>
                Sign up
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
