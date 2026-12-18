import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { BRAND } from '../config/brand';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <div className="footer-brand">
            <Sparkles size={18} color="#d4af37" />
            <span>{BRAND.name}</span>
          </div>
          <p className="footer-tagline">
            {BRAND.shortTag} — {BRAND.tagline}
          </p>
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
