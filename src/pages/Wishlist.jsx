import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Heart, Lock, Plus, Save, ShoppingBag } from 'lucide-react';
import Button from '../components/Button';
import SantaLoader from '../components/SantaLoader';
import WishlistCard from '../components/WishlistCard';
import { useAuth } from '../context/AuthContext';
import {
  deleteWishlistItem,
  getMyWishlist,
  saveWishlistItem,
} from '../services/wishlistService';

const EMPTY_FORM = {
  id: null,
  title: '',
  price: '',
  link: '',
  preference: 'Home & Cozy',
  description: '',
};

const CATEGORIES = [
  'Home & Cozy',
  'Tea & Coffee',
  'Books & Creative',
  'Games & Puzzles',
  'Tech & Desk',
  'Food & Baking',
  'Outdoors',
  'General',
];

export default function Wishlist() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getMyWishlist(user.id)
      .then((list) => {
        if (active) setItems(list);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user.id]);

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus({ type: '', message: '' });

    if (!form.title.trim()) {
      setStatus({ type: 'error', message: 'Please enter a gift name.' });
      return;
    }
    if (form.price !== '' && (Number.isNaN(Number(form.price)) || Number(form.price) < 0)) {
      setStatus({ type: 'error', message: 'Estimated price must be zero or higher.' });
      return;
    }
    if (
      form.link.trim() &&
      !form.link.trim().startsWith('http://') &&
      !form.link.trim().startsWith('https://')
    ) {
      setStatus({ type: 'error', message: 'Product link should start with http:// or https://' });
      return;
    }

    try {
      const updated = await saveWishlistItem(user.id, form);
      setItems(updated);
      setStatus({
        type: 'success',
        message: form.id ? 'Wishlist item updated!' : 'Added to your wishlist!',
      });
      setForm(EMPTY_FORM);
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Could not save wishlist item.' });
    }
  }

  function handleEdit(item) {
    setStatus({ type: '', message: '' });
    setForm({
      id: item.id,
      title: item.title,
      price: item.price !== null && item.price !== undefined ? String(item.price) : '',
      link: item.link || '',
      preference: item.preference || 'General',
      description: item.description || '',
    });
  }

  async function handleDelete(itemId) {
    setStatus({ type: '', message: '' });
    const updated = await deleteWishlistItem(user.id, itemId);
    setItems(updated);
    if (form.id === itemId) {
      setForm(EMPTY_FORM);
    }
    setStatus({ type: 'success', message: 'Wishlist item removed.' });
  }

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-header-row">
          <div>
            <span className="pill pill-red">
              <Heart size={14} />
              Personal Wishlist
            </span>
            <h1 style={{ marginTop: '0.5rem', marginBottom: '0.35rem' }}>
              {user.name.split(' ')[0]}&apos;s Gift Wishlist
            </h1>
            <p className="muted-copy">
              Add items, links, and preferences so your Secret Santa knows exactly what brings you
              joy.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="pill pill-forest">
              <Lock size={14} />
              Visible only to your assigned Secret Santa
            </span>
            <Button to="/shop" variant="outline" size="sm">
              <ShoppingBag size={15} />
              Browse Matching Products
            </Button>
          </div>
        </div>

        <div className="wishlist-layout">
          <div className="card">
            <h2 style={{ fontSize: '1.25rem', marginBottom: '0.9rem' }}>
              {form.id ? 'Edit Wishlist Item' : 'Add a Gift Idea'}
            </h2>

            {status.message && (
              <div
                className={`alert ${status.type === 'error' ? 'alert-error' : 'alert-success'}`}
                role="status"
              >
                {status.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
                <span>{status.message}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="form-stack" noValidate>
              <div className="form-field">
                <label htmlFor="wish-title">Gift name</label>
                <input
                  id="wish-title"
                  type="text"
                  placeholder="Enter gift name"
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                />
              </div>

              <div className="form-row-2">
                <div className="form-field">
                  <label htmlFor="wish-price">Estimated price ($)</label>
                  <input
                    id="wish-price"
                    type="number"
                    min="0"
                    step="1"
                    placeholder="0"
                    value={form.price}
                    onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="wish-pref">Preference / Category</label>
                  <select
                    id="wish-pref"
                    value={form.preference}
                    onChange={(e) => setForm((p) => ({ ...p, preference: e.target.value }))}
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="wish-link">Product link (optional)</label>
                <input
                  id="wish-link"
                  type="url"
                  placeholder="https://..."
                  value={form.link}
                  onChange={(e) => setForm((p) => ({ ...p, link: e.target.value }))}
                />
              </div>

              <div className="form-field">
                <label htmlFor="wish-desc">Notes, size, or color preferences</label>
                <textarea
                  id="wish-desc"
                  rows={3}
                  placeholder="Size, color, or preference notes"
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                <Button type="submit" variant="primary">
                  {form.id ? <Save size={16} /> : <Plus size={16} />}
                  {form.id ? 'Update Item' : 'Add to Wishlist'}
                </Button>
                {form.id && (
                  <Button type="button" variant="ghost" onClick={() => setForm(EMPTY_FORM)}>
                    Cancel Edit
                  </Button>
                )}
              </div>
            </form>
          </div>

          <div>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>
              Saved Items ({items.length})
            </h2>

            {loading ? (
              <div className="card">
                <SantaLoader label="Loading your wishlist..." variant="inline" />
              </div>
            ) : items.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: '2.25rem 1.5rem' }}>
                <h3>Your wishlist is empty</h3>
                <p className="muted-copy">
                  Add 2–4 gift ideas on the left to help your Secret Santa pick something great!
                </p>
              </div>
            ) : (
              <div className="wishlist-grid">
                {items.map((item) => (
                  <WishlistCard
                    key={item.id}
                    item={item}
                    editable
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
