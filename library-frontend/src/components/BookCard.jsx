import React from 'react';

export default function BookCard({ book, onBorrow, showBorrowBtn }) {
  const out = book.availableQuantity <= 0;
  return (
    <div
      style={styles.card}
      onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-6px)')}
      onMouseLeave={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
    >
      <div style={styles.coverBox}>
        {book.coverUrl ? (
          <img src={`http://localhost:8080${book.coverUrl}`} alt={book.title} style={styles.cover} />
        ) : (
          <span style={{ fontSize: '46px' }}>📘</span>
        )}
        {out && <div style={styles.outBadge}>OUT OF STOCK</div>}
      </div>

      <h6 style={styles.title} title={book.title}>{book.title}</h6>
      <p style={styles.author}>{book.author}</p>

      <div style={styles.row}>
        <span style={styles.badge}>{book.category}</span>
        <span style={styles.stock}>{book.availableQuantity}/{book.totalQuantity}</span>
      </div>

      <p style={styles.code}>#{book.bookCode}</p>

      {showBorrowBtn && (
        <button
          onClick={() => onBorrow && onBorrow(book)}
          disabled={out}
          style={{ ...styles.btn, background: out ? '#bdbdbd' : '#1976d2', cursor: out ? 'not-allowed' : 'pointer' }}
        >
          {out ? 'Unavailable' : 'Issue Book'}
        </button>
      )}
    </div>
  );
}

const styles = {
  card: {
    border: '1px solid #e5e7eb',
    borderRadius: '14px',
    padding: '14px',
    width: '100%',
    boxShadow: '0 4px 14px rgba(0,0,0,0.06)',
    transition: 'transform 0.25s, box-shadow 0.25s',
    background: '#fff',
    display: 'flex',
    flexDirection: 'column',
  },
  coverBox: {
    height: '190px', background: '#f3f4f6', borderRadius: '10px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    marginBottom: '10px', overflow: 'hidden', position: 'relative',
  },
  cover: { width: '100%', height: '100%', objectFit: 'cover' },
  outBadge: {
    position: 'absolute', top: '8px', left: '8px', background: '#ef4444',
    color: '#fff', fontSize: '10px', padding: '3px 8px', borderRadius: '6px',
    fontWeight: 700, letterSpacing: 0.5,
  },
  title: { margin: '0 0 3px', fontSize: '14px', fontWeight: 700, color: '#111827',
           whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  author: { margin: '0 0 8px', color: '#6b7280', fontSize: '12px' },
  row: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  badge: { background: '#e8f5e9', color: '#2e7d32', padding: '2px 8px',
           borderRadius: '12px', fontSize: '11px', fontWeight: 600 },
  stock: { fontSize: '12px', color: '#9ca3af' },
  code: { fontSize: '10px', color: '#9ca3af', margin: '6px 0 0' },
  btn: { marginTop: '10px', width: '100%', padding: '9px', color: '#fff',
         border: 'none', borderRadius: '9px', fontWeight: 700, fontSize: '13px' },
};