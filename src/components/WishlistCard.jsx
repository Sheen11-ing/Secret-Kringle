import { ExternalLink, Pencil, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import Button from './Button';

export default function WishlistCard({
  item,
  editable = false,
  onEdit,
  onDelete,
  showShopAction = false,
  shopBudget,
  recipientName,
}) {
  const shopUrl = `/shop?q=${encodeURIComponent(item.title)}${
    shopBudget ? `&budget=${encodeURIComponent(shopBudget)}` : ''
  }${recipientName ? `&recipient=${encodeURIComponent(recipientName)}` : ''}`;

  return (
    <article className="card card-interactive wishlist-card">
      <div className="wishlist-card-head">
        <span className="pill pill-forest">
          <Tag size={13} />
          {item.preference || 'General'}
        </span>
        {item.price !== null && item.price !== undefined && (
          <span className="pill pill-gold">${item.price}</span>
        )}
      </div>

      <h3 style={{ fontSize: '1.15rem', marginBottom: '0.35rem' }}>{item.title}</h3>

      {item.description && (
        <p className="muted-copy" style={{ fontSize: '0.9rem', marginBottom: '0.85rem' }}>
          {item.description}
        </p>
      )}

      <div className="wishlist-card-footer">
        {item.link ? (
          <a
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
            className="wishlist-ext-link"
          >
            <ExternalLink size={15} />
            <span>View Gift Link</span>
          </a>
        ) : (
          <span className="field-hint">No link added</span>
        )}

        {showShopAction && (
          <Button to={shopUrl} variant="gold" size="sm">
            <ShoppingBag size={14} />
            Find This Gift
          </Button>
        )}

        {editable && (
          <div style={{ display: 'flex', gap: '0.45rem' }}>
            <Button variant="ghost" size="sm" onClick={() => onEdit(item)} aria-label={`Edit ${item.title}`}>
              <Pencil size={14} />
              Edit
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(item.id)}
              aria-label={`Delete ${item.title}`}
              style={{ color: '#f4b6bc' }}
            >
              <Trash2 size={14} />
              Remove
            </Button>
          </div>
        )}
      </div>
    </article>
  );
}
