import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import Navbar from '../components/Navbar';

export default function ManageLibrarians({ user, onLogout }) {
  const [librarians, setLibrarians] = useState([]);
  const [form, setForm] = useState({ username: '', password: '', fullName: '', email: '' });
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState('');

  const load = () => api.get('/api/admin/librarians').then((r) => setLibrarians(r.data));
  useEffect(() => { load(); }, []);

  const create = async (e) => {
    e.preventDefault(); setMsg('');
    try {
      await api.post('/api/admin/librarians', form);
      setMsg('✅ Librarian added');
      setForm({ username: '', password: '', fullName: '', email: '' });
      load();
    } catch (err) { setMsg('❌ ' + (err.response?.data?.message || 'Failed')); }
  };

  const update = async (id) => {
    try {
      await api.put(`/api/admin/librarians/${id}`, {
        fullName: form.fullName, email: form.email,
      });
      setMsg('✅ Updated');
      setEditId(null); setForm({ username: '', password: '', fullName: '', email: '' });
      load();
    } catch { setMsg('❌ Update failed'); }
  };

  const del = async (id) => {
    if (!window.confirm('Delete this librarian?')) return;
    await api.delete(`/api/admin/librarians/${id}`);
    setMsg('🗑️ Deleted'); load();
  };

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
      <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
        <h2>Manage Librarians</h2>
        {msg && <div style={styles.msg}>{msg}</div>}

        <form onSubmit={create} style={styles.form}>
          <input style={styles.input} placeholder="Username" required
                 value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
          <input style={styles.input} type="password" placeholder="Password" required
                 value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <input style={styles.input} placeholder="Full Name"
                 value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
          <input style={styles.input} placeholder="Email"
                 value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <button style={styles.btn} type="submit">Add Librarian</button>
        </form>

        <table style={styles.table}>
          <thead>
            <tr style={{ background: '#f9fafb' }}>
              <th style={styles.th}>Name</th>
              <th style={styles.th}>Username</th>
              <th style={styles.th}>Email</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {librarians.map((l) => (
              <tr key={l.id} style={{ borderBottom: '1px solid #eee' }}>
                {editId === l.id ? (
                  <>
                    <td style={styles.td}><input style={styles.input} defaultValue={l.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></td>
                    <td style={styles.td}>{l.username}</td>
                    <td style={styles.td}><input style={styles.input} defaultValue={l.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })} /></td>
                    <td style={styles.td}>
                      <button style={styles.saveBtn} onClick={() => update(l.id)}>Save</button>
                      <button style={styles.cancelBtn} onClick={() => setEditId(null)}>Cancel</button>
                    </td>
                  </>
                ) : (
                  <>
                    <td style={styles.td}>{l.fullName}</td>
                    <td style={styles.td}>{l.username}</td>
                    <td style={styles.td}>{l.email}</td>
                    <td style={styles.td}>
                      <button style={styles.editBtn} onClick={() => { setEditId(l.id); setForm({ ...form, fullName: l.fullName, email: l.email }); }}>Edit</button>
                      <button style={styles.delBtn} onClick={() => del(l.id)}>Delete</button>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const styles = {
  form: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px',
    background: '#fff', padding: '20px', borderRadius: '12px',
    boxShadow: '0 4px 14px rgba(0,0,0,0.06)', marginBottom: '24px' },
  input: { padding: '10px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px' },
  btn: { gridColumn: 'span 2', padding: '12px', background: '#1976d2', color: '#fff',
    border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 700 },
  msg: { background: '#fef9c3', color: '#854d0e', padding: '10px',
    borderRadius: '8px', marginBottom: '14px' },
  table: { width: '100%', borderCollapse: 'collapse', background: '#fff',
    borderRadius: '12px', overflow: 'hidden', boxShadow: '0 4px 14px rgba(0,0,0,0.06)' },
  th: { padding: '12px', textAlign: 'left', fontSize: '12px', color: '#6b7280',
    textTransform: 'uppercase', fontWeight: 700 },
  td: { padding: '12px', fontSize: '13px' },
  editBtn: { padding: '6px 12px', background: '#1976d2', color: '#fff',
    border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', marginRight: '4px' },
  delBtn: { padding: '6px 12px', background: '#c00', color: '#fff',
    border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' },
  saveBtn: { padding: '6px 12px', background: '#16a34a', color: '#fff',
    border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', marginRight: '4px' },
  cancelBtn: { padding: '6px 12px', background: '#e5e7eb', color: '#111',
    border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' },
};