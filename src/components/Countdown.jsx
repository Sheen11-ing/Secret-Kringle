import { useEffect, useState } from 'react';
import { CalendarClock } from 'lucide-react';

function calculateRemaining(targetDateStr) {
  const target = new Date(`${targetDateStr}T18:00:00`);
  const diff = target.getTime() - Date.now();
  if (Number.isNaN(diff)) {
    return { valid: false };
  }
  if (diff <= 0) {
    return { valid: true, isPast: true, days: 0, hours: 0, minutes: 0 };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  return { valid: true, isPast: false, days, hours, minutes };
}

export default function Countdown({ targetDate, compact = false }) {
  const [remaining, setRemaining] = useState(() => calculateRemaining(targetDate));

  useEffect(() => {
    setRemaining(calculateRemaining(targetDate));
    const timer = setInterval(() => {
      setRemaining(calculateRemaining(targetDate));
    }, 60000);
    return () => clearInterval(timer);
  }, [targetDate]);

  if (!remaining.valid) return null;

  if (remaining.isPast) {
    return (
      <span className="countdown-chip past">
        <CalendarClock size={14} />
        <span>Exchange Day Arrived!</span>
      </span>
    );
  }

  if (compact) {
    return (
      <span className="countdown-chip">
        <CalendarClock size={14} />
        <span>
          {remaining.days}d {remaining.hours}h left
        </span>
      </span>
    );
  }

  return (
    <div className="countdown-box" aria-label="Gift exchange countdown">
      <div className="countdown-unit">
        <strong>{remaining.days}</strong>
        <span>Days</span>
      </div>
      <div className="countdown-unit">
        <strong>{remaining.hours}</strong>
        <span>Hours</span>
      </div>
      <div className="countdown-unit">
        <strong>{remaining.minutes}</strong>
        <span>Mins</span>
      </div>
    </div>
  );
}
