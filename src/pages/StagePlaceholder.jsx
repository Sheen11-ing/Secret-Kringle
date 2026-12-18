import { Hammer } from 'lucide-react';
import Button from '../components/Button';

export default function StagePlaceholder({ title, stage, description }) {
  return (
    <section className="placeholder-wrap">
      <div className="container">
        <div className="card placeholder-card">
          <span className="pill pill-gold" style={{ marginBottom: '1rem' }}>
            <Hammer size={14} />
            <span>Coming in {stage}</span>
          </span>
          <h1>{title}</h1>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.75rem' }}>
            {description}
          </p>
          <Button to="/" variant="primary">
            Back to Home
          </Button>
        </div>
      </div>
    </section>
  );
}
