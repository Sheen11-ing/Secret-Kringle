import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  Eye,
  EyeOff,
  Gift,
  Lock,
  ShoppingBag,
  Shuffle,
  Sparkles,
  Trash2,
  UserX,
} from 'lucide-react';
import Button from '../components/Button';
import SantaLoader from '../components/SantaLoader';
import WishlistCard from '../components/WishlistCard';
import { useAuth } from '../context/AuthContext';
import {
  addExclusionRule,
  getGroupDetails,
  getMyGroups,
  removeExclusionRule,
} from '../services/groupService';
import {
  generateDraw,
  getMyAssignment,
  handleDropoutReassignment,
} from '../services/santaService';
import { getAuthorizedRecipientWishlist } from '../services/wishlistService';

export default function SecretSanta() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [groups, setGroups] = useState([]);
  const [selectedGroupId, setSelectedGroupId] = useState(searchParams.get('groupId') || '');
  const [group, setGroup] = useState(null);

  const [personA, setPersonA] = useState('');
  const [personB, setPersonB] = useState('');
  const [dropoutUserId, setDropoutUserId] = useState('');

  const [revealed, setRevealed] = useState(false);
  const [myMatch, setMyMatch] = useState(null);
  const [matchWishlist, setMatchWishlist] = useState([]);

  const [status, setStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);

  async function refreshAll(targetGroupId) {
    const myGroups = await getMyGroups(user.id);
    setGroups(myGroups);

    const activeId =
      targetGroupId && myGroups.some((g) => g.id === targetGroupId)
        ? targetGroupId
        : myGroups[0]?.id || '';

    setSelectedGroupId(activeId);

    if (activeId) {
      const details = await getGroupDetails(activeId, user.id);
      setGroup(details);
    } else {
      setGroup(null);
    }
  }

  useEffect(() => {
    setLoading(true);
    refreshAll(searchParams.get('groupId') || '')
      .catch((err) => setStatus({ type: 'error', message: err.message }))
      .finally(() => setLoading(false));
  }, [user.id]);

  async function handleSelectGroup(nextId) {
    setStatus({ type: '', message: '' });
    setRevealed(false);
    setMyMatch(null);
    setMatchWishlist([]);
    setSelectedGroupId(nextId);
    setSearchParams({ groupId: nextId });
    const details = await getGroupDetails(nextId, user.id);
    setGroup(details);
  }

  async function handleAddExclusion(event) {
    event.preventDefault();
    setStatus({ type: '', message: '' });
    try {
      const updated = await addExclusionRule(group.id, user.id, personA, personB);
      setGroup(updated);
      setPersonA('');
      setPersonB('');
      setStatus({ type: 'success', message: 'Exclusion rule added.' });
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Could not add exclusion rule.' });
    }
  }

  async function handleRemoveExclusion(exclusionId) {
    setStatus({ type: '', message: '' });
    try {
      const updated = await removeExclusionRule(group.id, user.id, exclusionId);
      setGroup(updated);
      setStatus({ type: 'success', message: 'Exclusion rule removed.' });
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    }
  }

  async function handleGenerateDraw() {
    setStatus({ type: '', message: '' });
    try {
      setWorking(true);
      await generateDraw(group.id, user.id);
      await refreshAll(group.id);
      setRevealed(false);
      setMyMatch(null);
      setMatchWishlist([]);
      setStatus({
        type: 'success',
        message: 'Secret Santa draw completed! Every participant can now privately reveal their own match.',
      });
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Could not generate draw.' });
    } finally {
      setWorking(false);
    }
  }

  async function handleRevealMatch() {
    if (revealed) {
      setRevealed(false);
      return;
    }

    setStatus({ type: '', message: '' });
    try {
      setWorking(true);
      const assignment = await getMyAssignment(group.id, user.id);
      if (!assignment) {
        setStatus({ type: 'error', message: 'No draw has been generated for this group yet.' });
        return;
      }
      const list = await getAuthorizedRecipientWishlist(
        group.id,
        user.id,
        assignment.recipient.id
      );
      setMyMatch(assignment);
      setMatchWishlist(list);
      setRevealed(true);
      const updatedDetails = await getGroupDetails(group.id, user.id);
      setGroup(updatedDetails);
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Could not retrieve your assignment.' });
    } finally {
      setWorking(false);
    }
  }

  async function handleDropout() {
    if (!dropoutUserId) return;
    setStatus({ type: '', message: '' });
    try {
      setWorking(true);
      await handleDropoutReassignment(group.id, user.id, dropoutUserId);
      setDropoutUserId('');
      setRevealed(false);
      setMyMatch(null);
      setMatchWishlist([]);
      await refreshAll(group.id);
      setStatus({
        type: 'success',
        message:
          'Controlled dropout reassignment completed! Only the affected giver was reassigned; all other matches remain untouched.',
      });
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    } finally {
      setWorking(false);
    }
  }

  if (loading) {
    return (
      <section className="page-section">
        <div className="container">
          <div className="card">
            <SantaLoader label="Loading your Secret Santa exchange..." variant="page" />
          </div>
        </div>
      </section>
    );
  }

  if (!group) {
    return (
      <section className="page-section">
        <div className="container">
          <div className="card" style={{ textAlign: 'center', padding: '2.5rem 1.5rem' }}>
            <h1>No Christmas Groups Yet</h1>
            <p className="muted-copy" style={{ marginBottom: '1.25rem' }}>
              Create or join a group first before running or revealing a Secret Santa draw.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.8rem', flexWrap: 'wrap' }}>
              <Button to="/create-group" variant="primary">
                Create a Group
              </Button>
              <Button to="/join-group" variant="outline">
                Join a Group
              </Button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const isOrganizer = group.organizerId === user.id;
  const isCompleted = group.drawStatus === 'completed';

  const getMemberName = (id) =>
    group.participants.find((p) => p.id === id)?.name || 'Participant';

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-header-row">
          <div>
            <span className="pill pill-red">
              <Lock size={14} />
              Private Single-User Assignment
            </span>
            <h1 style={{ marginTop: '0.5rem', marginBottom: '0.35rem' }}>
              Secret Santa Draw &amp; Reveal
            </h1>
            <p className="muted-copy">
              Set exclusions, generate valid 1-to-1 matches, and privately reveal only your own
              recipient.
            </p>
          </div>

          <div className="form-field" style={{ minWidth: '250px' }}>
            <label htmlFor="santa-group-select">Active Group</label>
            <select
              id="santa-group-select"
              value={selectedGroupId}
              onChange={(e) => handleSelectGroup(e.target.value)}
            >
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name} (${g.budget})
                </option>
              ))}
            </select>
          </div>
        </div>

        {status.message && (
          <div
            className={`alert ${status.type === 'error' ? 'alert-error' : 'alert-success'}`}
            role="status"
          >
            {status.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
            <span>{status.message}</span>
          </div>
        )}

        {/* Private Assignment Reveal Box */}
        <div className="card santa-reveal-card" style={{ marginBottom: '1.75rem' }}>
          <div className="santa-reveal-header">
            <div>
              <span className={`pill ${isCompleted ? 'pill-forest' : 'pill-gold'}`}>
                {isCompleted ? 'Draw Completed' : 'Draw Pending'}
              </span>
              <h2 style={{ fontSize: '1.45rem', marginTop: '0.6rem', marginBottom: '0.25rem' }}>
                Your Secret Santa Recipient — {group.name}
              </h2>
              <p className="muted-copy" style={{ fontSize: '0.92rem' }}>
                Privacy guarantee: <code>getMyAssignment()</code> only fetches the match belonging to{' '}
                <strong>{user.name}</strong>.
              </p>
            </div>

            {isCompleted && (
              <Button
                type="button"
                variant={revealed ? 'outline' : 'accent'}
                size="lg"
                onClick={handleRevealMatch}
                disabled={working}
              >
                {revealed ? <EyeOff size={18} /> : <Eye size={18} />}
                {revealed ? 'Hide My Match' : 'Reveal My Match'}
              </Button>
            )}
          </div>

          {!isCompleted && (
            <div className="alert alert-info" style={{ marginTop: '1.1rem', marginBottom: 0 }}>
              <Gift size={18} />
              <span>
                The draw hasn&apos;t been run yet.{' '}
                {isOrganizer
                  ? 'Review exclusions below and click "Generate Secret Santa Draw" when ready!'
                  : `Ask ${group.organizer?.name || 'your organizer'} to run the draw once everyone has joined.`}
              </span>
            </div>
          )}

          {isCompleted && revealed && myMatch && (
            <div className="revealed-match-panel">
              <div className="match-banner" style={{ marginBottom: '1.25rem' }}>
                <div>
                  <div className="match-banner-label">You are buying a gift for</div>
                  <div className="match-banner-name" style={{ fontSize: '1.55rem' }}>
                    {myMatch.recipient.name}
                  </div>
                  <small style={{ color: 'rgba(255,255,255,0.85)' }}>
                    {myMatch.recipient.city || 'Remote'} • Budget: ${group.budget}
                  </small>
                </div>
                <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                  <Button
                    to={`/gift-assistant?groupId=${group.id}&recipientName=${encodeURIComponent(
                      myMatch.recipient.name
                    )}&interests=${encodeURIComponent(myMatch.recipient.interests || '')}&budget=${
                      group.budget
                    }`}
                    variant="gold"
                  >
                    <Sparkles size={16} />
                    Ask AI Gift Assistant
                  </Button>
                  <Button
                    to={`/shop?recipient=${encodeURIComponent(
                      myMatch.recipient.name
                    )}&budget=${encodeURIComponent(group.budget)}`}
                    variant="outline"
                  >
                    <ShoppingBag size={16} />
                    Shop for {myMatch.recipient.name.split(' ')[0]}
                  </Button>
                </div>
              </div>

              {myMatch.recipient.interests && (
                <p style={{ marginTop: 0, marginBottom: '1rem', fontSize: '0.94rem' }}>
                  <strong>Interests &amp; Hobbies:</strong> {myMatch.recipient.interests}
                </p>
              )}

              <h3 style={{ fontSize: '1.1rem', marginBottom: '0.85rem' }}>
                {myMatch.recipient.name.split(' ')[0]}&apos;s Wishlist ({matchWishlist.length})
              </h3>

              {matchWishlist.length === 0 ? (
                <p className="muted-copy" style={{ fontSize: '0.9rem' }}>
                  They haven&apos;t added wishlist items yet—try Santa&apos;s AI Gift Assistant
                  using their hobbies!
                </p>
              ) : (
                <div className="wishlist-grid">
                  {matchWishlist.map((item) => (
                    <WishlistCard
                      key={item.id}
                      item={item}
                      showShopAction
                      shopBudget={group.budget}
                      recipientName={myMatch.recipient.name}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Organizer Controls */}
        {isOrganizer ? (
          <div className="two-col-grid">
            <div className="card">
              <h2 style={{ fontSize: '1.25rem', marginBottom: '0.4rem' }}>
                <Ban size={18} style={{ verticalAlign: 'text-bottom', marginRight: '0.4rem' }} />
                Exclusion Rules ({group.exclusions.length})
              </h2>
              <p className="muted-copy" style={{ fontSize: '0.9rem', marginBottom: '1rem' }}>
                Prevent specific pairs (like partners or siblings) from drawing each other.
              </p>

              <form onSubmit={handleAddExclusion} className="form-stack">
                <div className="form-row-2">
                  <div className="form-field">
                    <label htmlFor="ex-a">Participant 1</label>
                    <select
                      id="ex-a"
                      value={personA}
                      disabled={group.hasRevealedAssignments}
                      onChange={(e) => setPersonA(e.target.value)}
                    >
                      <option value="">Select person...</option>
                      {group.participants.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-field">
                    <label htmlFor="ex-b">Cannot match with</label>
                    <select
                      id="ex-b"
                      value={personB}
                      disabled={group.hasRevealedAssignments}
                      onChange={(e) => setPersonB(e.target.value)}
                    >
                      <option value="">Select person...</option>
                      {group.participants.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <Button
                  type="submit"
                  variant="outline"
                  disabled={group.hasRevealedAssignments || !personA || !personB}
                >
                  Add Exclusion Pair
                </Button>
              </form>

              <div className="exclusion-list">
                {group.exclusions.length === 0 ? (
                  <p className="field-hint" style={{ marginTop: '0.75rem' }}>
                    No exclusions set—anyone can match with anyone else.
                  </p>
                ) : (
                  group.exclusions.map((ex) => (
                    <div key={ex.id} className="exclusion-pill-row">
                      <span>
                        <strong>{getMemberName(ex.personA)}</strong> ↔{' '}
                        <strong>{getMemberName(ex.personB)}</strong>
                      </span>
                      {!group.hasRevealedAssignments && (
                        <button
                          type="button"
                          className="icon-copy-btn"
                          onClick={() => handleRemoveExclusion(ex.id)}
                          aria-label="Remove exclusion"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <h2 style={{ fontSize: '1.25rem', marginBottom: '0.35rem' }}>
                  Organizer Draw Controls
                </h2>
                <p className="muted-copy" style={{ fontSize: '0.9rem' }}>
                  Participants: <strong>{group.participants.length}</strong> • Budget:{' '}
                  <strong>${group.budget}</strong>
                </p>
              </div>

              {!group.hasRevealedAssignments ? (
                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  onClick={handleGenerateDraw}
                  disabled={working || group.participants.length < 3}
                >
                  <Shuffle size={18} />
                  {isCompleted ? 'Regenerate Draw (Unrevealed)' : 'Generate Secret Santa Draw'}
                </Button>
              ) : (
                <div className="alert alert-info" style={{ marginBottom: 0 }}>
                  <Lock size={18} />
                  <span>
                    At least one participant has already revealed their recipient, so silent
                    full-group redraws are locked.
                  </span>
                </div>
              )}

              {group.participants.length < 3 && (
                <p className="field-hint" style={{ color: 'var(--color-red)' }}>
                  Add at least 3 participants (from Group Details) before generating a draw.
                </p>
              )}

              {isCompleted && (
                <div style={{ borderTop: '1px dashed var(--color-border)', paddingTop: '1rem' }}>
                  <h3 style={{ fontSize: '1.05rem', marginBottom: '0.35rem' }}>
                    <UserX size={16} style={{ verticalAlign: 'text-bottom', marginRight: '0.35rem' }} />
                    Controlled Dropout Reassignment
                  </h3>
                  <p className="field-hint" style={{ marginBottom: '0.7rem' }}>
                    If someone drops out after matches are revealed, splice only their match without
                    changing anyone else&apos;s unaffected assignment.
                  </p>
                  <div className="inline-input-row">
                    <select
                      value={dropoutUserId}
                      onChange={(e) => setDropoutUserId(e.target.value)}
                    >
                      <option value="">Select participant who dropped out...</option>
                      {group.participants
                        .filter((p) => p.id !== group.organizerId)
                        .map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                    </select>
                    <Button
                      type="button"
                      variant="accent"
                      size="sm"
                      disabled={!dropoutUserId || working}
                      onClick={handleDropout}
                    >
                      Reassign
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="card">
            <p className="muted-copy" style={{ margin: 0 }}>
              Group Organizer: <strong>{group.organizer?.name}</strong> • Participants:{' '}
              <strong>{group.participants.length}</strong> • Gift Budget:{' '}
              <strong>${group.budget}</strong>
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
