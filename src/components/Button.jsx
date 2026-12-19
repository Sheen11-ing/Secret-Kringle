import { Link } from 'react-router-dom';
import SantaLoader from './SantaLoader';

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  to,
  type = 'button',
  loading = false,
  className = '',
  disabled = false,
  ...props
}) {
  const classes = `btn btn-${variant} btn-${size} ${className}`.trim();

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} disabled={disabled || loading} {...props}>
      {loading && <SantaLoader variant="button" />}
      {children}
    </button>
  );
}
