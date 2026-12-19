import {
  CheckCircle2,
  Gift,
  HeartHandshake,
  Lock,
  PartyPopper,
  ShoppingBag,
  Snowflake,
  Sparkles,
  TreePine,
  Users,
} from 'lucide-react';
import Button from '../components/Button';
import GiftBox3D from '../components/GiftBox3D';
import { BRAND } from '../config/brand';

const STEPS = [
  {
    number: '1',
    title: 'Create or Join a Group',
    description:
      'Set your gift budget, exchange date, and share one private invite code with friends or family anywhere in the world.',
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
      'Explore your match’s wishlist, consult Santa’s AI Gift Assistant, browse curated gift filters, and join the Party Hub.',
  },
];

const HIGHLIGHTS = [
  {
    title: 'Private Secret Santa Matching',
    description:
      'Valid 1-to-1 assignments with custom exclusion rules. Matches remain strictly private—zero spoilers, even for organizers.',
    icon: Lock,
    tone: 'forest',
  },
  {
    title: 'Curated Gift Wishlists',
    description:
      'Share gift ideas, links, estimated prices, and preferences—and discover matching gifts for your assigned recipient.',
    icon: Gift,
    tone: 'red',
  },
  {
    title: "Santa's AI Gift Assistant",
    description:
      'Enter recipient hobbies and your group budget to uncover 3–5 tailored gift recommendations in seconds.',
    icon: Sparkles,
    tone: 'gold',
  },
  {
    title: 'Virtual Christmas Party Hub',
    description:
      'Celebrate across cities with a potluck planner, holiday trivia quiz, photo gallery, shared media room, and anonymous wall.',
    icon: PartyPopper,
    tone: 'forest',
  },
];

const INTERACTIVE_GIFTS = [
  {
    title: 'Secret Santa Draw',
    subtitle: 'Set exclusions and privately unwrap who you are gifting to.',
    to: '/secret-santa',
    tone: 'emerald',
    ctaLabel: 'Reveal Draw',
  },
  {
    title: 'Personal Wishlist',
    subtitle: 'Save gift links, budget notes, and favorite styles.',
    to: '/wishlist',
    tone: 'crimson',
    ctaLabel: 'Open Wishlist',
  },
  {
    title: 'AI Gift Assistant',
    subtitle: 'Smart, budget-aware ideas tailored to your match.',
    to: '/gift-assistant',
    tone: 'gold',
    ctaLabel: 'Get Ideas',
  },
  {
    title: 'Holiday Gift Shop',
    subtitle: 'Filter gift categories by budget for your recipient.',
    to: '/shop',
    tone: 'navy',
    ctaLabel: 'Browse Shop',
  },
];

export default function Landing() {
  return (
    <>
      <section className="hero-section">
        <div className="container hero-grid">
          <div>
            <div className="hanging-sign-wrap">
              <div className="hanging-cords" aria-hidden="true">
                <span className="hanging-cord" />
                <span className="hanging-cord" />
              </div>
              <div className="hanging-sign">
                <Snowflake size={20} color="#d6b56d" />
                <div>
                  <div className="hanging-sign-title">{BRAND.name}</div>
                  <div className="hanging-sign-sub">{BRAND.shortTag}</div>
                </div>
              </div>
            </div>

            <h1 className="hero-title">
              One Christmas. One Group. <span>A Whole Lot of Surprises.</span>
            </h1>

            <p className="hero-subtitle">
              Celebrate together even when miles apart. Organize your Secret Santa draw, set
              exclusions, share wishlists, discover thoughtful gifts, and host a midnight-cozy
              virtual Christmas party in one place.
            </p>

            <div className="hero-cta-group">
              <Button to="/create-group" variant="gold" size="lg">
                <Gift size={18} />
                Create a Group
              </Button>
              <Button to="/join-group" variant="outline" size="lg">
                <Users size={18} />
                Join a Group
              </Button>
              <Button to="/shop" variant="ghost" size="lg">
                <ShoppingBag size={18} />
                Explore Gift Shop
              </Button>
            </div>

            <div className="hero-trust-row">
              <span className="hero-trust-item">
                <CheckCircle2 size={16} color="#8fcbeb" />
                Private single-user match reveal
              </span>
              <span className="hero-trust-item">
                <CheckCircle2 size={16} color="#8fcbeb" />
                Smart exclusion rules
              </span>
              <span className="hero-trust-item">
                <CheckCircle2 size={16} color="#8fcbeb" />
                Built for distant friends &amp; family
              </span>
            </div>
          </div>

          <aside className="hero-preview" aria-label="Sample Secret Kringle group preview">
            <div className="hero-preview-header">
              <div>
                <div className="hero-preview-title">Winter Wonderland Crew</div>
                <small style={{ color: 'var(--text-muted)' }}>
                  Exchange Preview • Dec 25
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
              <HeartHandshake size={28} color="#ebd293" />
            </div>

            <div className="preview-checklist">
              <div className="preview-check-item">
                <CheckCircle2 size={16} color="#d6b56d" />
                <span>3 wishlist items added under $30</span>
              </div>
              <div className="preview-check-item">
                <CheckCircle2 size={16} color="#d6b56d" />
                <span>Partner exclusions respected automatically</span>
              </div>
              <div className="preview-check-item">
                <CheckCircle2 size={16} color="#d6b56d" />
                <span>Potluck, trivia quiz &amp; gift finder ready</span>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section className="gifts-3d-section">
        <div className="container">
          <div className="section-header" style={{ marginBottom: '2rem' }}>
            <span className="pill pill-gold">Interactive 3D Experience</span>
            <h2>Unwrap a Secret Kringle Feature</h2>
            <p>
              Hover to tilt each 3D gift box or click to open its ribbon and jump straight into your
              celebration.
            </p>
          </div>

          <div className="gifts-3d-grid">
            {INTERACTIVE_GIFTS.map((gift) => (
              <GiftBox3D key={gift.title} {...gift} />
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <span className="pill pill-forest">How It Works</span>
            <h2>From Invite Code to Unwrapping in Three Steps</h2>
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
                <p style={{ color: 'var(--text-muted)', margin: 0 }}>{step.description}</p>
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
