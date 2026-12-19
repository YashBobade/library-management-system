import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import Navbar from '../components/Navbar';

export default function Settings({ user, onLogout }) {
  const [s, setS] = useState(null);
  const [msg, setMsg] = useState('');

  useEffect(() => { api.get('/api/admin/settings').then((r) => setS(r.data)); }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      await api.put('/api/admin/settings', s);
      setMsg('✅ Settings saved');
    } catch { setMsg('❌ Failed'); }
  };

  if (!s) return <p style={{ padding: '24px' }}>Loading...</p>;

  return (
    <div>
      <Navbar user={user} onLogout={onLogout} links={[
        { to: '/admin', label: 'Dashboard' },
        { to: '/admin/librarians', label: 'Librarians' },
        { to: '/admin/reports', label: 'Reports' },
        { to: '/admin/settings', label: 'Settings' },
        { to: '/admin/profile', label: 'Profile' },
        { to: '/admin/students', label: 'Students' },
      ]} />
      <div style={{ padding: '24px', maxWidth: '700px', margin: '0 auto' }}>
        <h2>⚙️ Library Settings</h2>
        {msg && <div style={styles.msg}>{msg}</div>}

        <form onSubmit={save} style={styles.form}>
          <label style={styles.label}>Library Name</label>
          <input style={styles.input} value={s.libraryName}
                 onChange={(e) => setS({ ...s, libraryName: e.target.value })} />

          <label style={styles.label}>Contact Email</label>
          <input style={styles.input} value={s.contactEmail}
                 onChange={(e) => setS({ ...s, contactEmail: e.target.value })} />

          <label style={styles.label}>Default Borrow Days</label>
          <input style={styles.input} type="number" value={s.borrowDays}
                 onChange={(e) => setS({ ...s, borrowDays: Number(e.target.value) })} />

          <label style={styles.label}>Fine per Day (₹)</label>
          <input style={styles.input} type="number" step="0.5" value={s.finePerDay}
                 onChange={(e) => setS({ ...s, finePerDay: Number(e.target.value) })} />

          <label style={styles.label}>Max Books per Student</label>
          <input style={styles.input} type="number" value={s.maxBooksPerStudent}
                 onChange={(e) => setS({ ...s, maxBooksPerStudent: Number(e.target.value) })} />

          <button style={styles.btn} type="submit">Save Settings</button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  form: { background: '#fff', padding: '24px', borderRadius: '12px',
    boxShadow: '0 4px 14px rgba(0,0,0,0.06)', display: 'flex', flexDirection: 'column' },
  label: { fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '4px' },
  input: { padding: '10px', borderRadius: '6px', border: '1px solid #d1d5db',
    marginBottom: '14px', fontSize: '14px' },
  btn: { padding: '12px', background: '#1976d2', color: '#fff', border: 'none',
    borderRadius: '6px', cursor: 'pointer', fontWeight: 700 },
  msg: { background: '#dcfce7', color: '#166534', padding: '10px',
    borderRadius: '8px', marginBottom: '14px', fontWeight: 600 },
};