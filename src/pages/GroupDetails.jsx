import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Gift,
  PartyPopper,
  Save,
  UserPlus,
  Users,
} from 'lucide-react';
import Button from '../components/Button';
import Countdown from '../components/Countdown';
import SantaLoader from '../components/SantaLoader';
import { useAuth } from '../context/AuthContext';
import { getDemoAccounts } from '../services/authService';
import {
  addDemoParticipantToGroup,
  getGroupDetails,
  updateGroupSettings,
} from '../services/groupService';

export default function GroupDetails() {
  const { groupId } = useParams();
  const { user } = useAuth();

  const [group, setGroup] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [selectedDemoUserId, setSelectedDemoUserId] = useState('');
  const [settings, setSettings] = useState({
    name: '',
    budget: '',
    exchangeDate: '',
    description: '',
  });
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([getGroupDetails(groupId, user.id), getDemoAccounts()])
      .then(([details, accounts]) => {
        if (!active) return;
        setGroup(details);
        setAllUsers(accounts);
        setSettings({
          name: details.name,
          budget: String(details.budget),
          exchangeDate: details.exchangeDate,
          description: details.description || '',
        });
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load group details.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [groupId, user.id]);

  if (loading) {
    return (
      <section className="page-section">
        <div className="container">
          <div className="card">
            <SantaLoader label="Loading group details..." variant="page" />
          </div>
        </div>
      </section>
    );
  }

  if (error && !group) {
    return (
      <section className="page-section">
        <div className="container">
          <div className="card">
            <div className="alert alert-error">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
            <Button to="/dashboard" variant="primary">
              Back to Dashboard
            </Button>
          </div>
        </div>
      </section>
    );
  }

  const isOrganizer = group.organizerId === user.id;
  const availableDemoMembers = allUsers.filter(
    (candidate) => !group.participantIds.includes(candidate.id)
  );

  async function handleCopyCode() {
    try {
      await navigator.clipboard.writeText(group.inviteCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setNotice(`Share this invite code with friends: ${group.inviteCode}`);
    }
  }

  async function handleSaveSettings(event) {
    event.preventDefault();
    setError('');
    setNotice('');
    try {
      const updated = await updateGroupSettings(group.id, user.id, settings);
      setGroup(updated);
      setNotice('Group settings saved.');
    } catch (err) {
      setError(err.message || 'Could not update settings.');
    }
  }

  async function handleAddDemoParticipant() {
    if (!selectedDemoUserId) return;
    setError('');
    setNotice('');
    try {
      const updated = await addDemoParticipantToGroup(group.id, user.id, selectedDemoUserId);
      setGroup(updated);
      setSelectedDemoUserId('');
      setNotice('Participant added to the group!');
    } catch (err) {
      setError(err.message || 'Could not add participant.');
    }
  }

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-header-row">
          <div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
              <span className={`pill ${group.drawStatus === 'completed' ? 'pill-forest' : 'pill-gold'}`}>
                {group.drawStatus === 'completed' ? 'Draw Completed' : 'Pending Draw'}
              </span>
              {isOrganizer && <span className="pill pill-red">You are the Organizer</span>}
            </div>
            <h1 style={{ marginBottom: '0.35rem' }}>{group.name}</h1>
            <p className="muted-copy">
              {group.description || 'Festive Secret Santa gift exchange group.'}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.7rem', flexWrap: 'wrap' }}>
            <Button to={`/secret-santa?groupId=${group.id}`} variant="primary">
              <Gift size={17} />
              Secret Santa &amp; Match
            </Button>
            <Button to="/party-hub" variant="outline">
              <PartyPopper size={17} />
              Party Hub
            </Button>
          </div>
        </div>

        {error && (
          <div className="alert alert-error">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}
        {notice && (
          <div className="alert alert-success">
            <CheckCircle2 size={18} />
            <span>{notice}</span>
          </div>
        )}

        <div className="group-overview-strip card" style={{ marginBottom: '1.5rem' }}>
          <div className="overview-stat">
            <span className="field-hint">Gift Budget</span>
            <strong>${group.budget}</strong>
          </div>
          <div className="overview-stat">
            <span className="field-hint">Exchange Date</span>
            <strong>{group.exchangeDate}</strong>
          </div>
          <div className="overview-stat">
            <span className="field-hint">Invitation Code</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <strong style={{ letterSpacing: '0.05em' }}>{group.inviteCode}</strong>
              <button type="button" className="icon-copy-btn" onClick={handleCopyCode} title="Copy code">
                {copied ? <Check size={15} /> : <Copy size={15} />}
              </button>
            </div>
          </div>
          <Countdown targetDate={group.exchangeDate} />
        </div>

        <div className="two-col-grid">
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ fontSize: '1.25rem', marginBottom: 0 }}>
                <Users size={18} style={{ verticalAlign: 'text-bottom', marginRight: '0.45rem' }} />
                Participants ({group.participants.length})
              </h2>
            </div>

            <div className="participant-list">
              {group.participants.map((member) => (
                <div key={member.id} className="participant-row">
                  <span
                    className="demo-avatar"
                    style={{ backgroundColor: member.avatarColor || '#1b4332' }}
                  >
                    {member.name.charAt(0)}
                  </span>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <strong>{member.name}</strong>
                      {member.id === group.organizerId && (
                        <span className="pill pill-red" style={{ fontSize: '0.7rem', padding: '0.15rem 0.5rem' }}>
                          Organizer
                        </span>
                      )}
                      {member.id === user.id && (
                        <span className="pill pill-forest" style={{ fontSize: '0.7rem', padding: '0.15rem 0.5rem' }}>
                          You
                        </span>
                      )}
                    </div>
                    <small style={{ color: 'var(--color-text-muted)' }}>
                      {member.city || 'Remote'}
                      {member.interests ? ` • ${member.interests}` : ''}
                    </small>
                  </div>
                </div>
              ))}
            </div>

            {isOrganizer && availableDemoMembers.length > 0 && group.drawStatus !== 'completed' && (
              <div className="demo-add-member-box">
                <label htmlFor="add-demo-member" style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                  Quick-add demo participant (helpful for testing new groups)
                </label>
                <div className="inline-input-row" style={{ marginTop: '0.4rem' }}>
                  <select
                    id="add-demo-member"
                    value={selectedDemoUserId}
                    onChange={(e) => setSelectedDemoUserId(e.target.value)}
                  >
                    <option value="">Choose a demo friend...</option>
                    {availableDemoMembers.map((candidate) => (
                      <option key={candidate.id} value={candidate.id}>
                        {candidate.name} ({candidate.city})
                      </option>
                    ))}
                  </select>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddDemoParticipant}
                    disabled={!selectedDemoUserId}
                  >
                    <UserPlus size={15} />
                    Add
                  </Button>
                </div>
              </div>
            )}
          </div>

          <div className="card">
            <h2 style={{ fontSize: '1.25rem', marginBottom: '0.4rem' }}>Group Settings</h2>
            <p className="muted-copy" style={{ fontSize: '0.9rem', marginBottom: '1rem' }}>
              {isOrganizer
                ? 'As organizer, you can update the budget, date, or group details.'
                : 'Only the group organizer can modify group settings.'}
            </p>

            <form onSubmit={handleSaveSettings} className="form-stack">
              <div className="form-field">
                <label htmlFor="set-name">Group name</label>
                <input
                  id="set-name"
                  type="text"
                  value={settings.name}
                  disabled={!isOrganizer}
                  onChange={(e) => setSettings((p) => ({ ...p, name: e.target.value }))}
                />
              </div>

              <div className="form-row-2">
                <div className="form-field">
                  <label htmlFor="set-budget">Budget ($ USD)</label>
                  <input
                    id="set-budget"
                    type="number"
                    min="1"
                    value={settings.budget}
                    disabled={!isOrganizer}
                    onChange={(e) => setSettings((p) => ({ ...p, budget: e.target.value }))}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="set-date">Exchange date</label>
                  <input
                    id="set-date"
                    type="date"
                    value={settings.exchangeDate}
                    disabled={!isOrganizer}
                    onChange={(e) => setSettings((p) => ({ ...p, exchangeDate: e.target.value }))}
                  />
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="set-desc">Description</label>
                <textarea
                  id="set-desc"
                  rows={2}
                  value={settings.description}
                  disabled={!isOrganizer}
                  onChange={(e) => setSettings((p) => ({ ...p, description: e.target.value }))}
                />
              </div>

              {isOrganizer && (
                <Button type="submit" variant="primary">
                  <Save size={16} />
                  Save Group Settings
                </Button>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
