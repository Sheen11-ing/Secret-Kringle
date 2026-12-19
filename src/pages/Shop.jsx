import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Filter,
  Gift,
  Heart,
  Info,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import Button from '../components/Button';

const GIFT_CATEGORIES = [
  { id: 'all', label: 'Christmas Gifts', subtitle: 'Curated seasonal essentials' },
  { id: 'her', label: 'Gifts for Her', subtitle: 'Cozy, creative & refined picks' },
  { id: 'him', label: 'Gifts for Him', subtitle: 'Practical, tech & outdoor favorites' },
  { id: 'tech', label: 'Tech Gifts', subtitle: 'Desk upgrades & compact gadgets' },
  { id: 'personalized', label: 'Personalized Gifts', subtitle: 'Custom keepsakes & monogrammed sets' },
  { id: 'budget', label: 'Budget Gifts', subtitle: 'Thoughtful finds under $25' },
  { id: 'secret-santa', label: 'Secret Santa Gifts', subtitle: 'Crowd-pleasing surprise ideas' },
  { id: 'trending', label: 'Trending Gifts', subtitle: 'Popular winter season picks' },
  { id: 'premium', label: 'Premium Gifts', subtitle: 'Elevated luxury gift boxes' },
];

export default function Shop() {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const initialBudget = searchParams.get('budget') || 'all';
  const recipientName = searchParams.get('recipient') || '';

  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [budgetFilter, setBudgetFilter] = useState(initialBudget);
  const [sortBy, setSortBy] = useState('featured');

  const activeCategoryObj =
    GIFT_CATEGORIES.find((cat) => cat.id === selectedCategory) || GIFT_CATEGORIES[0];

  const numericBudget = budgetFilter !== 'all' ? Number(budgetFilter) : null;
  const aiUrl = `/gift-assistant?interests=${encodeURIComponent(
    query || activeCategoryObj.label
  )}${numericBudget ? `&budget=${encodeURIComponent(numericBudget)}` : ''}${
    recipientName ? `&recipientName=${encodeURIComponent(recipientName)}` : ''
  }`;

  return (
    <section className="page-section">
      <div className="container">
        <div className="shop-hero">
          <div className="page-header-row" style={{ marginBottom: 0 }}>
            <div>
              <span className="pill pill-gold">
                <ShoppingBag size={14} />
                Gift Marketplace UI • Integration Ready
              </span>
              <h1 style={{ marginTop: '0.6rem', marginBottom: '0.4rem' }}>
                {recipientName
                  ? `Curated Gift Discovery for ${recipientName}`
                  : 'Secret Kringle Gift Marketplace'}
              </h1>
              <p className="muted-copy" style={{ maxWidth: '62ch' }}>
                Search by wishlist item, filter by your group&apos;s budget, and explore festive
                gift collections designed for authorized Amazon Product Advertising API integration.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
              <Button to="/wishlist" variant="outline" size="sm">
                <Heart size={15} />
                My Wishlist
              </Button>
              <Button to={aiUrl} variant="gold" size="sm">
                <Sparkles size={15} />
                Ask AI Gift Assistant
              </Button>
            </div>
          </div>

          <div className="shop-toolbar">
            <div className="form-field">
              <label htmlFor="shop-search">
                <Search size={13} style={{ marginRight: '0.35rem', verticalAlign: 'text-bottom' }} />
                Search wishlist items or gift ideas
              </label>
              <input
                id="shop-search"
                type="search"
                placeholder="Search gifts, hobbies, or wishlist keywords"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="shop-budget">
                <Filter size={13} style={{ marginRight: '0.35rem', verticalAlign: 'text-bottom' }} />
                Budget Filter
              </label>
              <select
                id="shop-budget"
                value={budgetFilter}
                onChange={(e) => setBudgetFilter(e.target.value)}
              >
                <option value="all">All Budgets</option>
                <option value="20">Under $20</option>
                <option value="30">Under $30</option>
                <option value="50">Under $50</option>
                {numericBudget && ![20, 30, 50].includes(numericBudget) && (
                  <option value={String(numericBudget)}>Group Budget (Under ${numericBudget})</option>
                )}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="shop-sort">
                <SlidersHorizontal size={13} style={{ marginRight: '0.35rem', verticalAlign: 'text-bottom' }} />
                Sort Results
              </label>
              <select id="shop-sort" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="featured">Featured Collections</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>
          </div>
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <h2 style={{ fontSize: '1.3rem', marginBottom: '0.3rem' }}>Gift Collections</h2>
          <p className="muted-copy" style={{ fontSize: '0.9rem' }}>
            Select a presentation collection to filter future authorized product feeds.
          </p>
        </div>

        <div className="shop-categories-grid">
          {GIFT_CATEGORIES.map((category) => {
            const isActive = selectedCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                className={`shop-category-tile ${isActive ? 'active' : ''}`}
                onClick={() => setSelectedCategory(category.id)}
              >
                <span className="pill pill-gold" style={{ fontSize: '0.7rem', marginBottom: '0.5rem' }}>
                  Collection
                </span>
                <strong style={{ display: 'block', fontSize: '1.02rem', marginBottom: '0.2rem' }}>
                  {category.label}
                </strong>
                <small style={{ color: 'var(--text-muted)' }}>{category.subtitle}</small>
              </button>
            );
          })}
        </div>

        <div className="card" style={{ padding: '2rem', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
            <div>
              <span className="pill pill-forest">Authorized Storefront Ready</span>
              <h2 style={{ fontSize: '1.35rem', marginTop: '0.6rem', marginBottom: '0.25rem' }}>
                {activeCategoryObj.label}
                {numericBudget ? ` • Under $${numericBudget}` : ''}
              </h2>
              {query.trim() && (
                <p className="muted-copy" style={{ fontSize: '0.92rem' }}>
                  Matching query: <strong>&ldquo;{query.trim()}&rdquo;</strong>
                  {recipientName ? ` for ${recipientName}` : ''}
                </p>
              )}
            </div>
            <Button to="/secret-santa" variant="outline" size="sm">
              <Gift size={15} />
              Back to Secret Santa
            </Button>
          </div>

          <div className="alert alert-info" style={{ marginBottom: '1.25rem' }}>
            <Info size={18} />
            <span>
              <strong>UI Presentation Layer Only:</strong> Live product listings, ratings, and
              pricing will populate here once an authorized{' '}
              <strong>Amazon Product Advertising API</strong> backend integration is configured. No
              placeholder or scraped product listings are shown.
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '1rem',
              padding: '1.25rem',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(7, 20, 38, 0.65)',
              border: '1px dashed var(--border-gold)',
            }}
          >
            <div>
              <strong style={{ display: 'block', marginBottom: '0.2rem' }}>
                Need gift ideas right now?
              </strong>
              <span className="muted-copy" style={{ fontSize: '0.9rem' }}>
                Use Santa&apos;s AI Gift Assistant with your current search query and budget filter.
              </span>
            </div>
            <Button to={aiUrl} variant="gold">
              <Sparkles size={16} />
              Generate Gift Suggestions
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
