import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import BookCard from '../components/BookCard';

export default function StudentDashboard({ user, onLogout }) {
  const [books, setBooks] = useState([]);
  const [records, setRecords] = useState([]);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/api/books').then((r) => setBooks(r.data));
    api.get(`/api/borrow/student/${user.id}`).then((r) => setRecords(r.data));
  }, [user.id]);

  const categories = ['All', 'Academic', 'Literature', 'Science', 'History', 'Technology'];
  let filtered = category === 'All' ? books : books.filter((b) => b.category === category);
  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.bookCode.toLowerCase().includes(q)
    );
  }

  const totalDue = records
    .filter((r) => r.fineAmount > 0 && !r.finePaid)
    .reduce((sum, r) => sum + r.fineAmount, 0);

  const activeBorrowed = records.filter((r) => r.status === 'BORROWED').length;

  return (
    <div>
      <Navbar
        user={user}
        onLogout={onLogout}
        links={[{ to: '/student', label: 'Library' }, { to: '/student/history', label: 'My Borrow History' }]}
      />
      <div style={{ padding: '24px', maxWidth: '1400px', margin: '0 auto' }}>
        <div style={styles.headerRow}>
          <div>
            <h2 style={{ margin: 0 }}>📚 Book Library</h2>
            <p style={{ color: '#6b7280', margin: '4px 0 0', fontSize: '14px' }}>
              Active Borrowed: <b>{activeBorrowed}</b> · Total Books: <b>{books.length}</b>
            </p>
          </div>
          <div style={styles.dueBox}>
            Outstanding Fine: <b style={{ color: '#c00' }}>₹{totalDue.toFixed(2)}</b>
          </div>
        </div>

        <input
          style={styles.search}
          placeholder="🔍 Search by title, author, or book ID (e.g. BK000001)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div style={styles.filterRow}>
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              style={{
                ...styles.filterBtn,
                background: category === c ? '#1976d2' : '#fff',
                color: category === c ? '#fff' : '#333',
              }}
            >
              {c}
            </button>
          ))}
        </div>

        <div style={styles.grid}>
          {filtered.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>

        {filtered.length === 0 && (
          <p style={{ textAlign: 'center', color: '#9ca3af', padding: '40px' }}>
            No books found matching your search.
          </p>
        )}

        <div style={{ textAlign: 'center', marginTop: '30px' }}>
          <Link to="/student/history">
            <button style={styles.historyBtn}>📋 View My Borrow History →</button>
          </Link>
        </div>
      </div>
    </div>
  );
}

const styles = {
  headerRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' },
  dueBox: { background: '#fff7ed', padding: '12px 18px', borderRadius: '10px',
    fontSize: '14px', border: '1px solid #fdba74', fontWeight: 600 },
  search: { width: '100%', padding: '13px', borderRadius: '10px',
    border: '1px solid #d1d5db', marginBottom: '16px', fontSize: '14px',
    boxSizing: 'border-box', outline: 'none' },
  filterRow: { display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' },
  filterBtn: { padding: '7px 16px', borderRadius: '20px', border: '1px solid #d1d5db',
    cursor: 'pointer', fontSize: '13px', fontWeight: 600 },
  // 5 cards per line on desktop
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
    gap: '18px',
  },
  historyBtn: { padding: '12px 24px', background: '#111827', color: '#fff',
    border: 'none', borderRadius: '10px', fontWeight: 700, cursor: 'pointer', fontSize: '14px' },
};