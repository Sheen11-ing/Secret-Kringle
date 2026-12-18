import { Link } from 'react-router-dom';
import { ChristmasTreeArt, ReindeerArt } from './FestiveArt';
import { BRAND } from '../config/brand';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }} aria-hidden="true">
            <ChristmasTreeArt size={38} />
            <ReindeerArt size={38} />
          </div>
          <div>
            <div className="footer-brand">
              <span>{BRAND.name}</span>
            </div>
            <p className="footer-tagline">
              {BRAND.shortTag} — {BRAND.tagline}
            </p>
          </div>
        </div>

        <div className="footer-links">
          <Link to="/create-group">Create Group</Link>
          <Link to="/join-group">Join Group</Link>
          <Link to="/wishlist">Wishlist</Link>
          <Link to="/party-hub">Party Hub</Link>
          <Link to="/gift-assistant">AI Gift Assistant</Link>
        </div>
      </div>
    </footer>
  );
}
