import {
  CheckCircle2,
  Gift,
  HeartHandshake,
  Lock,
  PartyPopper,
  Snowflake,
  Sparkles,
  TreePine,
  Users,
} from 'lucide-react';
import Button from '../components/Button';
import { ChristmasTreeArt, ReindeerArt, SantaArt } from '../components/FestiveArt';
import { BRAND } from '../config/brand';

const STEPS = [
  {
    number: '1',
    title: 'Create or Join a Group',
    description:
      'Set your gift budget, exchange date, and share one simple invite code with family or friends anywhere in the world.',
  },
  {
    number: '2',
    title: 'Set Exclusions & Draw Privately',
    description:
      'Add partner or sibling exclusions so nobody gets paired awkwardly. Each person only ever sees their own match.',
  },
  {
    number: '3',
    title: 'Pick Gifts & Celebrate Together',
    description:
      'Browse your match’s wishlist, ask Santa’s AI Gift Assistant for ideas, and join the virtual Christmas Party Hub.',
  },
];

const HIGHLIGHTS = [
  {
    title: 'Private Secret Santa Matching',
    description:
      'Valid 1-to-1 assignments with custom exclusion rules. Assignments stay strictly private—no spoilers, even for organizers.',
    icon: Lock,
    tone: 'forest',
  },
  {
    title: 'Personal Gift Wishlists',
    description:
      'Share gift ideas, links, estimated prices, and preferences so your Secret Santa finds something you genuinely love.',
    icon: Gift,
    tone: 'red',
  },
  {
    title: "Santa's AI Gift Assistant",
    description:
      'Stuck on what to buy? Enter hobbies and your group budget to get 3–5 tailored gift recommendations in seconds.',
    icon: Sparkles,
    tone: 'gold',
  },
  {
    title: 'Virtual Christmas Party Hub',
    description:
      'Keep the holiday spirit alive across cities with a potluck planner, Christmas quiz, photo challenge, and anonymous wall.',
    icon: PartyPopper,
    tone: 'forest',
  },
];

export default function Landing() {
  return (
    <>
      <section className="hero-section">
        <div className="container hero-grid">
          <div>
            <span className="pill pill-gold">
              <Snowflake size={15} />
              <span>{BRAND.name} • Virtual Christmas Exchange</span>
            </span>

            <h1 className="hero-title">
              One Christmas. One Group. <span>A Whole Lot of Surprises.</span>
            </h1>

            <p className="hero-subtitle">
              Celebrate together even when miles apart. Organize your Secret Santa draw, set
              exclusions, share wishlists, get gift ideas, and host a cozy virtual Christmas party
              all in one place.
            </p>

            <div className="hero-cta-group">
              <Button to="/create-group" variant="primary" size="lg">
                <Gift size={18} />
                Create a Group
              </Button>
              <Button to="/join-group" variant="outline" size="lg">
                <Users size={18} />
                Join a Group
              </Button>
            </div>

            <div className="hero-trust-row">
              <span className="hero-trust-item">
                <CheckCircle2 size={16} color="#1b4332" />
                Private single-user match reveal
              </span>
              <span className="hero-trust-item">
                <CheckCircle2 size={16} color="#1b4332" />
                Smart exclusion rules
              </span>
              <span className="hero-trust-item">
                <CheckCircle2 size={16} color="#1b4332" />
                Built for distant friends &amp; family
              </span>
            </div>

            <div className="hero-characters-strip" aria-hidden="true">
              <ChristmasTreeArt size={56} />
              <ReindeerArt size={56} />
              <SantaArt size={56} />
            </div>
          </div>

          <aside className="hero-preview" aria-label="Sample Secret Kringle group preview">
            <div className="hero-preview-header">
              <div>
                <div className="hero-preview-title">Winter Wonderland Crew</div>
                <small style={{ color: 'var(--color-text-muted)' }}>
                  Sample Exchange • Dec 25
                </small>
              </div>
              <span className="pill pill-red">
                <TreePine size={14} />
                Draw Complete
              </span>
            </div>

            <div className="hero-preview-stats">
              <div className="stat-tile">
                <span className="stat-value">$30</span>
                <span className="stat-label">Budget</span>
              </div>
              <div className="stat-tile">
                <span className="stat-value">8</span>
                <span className="stat-label">Friends</span>
              </div>
              <div className="stat-tile">
                <span className="stat-value">7 Days</span>
                <span className="stat-label">To Exchange</span>
              </div>
            </div>

            <div className="match-banner">
              <div>
                <div className="match-banner-label">Your Private Match</div>
                <div className="match-banner-name">Maya Lin • Seattle</div>
              </div>
              <HeartHandshake size={28} color="#d4af37" />
            </div>

            <div className="preview-checklist">
              <div className="preview-check-item">
                <CheckCircle2 size={16} color="#1b4332" />
                <span>3 wishlist items added under $30</span>
              </div>
              <div className="preview-check-item">
                <CheckCircle2 size={16} color="#1b4332" />
                <span>Partner exclusions respected automatically</span>
              </div>
              <div className="preview-check-item">
                <CheckCircle2 size={16} color="#1b4332" />
                <span>Potluck, trivia quiz &amp; photo wall ready</span>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <span className="pill pill-forest">How It Works</span>
            <h2>From Invite Code to Unwrapping in Three Easy Steps</h2>
            <p>
              No spreadsheets, no accidental spoilers, and no messy group chats trying to remember
              who drew whom.
            </p>
          </div>

          <div className="steps-grid">
            {STEPS.map((step) => (
              <article key={step.number} className="card card-interactive">
                <div className="step-number">{step.number}</div>
                <h3>{step.title}</h3>
                <p style={{ color: 'var(--color-text-muted)', margin: 0 }}>{step.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="pill pill-red">Platform Highlights</span>
            <h2>Everything You Need for a Long-Distance Christmas</h2>
            <p>
              Designed around privacy-first Secret Santa matching, thoughtful gifting, and shared
              holiday traditions.
            </p>
          </div>

          <div className="features-grid">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.title} className="card card-interactive feature-card">
                  <div className={`feature-icon ${item.tone}`}>
                    <Icon size={22} />
                  </div>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="cta-band">
            <div className="cta-characters-row" aria-hidden="true">
              <ChristmasTreeArt size={64} />
              <SantaArt size={68} />
              <ReindeerArt size={64} />
            </div>
            <h2>Ready to Sort Your Secret Santa?</h2>
            <p>
              Start a festive group in under a minute, invite your friends or family, and let{' '}
              {BRAND.name} handle the rest.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.9rem', flexWrap: 'wrap' }}>
              <Button to="/create-group" variant="gold" size="lg">
                Create a Group
              </Button>
              <Button to="/dashboard" variant="outline" size="lg">
                Explore Dashboard
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
