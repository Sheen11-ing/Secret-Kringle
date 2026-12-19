import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Search, Users } from 'lucide-react';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { joinGroup, lookupGroupByCode } from '../services/groupService';

export default function JoinGroup() {
  const { user, isAwsBackendEnabled } = useAuth();
  const navigate = useNavigate();

  const [inviteCode, setInviteCode] = useState('');
  const [previewGroup, setPreviewGroup] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLookup(event) {
    event.preventDefault();
    setError('');
    setPreviewGroup(null);

    if (!inviteCode.trim()) {
      setError('Please enter an invitation code.');
      return;
    }

    try {
      setLoading(true);
      const found = await lookupGroupByCode(inviteCode);
      setPreviewGroup(found);
    } catch (err) {
      setError(err.message || 'Group not found.');
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirmJoin() {
    if (!previewGroup) return;
    setError('');

    try {
      setLoading(true);
      const joined = await joinGroup({
        inviteCode: previewGroup.inviteCode,
        userId: user.id,
      });
      navigate(`/groups/${joined.id}`);
    } catch (err) {
      setError(err.message || 'Could not join group.');
    } finally {
      setLoading(false);
    }
  }

  const alreadyMember = isAwsBackendEnabled
    ? Boolean(previewGroup?.isMember)
    : Boolean(previewGroup?.participantIds?.includes(user.id));

  return (
    <section className="page-section">
      <div className="container">
        <div className="form-page-wrap">
          <div style={{ marginBottom: '1.5rem' }}>
            <span className="pill pill-forest">Join Exchange</span>
            <h1 style={{ marginTop: '0.55rem', marginBottom: '0.35rem' }}>
              Join a Christmas Group
            </h1>
            <p className="muted-copy">
              Enter the invitation code shared by your organizer to preview group details before
              joining.
            </p>
          </div>

          <div className="card">
            {error && (
              <div className="alert alert-error" role="alert">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleLookup} className="form-stack">
              <div className="form-field">
                <label htmlFor="invite-code">Invitation code</label>
                <div className="inline-input-row">
                  <input
                    id="invite-code"
                    type="text"
                    placeholder="e.g., WINTER25"
                    value={inviteCode}
                    onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                  />
                  <Button type="submit" variant="primary" disabled={loading}>
                    <Search size={17} />
                    Find Group
                  </Button>
                </div>
                {!isAwsBackendEnabled && (
                  <span className="field-hint">
                    Demo codes to try: <strong>WINTER25</strong> or <strong>HEARTH26</strong>
                  </span>
                )}
              </div>
            </form>

            {previewGroup && (
              <div className="join-preview-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <div>
                    <span className="pill pill-gold">Group Found</span>
                    <h2 style={{ fontSize: '1.35rem', marginTop: '0.5rem', marginBottom: '0.25rem' }}>
                      {previewGroup.name}
                    </h2>
                  </div>
                  <span className="pill pill-forest">{previewGroup.inviteCode}</span>
                </div>

                {previewGroup.description && (
                  <p className="muted-copy" style={{ fontSize: '0.92rem', marginBottom: '1rem' }}>
                    {previewGroup.description}
                  </p>
                )}

                <div className="group-meta-grid" style={{ marginBottom: '1.25rem' }}>
                  <div className="group-meta-item">
                    <strong>Organizer:</strong> {previewGroup.organizer?.name || 'Organizer'}
                  </div>
                  <div className="group-meta-item">
                    <strong>Budget:</strong> ${previewGroup.budget}
                  </div>
                  <div className="group-meta-item">
                    <strong>Exchange Date:</strong> {previewGroup.exchangeDate}
                  </div>
                  <div className="group-meta-item">
                    <strong>Participants:</strong>{' '}
                    {previewGroup.participantCount ?? previewGroup.participants?.length ?? 0}
                  </div>
                </div>

                {alreadyMember ? (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
                    <span className="pill pill-forest">
                      <CheckCircle2 size={15} />
                      You are already a member
                    </span>
                    <Button to={`/groups/${previewGroup.id}`} variant="primary">
                      Open Group
                    </Button>
                  </div>
                ) : (
                  <Button
                    type="button"
                    variant="accent"
                    size="lg"
                    onClick={handleConfirmJoin}
                    disabled={loading}
                  >
                    <Users size={18} />
                    {loading ? 'Joining...' : 'Confirm & Join Group'}
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
