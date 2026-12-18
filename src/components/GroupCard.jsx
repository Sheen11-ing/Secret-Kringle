import { Calendar, DollarSign, Gift, Users } from 'lucide-react';
import Button from './Button';
import Countdown from './Countdown';

export default function GroupCard({ group, currentUserId }) {
  const isOrganizer = group.organizerId === currentUserId;
  const isCompleted = group.drawStatus === 'completed';

  return (
    <article className="card card-interactive group-card">
      <div className="group-card-top">
        <div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.45rem' }}>
            <span className={`pill ${isCompleted ? 'pill-forest' : 'pill-gold'}`}>
              {isCompleted ? 'Draw Completed' : 'Pending Draw'}
            </span>
            {isOrganizer && <span className="pill pill-red">Organizer</span>}
          </div>
          <h3 style={{ marginBottom: '0.25rem' }}>{group.name}</h3>
        </div>
        <Countdown targetDate={group.exchangeDate} compact />
      </div>

      {group.description && (
        <p className="muted-copy" style={{ fontSize: '0.9rem' }}>
          {group.description}
        </p>
      )}

      <div className="group-meta-grid">
        <div className="group-meta-item">
          <DollarSign size={15} />
          <span>Budget: ${group.budget}</span>
        </div>
        <div className="group-meta-item">
          <Users size={15} />
          <span>{group.participants.length} Participants</span>
        </div>
        <div className="group-meta-item">
          <Calendar size={15} />
          <span>{group.exchangeDate}</span>
        </div>
        <div className="group-meta-item">
          <Gift size={15} />
          <span>Code: {group.inviteCode}</span>
        </div>
      </div>

      <div className="group-card-actions">
        <Button to={`/groups/${group.id}`} variant="outline" size="sm">
          Group Details
        </Button>
        <Button to={`/secret-santa?groupId=${group.id}`} variant="primary" size="sm">
          {isCompleted ? 'View My Match' : 'Secret Santa'}
        </Button>
      </div>
    </article>
  );
}
