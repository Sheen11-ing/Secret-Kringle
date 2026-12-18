import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Gift, UserCheck } from 'lucide-react';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { createGroup } from '../services/groupService';

export default function CreateGroup() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    budget: '30',
    exchangeDate: '2026-12-25',
    description: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!form.name.trim() || form.name.trim().length < 3) {
      setError('Please enter a group name (at least 3 characters).');
      return;
    }
    if (!form.budget || Number(form.budget) <= 0) {
      setError('Please enter a gift budget greater than $0.');
      return;
    }
    if (!form.exchangeDate) {
      setError('Please select a gift exchange date.');
      return;
    }

    try {
      setSubmitting(true);
      const created = await createGroup({
        ...form,
        organizerId: user.id,
      });
      navigate(`/groups/${created.id}`);
    } catch (err) {
      setError(err.message || 'Unable to create group.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="page-section">
      <div className="container">
        <div className="form-page-wrap">
          <div style={{ marginBottom: '1.5rem' }}>
            <span className="pill pill-red">New Exchange</span>
            <h1 style={{ marginTop: '0.55rem', marginBottom: '0.35rem' }}>
              Create a Christmas Group
            </h1>
            <p className="muted-copy">
              Set the gift budget and exchange date—you&apos;ll receive a shareable invite code right
              away.
            </p>
          </div>

          <div className="card">
            {error && (
              <div className="alert alert-error" role="alert">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="form-stack" noValidate>
              <div className="form-field">
                <label htmlFor="grp-name">Group name</label>
                <input
                  id="grp-name"
                  type="text"
                  placeholder="e.g., North Pole Roommates 2026"
                  value={form.name}
                  onChange={(e) => updateField('name', e.target.value)}
                />
              </div>

              <div className="form-row-2">
                <div className="form-field">
                  <label htmlFor="grp-budget">Gift budget ($ USD)</label>
                  <input
                    id="grp-budget"
                    type="number"
                    min="1"
                    step="1"
                    value={form.budget}
                    onChange={(e) => updateField('budget', e.target.value)}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="grp-date">Exchange date</label>
                  <input
                    id="grp-date"
                    type="date"
                    value={form.exchangeDate}
                    onChange={(e) => updateField('exchangeDate', e.target.value)}
                  />
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="grp-desc">Description &amp; theme notes (optional)</label>
                <textarea
                  id="grp-desc"
                  rows={3}
                  placeholder="e.g., Homemade or cozy gifts welcome! Shipping deadline Dec 18."
                  value={form.description}
                  onChange={(e) => updateField('description', e.target.value)}
                />
              </div>

              <div className="organizer-preview-box">
                <UserCheck size={18} color="#1b4332" />
                <div>
                  <strong style={{ display: 'block', fontSize: '0.9rem' }}>
                    Group Organizer: {user.name}
                  </strong>
                  <small style={{ color: 'var(--color-text-muted)' }}>
                    {user.email} • You will be added as the first participant automatically.
                  </small>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '0.4rem' }}>
                <Button type="submit" variant="primary" size="lg" disabled={submitting}>
                  <Gift size={18} />
                  {submitting ? 'Creating Group...' : 'Create Group'}
                </Button>
                <Button to="/dashboard" variant="ghost" size="lg">
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
