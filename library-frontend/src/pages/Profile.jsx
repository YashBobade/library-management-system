import React, { useState } from 'react';
import api from '../api/axios';
import Navbar from '../components/Navbar';

export default function Profile({ user, onLogout }) {
  const [form, setForm] = useState({ fullName: user.fullName || '', email: user.email || '' });
  const [pw, setPw] = useState({ oldPassword: '', newPassword: '' });
  const [msg, setMsg] = useState('');

  const updateProfile = async (e) => {
    e.preventDefault();
    await api.put(`/api/users/${user.id}`, form);
    setMsg('✅ Profile updated');
  };

  const changePassword = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/api/users/${user.id}/change-password`, pw);
      setMsg('✅ Password changed');
      setPw({ oldPassword: '', newPassword: '' });
    } catch (err) {
      setMsg('❌ ' + (err.response?.data?.message || 'Failed'));
    }
  };

  const links = user.role === 'ADMIN'
    ? [{ to: '/admin', label: 'Dashboard' }, { to: '/admin/profile', label: 'Profile' }]
    : [{ to: '/student', label: 'Library' }, { to: '/student/history', label: 'History' }, { to: '/student/profile', label: 'Profile' },{ to: '/admin/students', label: 'Students' }];

  return (
    <div>
      <Navbar user={user} onLogout={onLogout} links={links} />
      <div style={{ padding: '24px', maxWidth: '600px', margin: '0 auto' }}>
        <h2>👤 My Profile</h2>
        {msg && <div style={styles.msg}>{msg}</div>}

        <div style={styles.card}>
          <p><b>Username:</b> {user.username}</p>
          {user.studentCode && <p><b>Student ID:</b> {user.studentCode}</p>}
          <p><b>Role:</b> {user.role}</p>
        </div>

        <form onSubmit={updateProfile} style={styles.card}>
          <h3>Update Details</h3>
          <label style={styles.label}>Full Name</label>
          <input style={styles.input} value={form.fullName}
                 onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
          <label style={styles.label}>Email</label>
          <input style={styles.input} value={form.email}
                 onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <button style={styles.btn} type="submit">Update Profile</button>
        </form>

        <form onSubmit={changePassword} style={styles.card}>
          <h3>Change Password</h3>
          <label style={styles.label}>Old Password</label>
          <input style={styles.input} type="password"
                 value={pw.oldPassword} onChange={(e) => setPw({ ...pw, oldPassword: e.target.value })} required />
          <label style={styles.label}>New Password</label>
          <input style={styles.input} type="password"
                 value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} required />
          <button style={styles.btn} type="submit">Change Password</button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  card: { background: '#fff', padding: '20px', borderRadius: '12px',
    boxShadow: '0 4px 14px rgba(0,0,0,0.06)', marginBottom: '20px',
    display: 'flex', flexDirection: 'column' },
  label: { fontSize: '13px', fontWeight: 600, marginBottom: '4px', color: '#374151' },
  input: { padding: '10px', borderRadius: '6px', border: '1px solid #d1d5db',
    marginBottom: '12px', fontSize: '14px' },
  btn: { padding: '10px', background: '#1976d2', color: '#fff',
    border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 700 },
  msg: { background: '#dcfce7', color: '#166534', padding: '10px',
    borderRadius: '8px', marginBottom: '14px', fontWeight: 600 },
};