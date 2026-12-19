import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import Navbar from '../components/Navbar';

export default function AdminDashboard({ user, onLogout }) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/api/admin/reports').then((r) => setStats(r.data));
  }, []);

  const links = [
    { to: '/admin', label: 'Dashboard' },
    { to: '/admin/librarians', label: 'Librarians' },
    { to: '/admin/reports', label: 'Reports' },
    { to: '/admin/settings', label: 'Settings' },
    { to: '/admin/profile', label: 'Profile' },
    { to: '/admin/students', label: 'Students' },
  ];

  return (
    <div>
      <Navbar user={user} onLogout={onLogout} links={links} />
      <div style={{ padding: '24px', maxWidth: '1300px', margin: '0 auto' }}>
        <h2 style={{ marginBottom: '20px' }}>⚙️ Admin Dashboard</h2>

        {!stats ? (
          <p>Loading...</p>
        ) : (
          <>
            <div style={styles.grid}>
              <StatCard title="Total Books" value={stats.totalBooks} color="#1976d2" icon="📚" />
              <StatCard title="Total Students" value={stats.totalStudents} color="#7b1fa2" icon="🎓" />
              <StatCard title="Total Librarians" value={stats.totalLibrarians} color="#00897b" icon="🧑‍💼" />
              <StatCard title="Issued Books" value={stats.totalIssuedBooks} color="#f57c00" icon="📤" />
              <StatCard title="Available Copies" value={stats.availableBooks} color="#388e3c" icon="✅" />
              <StatCard title="Overdue" value={stats.overdueBooks} color="#c62828" icon="⚠️" />
              <StatCard title="Fine Collected" value={`₹${stats.totalFineCollected.toFixed(2)}`} color="#6d4c41" icon="💰" />
            </div>

            <div style={styles.quickLinks}>
              <Link to="/admin/librarians" style={styles.quickCard}>
                <h3>🧑‍💼 Manage Librarians</h3>
                <p>Add, update, delete librarians</p>
              </Link>
              <Link to="/admin/reports" style={styles.quickCard}>
                <h3>📈 Reports</h3>
                <p>Monthly issue & return, top books</p>
              </Link>
              <Link to="/admin/settings" style={styles.quickCard}>
                <h3>⚙️ Library Settings</h3>
                <p>Borrow days, fine rate, etc.</p>
              </Link>
              <Link to="/admin/profile" style={styles.quickCard}>
                <h3>👤 Profile</h3>
                <p>Update details / change password</p>
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function StatCard({ title, value, color, icon }) {
  return (
    <div style={{ ...styles.statCard, borderLeft: `6px solid ${color}` }}>
      <div style={{ fontSize: '26px' }}>{icon}</div>
      <div>
        <p style={{ margin: 0, color: '#6b7280', fontSize: '13px' }}>{title}</p>
        <h2 style={{ margin: '2px 0 0', color }}>{value}</h2>
      </div>
    </div>
  );
}

const styles = {
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: '16px' },
  statCard: { background: '#fff', padding: '16px', borderRadius: '12px',
    display: 'flex', gap: '12px', alignItems: 'center',
    boxShadow: '0 4px 14px rgba(0,0,0,0.06)' },
  quickLinks: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
    gap: '16px', marginTop: '32px' },
  quickCard: { background: '#fff', padding: '20px', borderRadius: '12px',
    boxShadow: '0 4px 14px rgba(0,0,0,0.06)', textDecoration: 'none',
    color: '#111', display: 'block', transition: 'transform 0.2s' },
};