import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Save, ShieldCheck } from 'lucide-react';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, updateProfile, signOut, isAwsBackendEnabled } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [city, setCity] = useState(user?.city || '');
  const [interests, setInterests] = useState(user?.interests || '');
  const [status, setStatus] = useState({ type: '', message: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(user?.name || '');
    setCity(user?.city || '');
    setInterests(user?.interests || '');
  }, [user]);

  async function handleSave(event) {
    event.preventDefault();
    setStatus({ type: '', message: '' });

    if (!name.trim()) {
      setStatus({ type: 'error', message: 'Display name cannot be empty.' });
      return;
    }

    try {
      setSaving(true);
      await updateProfile({ name, city, interests });
      setStatus({ type: 'success', message: 'Profile preferences saved!' });
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Could not update profile.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await signOut();
    navigate('/');
  }

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-header-row">
          <div>
            <span className="pill pill-forest">Profile &amp; Settings</span>
            <h1 style={{ marginTop: '0.5rem', marginBottom: '0.35rem' }}>
              {user?.name}&apos;s Festive Profile
            </h1>
            <p className="muted-copy">
              Keep your city and interests up to date so your Secret Santa knows what makes you smile.
            </p>
          </div>
          <Button type="button" variant="outline" onClick={handleLogout}>
            Log Out
          </Button>
        </div>

        <div className="two-col-grid">
          <div className="card">
            <h2 style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>Account Details</h2>

            {status.message && (
              <div
                className={`alert ${status.type === 'error' ? 'alert-error' : 'alert-success'}`}
                role="status"
              >
                {status.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
                <span>{status.message}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="form-stack">
              <div className="form-field">
                <label htmlFor="profile-email">Email (Cognito identity)</label>
                <input id="profile-email" type="email" value={user?.email || ''} disabled />
              </div>

              <div className="form-field">
                <label htmlFor="profile-name">Display name</label>
                <input
                  id="profile-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label htmlFor="profile-city">City / location</label>
                <input
                  id="profile-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City where gifts should arrive"
                />
              </div>

              <div className="form-field">
                <label htmlFor="profile-interests">Gift interests &amp; hobbies</label>
                <textarea
                  id="profile-interests"
                  value={interests}
                  onChange={(e) => setInterests(e.target.value)}
                  placeholder="Share hobbies, favorite drinks, colors, or sizes"
                />
              </div>

              <Button type="submit" variant="primary" disabled={saving}>
                <Save size={17} />
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </form>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <span className="pill pill-forest">
                <ShieldCheck size={14} />
                {isAwsBackendEnabled ? 'AWS Amplify Connected' : 'Account Privacy'}
              </span>
              <h2 style={{ fontSize: '1.3rem', marginTop: '0.65rem', marginBottom: '0.4rem' }}>
                {isAwsBackendEnabled ? 'Amazon Cognito Session' : 'Secret Santa Privacy'}
              </h2>
              <p className="muted-copy" style={{ fontSize: '0.92rem' }}>
                {isAwsBackendEnabled
                  ? 'You are signed in via Amazon Cognito. Your profile, wishlists, and group permissions are verified server-side with DynamoDB and AppSync.'
                  : 'Your profile details help your Secret Santa match pick the right gift while keeping every assignment strictly private.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
