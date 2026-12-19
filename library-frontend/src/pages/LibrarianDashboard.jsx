import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import BookCard from '../components/BookCard';
import BorrowModal from '../components/BorrowModal';

export default function LibrarianDashboard({ user, onLogout }) {
  const [books, setBooks] = useState([]);
  const [records, setRecords] = useState([]);
  const [selectedBook, setSelectedBook] = useState(null);
  const [msg, setMsg] = useState('');
  const [search, setSearch] = useState('');

  const load = () => {
    api.get('/api/books').then((r) => setBooks(r.data));
    api.get('/api/borrow/all').then((r) => setRecords(r.data));
  };
  useEffect(load, []);

  const returnBook = async (id) => {
    try {
      const res = await api.post(`/api/borrow/return/${id}`);
      setMsg(`✅ Returned. Fine: ₹${res.data.fineAmount}`);
      load();
    } catch (err) {
      setMsg('❌ ' + (err.response?.data?.message || 'Error'));
    }
  };

  const payFine = async (id) => {
    if (!window.confirm('Confirm payment received?')) return;
    try {
      await api.post(`/api/borrow/pay-fine/${id}`);
      setMsg('✅ Payment marked as PAID');
      load();
    } catch (err) {
      setMsg('❌ ' + (err.response?.data?.message || 'Error'));
    }
  };

  const filteredBooks = search
    ? books.filter(
        (b) =>
          b.title.toLowerCase().includes(search.toLowerCase()) ||
          b.bookCode.toLowerCase().includes(search.toLowerCase())
      )
    : books;

  return (
    <div>
      <Navbar
        user={user}
        onLogout={onLogout}
        links={[
          { to: '/librarian', label: 'Dashboard' },
          { to: '/librarian/books', label: 'Manage Books' },
          { to: '/librarian/students', label: 'Students' },
        ]}
      />
      <div style={{ padding: '24px', maxWidth: '1400px', margin: '0 auto' }}>
        <div style={styles.headerRow}>
          <h2>Librarian Dashboard</h2>
          <div style={styles.statsBox}>
            Books: <b>{books.length}</b> · Records: <b>{records.length}</b>
          </div>
        </div>
        {msg && <div style={styles.msg}>{msg}</div>}

        <h3 style={{ marginTop: '24px' }}>Issue a Book</h3>
        <input
          style={styles.search}
          placeholder="🔍 Search books by title or book code (BK000001)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div style={styles.grid}>
          {filteredBooks.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              showBorrowBtn={true}
              onBorrow={(b) => setSelectedBook(b)}
            />
          ))}
        </div>

        {selectedBook && (
          <BorrowModal
            book={selectedBook}
            onClose={() => setSelectedBook(null)}
            onSuccess={load}
          />
        )}

        <h3 style={{ marginTop: '40px' }}>📋 All Issued Books — Complete Records</h3>
        <div style={styles.tableWrap}>
          <table style={styles.table}>
            <thead>
              <tr style={{ background: '#f9fafb' }}>
                <th style={styles.th}>Student</th>
                <th style={styles.th}>Unique ID</th>
                <th style={styles.th}>Book</th>
                <th style={styles.th}>Borrow</th>
                <th style={styles.th}>Due</th>
                <th style={styles.th}>Return</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Overdue</th>
                <th style={styles.th}>Fine</th>
                <th style={styles.th}>Payment</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {records.length === 0 ? (
                <tr><td colSpan="11" style={{ ...styles.td, textAlign: 'center', color: '#9ca3af' }}>No records.</td></tr>
              ) : records.map((r) => {
                const isBorrowed = r.status === 'BORROWED';
                const hasFine = r.fineAmount > 0;
                return (
                  <tr key={r.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={styles.td}><b>{r.studentName}</b></td>
                    <td style={{ ...styles.td, color: '#1976d2', fontWeight: 700 }}>{r.studentCode}</td>
                    <td style={styles.td}>{r.bookTitle}</td>
                    <td style={styles.td}>{r.borrowDate}</td>
                    <td style={styles.td}>{r.dueDate}</td>
                    <td style={styles.td}>{r.returnDate || '—'}</td>
                    <td style={styles.td}>
                      <span style={{
                        padding: '3px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 700,
                        background: isBorrowed ? '#fef3c7' : '#dcfce7',
                        color: isBorrowed ? '#92400e' : '#166534',
                      }}>{r.status}</span>
                    </td>
                    <td style={styles.td}>{r.overdueDays > 0 ? <span style={{ color: '#c00', fontWeight: 700 }}>{r.overdueDays}d</span> : '—'}</td>
                    <td style={{ ...styles.td, color: hasFine ? '#c00' : '#16a34a', fontWeight: 700 }}>
                      ₹{r.fineAmount?.toFixed(2)}
                    </td>
                    <td style={styles.td}>
                      {!hasFine ? '—' : r.finePaid
                        ? <span style={styles.paidBadge}>PAID ✅</span>
                        : <span style={styles.pendingBadge}>PENDING</span>}
                    </td>
                    <td style={styles.td}>
                      {isBorrowed && (
                        <button style={styles.returnBtn} onClick={() => returnBook(r.id)}>Return</button>
                      )}
                      {hasFine && !r.finePaid && (
                        <button style={styles.payBtn} onClick={() => payFine(r.id)}>Mark Paid</button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const styles = {
  headerRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  statsBox: { background: '#eff6ff', padding: '10px 16px', borderRadius: '10px',
    border: '1px solid #bfdbfe', fontSize: '14px' },
  search: { width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #d1d5db',
    marginBottom: '18px', fontSize: '14px', boxSizing: 'border-box' },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
    gap: '18px',
  },
  tableWrap: { background: '#fff', borderRadius: '12px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)', overflowX: 'auto', marginTop: '12px' },
  table: { width: '100%', borderCollapse: 'collapse', minWidth: '1100px' },
  th: { padding: '12px 10px', textAlign: 'left', fontSize: '12px', color: '#6b7280',
    textTransform: 'uppercase', fontWeight: 700 },
  td: { padding: '12px 10px', fontSize: '13px' },
  paidBadge: { background: '#dcfce7', color: '#166534', padding: '3px 10px',
    borderRadius: '12px', fontSize: '11px', fontWeight: 700 },
  pendingBadge: { background: '#fee2e2', color: '#b91c1c', padding: '3px 10px',
    borderRadius: '12px', fontSize: '11px', fontWeight: 700 },
  returnBtn: { padding: '6px 10px', background: '#1976d2', color: '#fff',
    border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: 600, marginRight: '4px' },
  payBtn: { padding: '6px 10px', background: '#16a34a', color: '#fff',
    border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: 600 },
  msg: { background: '#dcfce7', color: '#166534', padding: '10px',
    borderRadius: '8px', marginBottom: '14px', fontWeight: 600 },
};