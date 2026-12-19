import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import Navbar from '../components/Navbar';

export default function Reports({ user, onLogout }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get('/api/admin/reports')
      .then((r) => {
        setData(r.data);
        setError('');
      })
      .catch((err) => {
        setError(err.response?.data?.message || 'Failed to load reports');
      })
      .finally(() => setLoading(false));
  }, []);

  const links = [
    { to: '/admin', label: 'Dashboard' },
    { to: '/admin/librarians', label: 'Librarians' },
    { to: '/admin/reports', label: 'Reports' },
    { to: '/admin/settings', label: 'Settings' },
    { to: '/admin/profile', label: 'Profile' },
    { to: '/admin/students', label: 'Students' },
  ];

  if (loading) {
    return (
      <div>
        <Navbar user={user} onLogout={onLogout} links={links} />
        <div style={{ padding: '40px', textAlign: 'center', color: '#6b7280' }}>
          Loading reports...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <Navbar user={user} onLogout={onLogout} links={links} />
        <div style={{ padding: '40px', textAlign: 'center', color: '#b91c1c' }}>
          ❌ {error}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div>
        <Navbar user={user} onLogout={onLogout} links={links} />
        <div style={{ padding: '40px', textAlign: 'center', color: '#6b7280' }}>
          No data available.
        </div>
      </div>
    );
  }

  // Safe access
  const monthlyIssue = data.monthlyIssueReport || {};
  const monthlyReturn = data.monthlyReturnReport || {};
  const mostBorrowed = Array.isArray(data.mostBorrowedBooks)
    ? data.mostBorrowedBooks
    : [];

  return (
    <div>
      <Navbar user={user} onLogout={onLogout} links={links} />
      <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
        <h2 style={{ marginBottom: '20px' }}>📈 Reports</h2>

        {/* Summary Cards */}
        <div style={styles.summaryGrid}>
          <SummaryCard label="Total Books" value={data.totalBooks} color="#1976d2" />
          <SummaryCard label="Total Students" value={data.totalStudents} color="#7b1fa2" />
          <SummaryCard label="Total Librarians" value={data.totalLibrarians} color="#00897b" />
          <SummaryCard label="Issued Books" value={data.totalIssuedBooks} color="#f57c00" />
          <SummaryCard label="Available Copies" value={data.availableBooks} color="#388e3c" />
          <SummaryCard label="Overdue Books" value={data.overdueBooks} color="#c62828" />
          <SummaryCard
            label="Fine Collected"
            value={`₹${(data.totalFineCollected || 0).toFixed(2)}`}
            color="#6d4c41"
          />
        </div>

        {/* Monthly Issue */}
        <div style={styles.card}>
          <h3>Monthly Issue Report</h3>
          {Object.keys(monthlyIssue).length === 0 ? (
            <p style={styles.empty}>No issue records yet.</p>
          ) : (
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Month</th>
                  <th style={styles.th}>Books Issued</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(monthlyIssue).map(([m, c]) => (
                  <tr key={m}>
                    <td style={styles.td}>{m}</td>
                    <td style={styles.td}>{c}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Monthly Return */}
        <div style={styles.card}>
          <h3>Monthly Return Report</h3>
          {Object.keys(monthlyReturn).length === 0 ? (
            <p style={styles.empty}>No return records yet.</p>
          ) : (
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Month</th>
                  <th style={styles.th}>Books Returned</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(monthlyReturn).map(([m, c]) => (
                  <tr key={m}>
                    <td style={styles.td}>{m}</td>
                    <td style={styles.td}>{c}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Most Borrowed */}
        <div style={styles.card}>
          <h3>Most Borrowed Books</h3>
          {mostBorrowed.length === 0 ? (
            <p style={styles.empty}>No borrow data yet.</p>
          ) : (
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Book</th>
                  <th style={styles.th}>Times Borrowed</th>
                </tr>
              </thead>
              <tbody>
                {mostBorrowed.map((item, idx) => {
                  // Handle both ["Title", count] and { title, count } formats
                  let title = '';
                  let count = 0;
                  if (Array.isArray(item)) {
                    title = item[0];
                    count = item[1];
                  } else if (item && typeof item === 'object') {
                    title = item.title || item.book || JSON.stringify(item);
                    count = item.count || item.times || 0;
                  }
                  return (
                    <tr key={idx}>
                      <td style={styles.td}>{title}</td>
                      <td style={styles.td}>{count}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ label, value, color }) {
  return (
    <div style={{ ...styles.summaryCard, borderLeft: `6px solid ${color}` }}>
      <p style={styles.summaryLabel}>{label}</p>
      <h2 style={{ ...styles.summaryValue, color }}>{value ?? 0}</h2>
    </div>
  );
}

const styles = {
  summaryGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
    gap: '14px',
    marginBottom: '24px',
  },
  summaryCard: {
    background: '#fff',
    padding: '16px',
    borderRadius: '12px',
    boxShadow: '0 4px 14px rgba(0,0,0,0.06)',
  },
  summaryLabel: { margin: 0, color: '#6b7280', fontSize: '12px' },
  summaryValue: { margin: '6px 0 0', fontSize: '22px' },
  card: {
    background: '#fff',
    padding: '20px',
    borderRadius: '12px',
    boxShadow: '0 4px 14px rgba(0,0,0,0.06)',
    marginBottom: '20px',
  },
  table: { width: '100%', borderCollapse: 'collapse', marginTop: '10px' },
  th: { padding: '10px', textAlign: 'left', fontSize: '12px', color: '#6b7280',
        borderBottom: '1px solid #f1f5f9' },
  td: { padding: '10px', fontSize: '13px', borderBottom: '1px solid #f1f5f9' },
  empty: { color: '#9ca3af', fontSize: '13px', padding: '10px 0' },
};