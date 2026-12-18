import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, RotateCcw, Save, UserCog } from 'lucide-react';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { getDemoAccounts } from '../services/authService';
import { resetMockDb } from '../services/storage';

export default function Profile() {
  const { user, updateProfile, signInDemo, signOut, isAwsBackendEnabled } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [city, setCity] = useState(user?.city || '');
  const [interests, setInterests] = useState(user?.interests || '');
  const [demoAccounts, setDemoAccounts] = useState([]);
  const [status, setStatus] = useState({ type: '', message: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(user?.name || '');
    setCity(user?.city || '');
    setInterests(user?.interests || '');
  }, [user]);

  useEffect(() => {
    getDemoAccounts().then(setDemoAccounts);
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

  function handleResetDemo() {
    resetMockDb();
    signInDemo('u-alex').then(() => {
      setStatus({
        type: 'success',
        message: 'Sample demo data reset to defaults! Signed in as Alex Rivera.',
      });
    });
  }

  async function handleSwitchAccount(userId) {
    await signInDemo(userId);
    setStatus({ type: 'success', message: 'Switched demo participant account.' });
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
            <h1 style={{ marginTop: '0.5rem', marginBottom: '0.3rem' }}>Your Festive Profile</h1>
            <p className="muted-copy">
              Update your details so your Secret Santa knows your city and gift interests.
            </p>
          </div>
          <Button variant="outline" onClick={handleLogout}>
            Log out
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
                <label htmlFor="prof-name">Display name</label>
                <input
                  id="prof-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label htmlFor="prof-email">Email</label>
                <input id="prof-email" type="email" value={user?.email || ''} disabled />
                <span className="field-hint">Email is managed by authentication.</span>
              </div>

              <div className="form-field">
                <label htmlFor="prof-city">City / Location</label>
                <input
                  id="prof-city"
                  type="text"
                  placeholder="Austin, TX"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label htmlFor="prof-interests">Hobbies &amp; gift interests</label>
                <textarea
                  id="prof-interests"
                  rows={3}
                  placeholder="Specialty coffee, cozy mysteries, indoor plants..."
                  value={interests}
                  onChange={(e) => setInterests(e.target.value)}
                />
              </div>

              <Button type="submit" variant="primary" disabled={saving}>
                <Save size={17} />
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </form>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {isAwsBackendEnabled ? (
              <div>
                <span className="pill pill-forest">AWS Amplify Connected</span>
                <h2 style={{ fontSize: '1.3rem', marginTop: '0.65rem', marginBottom: '0.4rem' }}>
                  Amazon Cognito Session
                </h2>
                <p className="muted-copy" style={{ fontSize: '0.92rem' }}>
                  You are signed in via Amazon Cognito. Your profile and group permissions are
                  verified server-side with DynamoDB and AppSync.
                </p>
              </div>
            ) : (
              <>
                <div>
                  <span className="pill pill-gold">Demo Testing Helper</span>
                  <h2 style={{ fontSize: '1.3rem', marginTop: '0.65rem', marginBottom: '0.4rem' }}>
                    Switch Participant Account
                  </h2>
                  <p className="muted-copy" style={{ fontSize: '0.92rem' }}>
                    Test privacy rules by switching to another member in the demo group—each user
                    only ever sees their own Secret Santa match.
                  </p>
                </div>

                <div className="demo-account-list">
                  {demoAccounts.map((acc) => {
                    const isCurrent = acc.id === user?.id;
                    return (
                      <button
                        key={acc.id}
                        type="button"
                        className={`demo-account-item ${isCurrent ? 'active' : ''}`}
                        onClick={() => handleSwitchAccount(acc.id)}
                      >
                        <span className="demo-avatar" style={{ backgroundColor: acc.avatarColor || '#1b4332' }}>
                          <UserCog size={15} />
                        </span>
                        <span style={{ textAlign: 'left', flex: 1 }}>
                          <strong style={{ display: 'block', fontSize: '0.92rem' }}>{acc.name}</strong>
                          <small style={{ color: 'var(--color-text-muted)' }}>
                            {acc.city || acc.email}
                          </small>
                        </span>
                        <span className="pill pill-forest" style={{ fontSize: '0.74rem' }}>
                          {isCurrent ? 'Active' : 'Switch'}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '1rem' }}>
                  <Button type="button" variant="outline" size="sm" onClick={handleResetDemo}>
                    <RotateCcw size={15} />
                    Reset Sample Demo Data
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
