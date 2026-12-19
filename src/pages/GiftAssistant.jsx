import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, Info, ShoppingBag, Sparkles, Wand2 } from 'lucide-react';
import Button from '../components/Button';
import SantaLoader from '../components/SantaLoader';
import { useAuth } from '../context/AuthContext';
import { isAwsBackendEnabled } from '../services/amplifyClient';
import { getGiftSuggestions } from '../services/giftAssistantService';
import { getMyGroups } from '../services/groupService';
import { getMyAssignment } from '../services/santaService';
import { getAuthorizedRecipientWishlist } from '../services/wishlistService';

const CATEGORIES = [
  'Any',
  'Food & Drink',
  'Kitchen & Cozy',
  'Games & Puzzles',
  'Home & Cozy',
  'Books & Creative',
  'Outdoors & Tech',
];

export default function GiftAssistant() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();

  const [groups, setGroups] = useState([]);
  const [selectedGroupId, setSelectedGroupId] = useState(searchParams.get('groupId') || '');
  const [form, setForm] = useState({
    recipientName: searchParams.get('recipientName') || '',
    interests: searchParams.get('interests') || '',
    hobbies: '',
    preferences: '',
    wishlistSummary: '',
    budget: searchParams.get('budget') || '30',
    category: 'Any',
  });

  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getMyGroups(user.id).then((list) => {
      setGroups(list.filter((g) => g.drawStatus === 'completed'));
    });
  }, [user.id]);

  async function handleFillFromGroup(groupId) {
    setSelectedGroupId(groupId);
    setError('');
    if (!groupId) return;

    try {
      const targetGroup = groups.find((g) => g.id === groupId);
      const assignment = await getMyAssignment(groupId, user.id);
      if (!assignment) {
        setError('No assignment found in that group yet.');
        return;
      }

      const wishlist = await getAuthorizedRecipientWishlist(
        groupId,
        user.id,
        assignment.recipient.id
      );
      const summary = wishlist.map((w) => `${w.title} (${w.preference})`).join(', ');

      setForm((prev) => ({
        ...prev,
        recipientName: assignment.recipient.name,
        interests: assignment.recipient.interests || prev.interests,
        wishlistSummary: summary,
        budget: String(targetGroup?.budget || prev.budget),
      }));
    } catch (err) {
      setError(err.message || 'Could not load your match details.');
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (
      !form.interests.trim() &&
      !form.hobbies.trim() &&
      !form.preferences.trim() &&
      !form.wishlistSummary.trim()
    ) {
      setError('Enter at least one interest, hobby, or wishlist note so Santa can tailor ideas.');
      return;
    }
    if (!form.budget || Number(form.budget) <= 0) {
      setError('Please enter a valid positive gift budget.');
      return;
    }

    try {
      setLoading(true);
      const suggestions = await getGiftSuggestions(form);
      setResult(suggestions);
    } catch (err) {
      setError(err.message || 'Could not generate gift suggestions.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-header-row">
          <div>
            <span className="pill pill-gold">
              <Sparkles size={14} />
              {result
                ? result.isMock
                  ? 'Signature Feature • Demo Mode'
                  : 'Signature Feature • Amazon Bedrock'
                : isAwsBackendEnabled
                  ? 'Signature Feature • AWS Lambda Ready'
                  : 'Signature Feature • Demo Mode'}
            </span>
            <h1 style={{ marginTop: '0.5rem', marginBottom: '0.35rem' }}>
              Santa&apos;s AI Gift Assistant
            </h1>
            <p className="muted-copy">
              Get 3–5 budget-friendly gift recommendations tailored to your recipient&apos;s
              hobbies, preferences, and wishlist.
            </p>
          </div>
        </div>

        <div className="alert alert-info" role="note">
          <Info size={18} />
          <span>
            {result?.isMock === false ? (
              <>
                <strong>Live AI Active:</strong> {result.sourceLabel}
              </>
            ) : (
              <>
                <strong>Demo Content Notice:</strong>{' '}
                {result?.sourceLabel ||
                  'Gift suggestions currently use demo/fallback recommendations until Amazon Bedrock is enabled in AWS.'}
              </>
            )}
          </span>
        </div>

        <div className="wishlist-layout">
          <div className="card">
            <h2 style={{ fontSize: '1.25rem', marginBottom: '0.85rem' }}>Recipient Details</h2>

            {groups.length > 0 && (
              <div className="form-field" style={{ marginBottom: '1rem' }}>
                <label htmlFor="ai-group-prefill">Auto-fill from my Secret Santa match</label>
                <select
                  id="ai-group-prefill"
                  value={selectedGroupId}
                  onChange={(e) => handleFillFromGroup(e.target.value)}
                >
                  <option value="">Choose a completed group (optional)...</option>
                  {groups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name} (Budget ${g.budget})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {error && (
              <div className="alert alert-error" role="alert">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="form-stack" noValidate>
              <div className="form-field">
                <label htmlFor="ai-recipient">Recipient (optional)</label>
                <input
                  id="ai-recipient"
                  type="text"
                  placeholder="Recipient name"
                  value={form.recipientName}
                  onChange={(e) => setForm((p) => ({ ...p, recipientName: e.target.value }))}
                />
              </div>

              <div className="form-field">
                <label htmlFor="ai-interests">Interests &amp; Hobbies</label>
                <input
                  id="ai-interests"
                  type="text"
                  placeholder="Enter interests and hobbies"
                  value={form.interests}
                  onChange={(e) => setForm((p) => ({ ...p, interests: e.target.value }))}
                />
              </div>

              <div className="form-field">
                <label htmlFor="ai-hobbies">Additional Hobbies / Style (optional)</label>
                <input
                  id="ai-hobbies"
                  type="text"
                  placeholder="Style or gift preferences"
                  value={form.hobbies}
                  onChange={(e) => setForm((p) => ({ ...p, hobbies: e.target.value }))}
                />
              </div>

              <div className="form-field">
                <label htmlFor="ai-wishlist">Authorized Wishlist Notes (optional)</label>
                <textarea
                  id="ai-wishlist"
                  rows={2}
                  placeholder="Add wishlist notes"
                  value={form.wishlistSummary}
                  onChange={(e) => setForm((p) => ({ ...p, wishlistSummary: e.target.value }))}
                />
              </div>

              <div className="form-row-2">
                <div className="form-field">
                  <label htmlFor="ai-budget">Gift Budget ($ USD)</label>
                  <input
                    id="ai-budget"
                    type="number"
                    min="5"
                    step="1"
                    value={form.budget}
                    onChange={(e) => setForm((p) => ({ ...p, budget: e.target.value }))}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="ai-cat">Preferred Category</label>
                  <select
                    id="ai-cat"
                    value={form.category}
                    onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <Button type="submit" variant="gold" size="lg" loading={loading}>
                <Wand2 size={18} />
                {loading ? 'Thinking of ideas...' : 'Get Gift Recommendations'}
              </Button>
            </form>
          </div>

          <div>
            {loading ? (
              <div className="card">
                <SantaLoader label="Santa's sleigh is gathering tailored gift ideas..." variant="page" />
              </div>
            ) : !result ? (
              <div className="card" style={{ textAlign: 'center', padding: '2.75rem 1.5rem' }}>
                <Sparkles size={32} color="#d4af37" style={{ margin: '0 auto 0.75rem' }} />
                <h2>Ready for Festive Inspiration</h2>
                <p className="muted-copy" style={{ maxWidth: '42ch', margin: '0 auto' }}>
                  Fill out your recipient&apos;s interests or select a completed Secret Santa group
                  to auto-fill their details and generate tailored ideas under budget.
                </p>
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <h2 style={{ fontSize: '1.25rem', margin: 0 }}>
                    Recommendations {form.recipientName ? `for ${form.recipientName}` : ''} (Max $
                    {result.budget})
                  </h2>
                  <span className={`pill ${result.isMock ? 'pill-gold' : 'pill-forest'}`}>
                    {result.isMock ? 'Demo Suggestions' : 'Bedrock AI'}
                  </span>
                </div>

                <div className="ai-results-stack">
                  {result.recommendations.map((rec) => (
                    <article key={rec.id} className="card card-interactive">
                      <div className="wishlist-card-head">
                        <span className="pill pill-forest">{rec.category}</span>
                        <span className="pill pill-red">Est. ${rec.estimatedPrice}</span>
                      </div>
                      <h3 style={{ fontSize: '1.15rem', marginBottom: '0.35rem' }}>{rec.name}</h3>
                      <p className="muted-copy" style={{ fontSize: '0.92rem', marginBottom: '0.75rem' }}>
                        {rec.description}
                      </p>
                      <div className="ai-why-box">
                        <strong>Why it matches:</strong> {rec.whyItMatches}
                      </div>
                      <div style={{ marginTop: '0.85rem', display: 'flex', justifyContent: 'flex-end' }}>
                        <Button
                          to={`/shop?q=${encodeURIComponent(rec.name)}&budget=${encodeURIComponent(
                            result.budget
                          )}${
                            form.recipientName
                              ? `&recipient=${encodeURIComponent(form.recipientName)}`
                              : ''
                          }`}
                          variant="outline"
                          size="sm"
                        >
                          <ShoppingBag size={14} />
                          Find This Gift
                        </Button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
