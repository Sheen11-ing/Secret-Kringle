import { useEffect, useState } from 'react';
import { Gift, Heart, PartyPopper, Plus, ShoppingBag, Sparkles, Ticket } from 'lucide-react';
import Button from '../components/Button';
import Countdown from '../components/Countdown';
import GroupCard from '../components/GroupCard';
import SantaLoader from '../components/SantaLoader';
import { useAuth } from '../context/AuthContext';
import { getMyGroups } from '../services/groupService';

export default function Dashboard() {
  const { user } = useAuth();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getMyGroups(user.id)
      .then((list) => {
        if (active) setGroups(list);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user.id]);

  const upcomingGroup = [...groups].sort((a, b) =>
    a.exchangeDate.localeCompare(b.exchangeDate)
  )[0];

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-header-row">
          <div>
            <span className="pill pill-gold">Festive Dashboard</span>
            <h1 style={{ marginTop: '0.55rem', marginBottom: '0.35rem' }}>
              Welcome back, {user.name.split(' ')[0]}!
            </h1>
            <p className="muted-copy">
              Manage your Secret Santa exchanges, check budgets, and jump into holiday activities.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Button to="/join-group" variant="outline">
              <Ticket size={17} />
              Join a Group
            </Button>
            <Button to="/create-group" variant="primary">
              <Plus size={17} />
              Create a Group
            </Button>
          </div>
        </div>

        <div className="dashboard-summary-grid">
          <div className="card summary-highlight-card">
            <div>
              <span className="pill pill-forest" style={{ marginBottom: '0.6rem' }}>
                Next Gift Exchange
              </span>
              {upcomingGroup ? (
                <>
                  <h2 style={{ fontSize: '1.35rem', marginBottom: '0.25rem' }}>
                    {upcomingGroup.name}
                  </h2>
                  <p className="muted-copy" style={{ fontSize: '0.9rem' }}>
                    Exchange on {upcomingGroup.exchangeDate} • Budget ${upcomingGroup.budget}
                  </p>
                </>
              ) : (
                <>
                  <h2 style={{ fontSize: '1.35rem', marginBottom: '0.25rem' }}>
                    No Exchange Scheduled Yet
                  </h2>
                  <p className="muted-copy" style={{ fontSize: '0.9rem' }}>
                    Create a Christmas group or join one using an invite code.
                  </p>
                </>
              )}
            </div>
            {upcomingGroup && <Countdown targetDate={upcomingGroup.exchangeDate} />}
          </div>

          <div className="card quick-links-card">
            <h2 style={{ fontSize: '1.15rem', marginBottom: '0.85rem' }}>Quick Shortcuts</h2>
            <div className="quick-links-grid">
              <Button to="/wishlist" variant="outline" size="sm">
                <Heart size={15} />
                My Wishlist
              </Button>
              <Button to="/secret-santa" variant="outline" size="sm">
                <Gift size={15} />
                Secret Santa
              </Button>
              <Button to="/gift-assistant" variant="outline" size="sm">
                <Sparkles size={15} />
                AI Gift Ideas
              </Button>
              <Button to="/party-hub" variant="outline" size="sm">
                <PartyPopper size={15} />
                Party Hub
              </Button>
              <Button to="/shop" variant="gold" size="sm" style={{ gridColumn: '1 / -1' }}>
                <ShoppingBag size={15} />
                Shop Now — Holiday Gift Marketplace
              </Button>
            </div>
          </div>
        </div>

        <div style={{ marginTop: '2.25rem' }}>
          <div className="section-subhead">
            <h2 style={{ marginBottom: 0 }}>Your Christmas Groups ({groups.length})</h2>
          </div>

          {loading ? (
            <div className="card">
              <SantaLoader label="Loading your Christmas groups..." variant="page" />
            </div>
          ) : groups.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '2.5rem 1.5rem' }}>
              <h3>You haven&apos;t joined any Christmas groups yet</h3>
              <p className="muted-copy" style={{ maxWidth: '46ch', margin: '0.5rem auto 1.35rem' }}>
                Start a new Secret Santa exchange for your friends or family, or enter an invite
                code from an organizer.
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.8rem', flexWrap: 'wrap' }}>
                <Button to="/create-group" variant="primary">
                  Create a Group
                </Button>
                <Button to="/join-group" variant="outline">
                  Join with Invite Code
                </Button>
              </div>
            </div>
          ) : (
            <div className="groups-grid">
              {groups.map((group) => (
                <GroupCard key={group.id} group={group} currentUserId={user.id} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
