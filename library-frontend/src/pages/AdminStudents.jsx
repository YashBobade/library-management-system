import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import Navbar from '../components/Navbar';

export default function AdminStudents({ user, onLogout }) {
  const [students, setStudents] = useState([]);
  const [selected, setSelected] = useState(null);
  const [records, setRecords] = useState([]);
  const [search, setSearch] = useState('');
  const [msg, setMsg] = useState('');

  const load = () =>
    api.get('/api/admin/students')
      .then((r) => setStudents(r.data))
      .catch(() => setMsg('❌ Failed to load students'));

  useEffect(() => { load(); }, []);

  const viewRecords = async (student) => {
    setSelected(student);
    try {
      const res = await api.get(`/api/admin/students/${student.id}/records`);
      setRecords(res.data);
    } catch {
      setMsg('❌ Failed to load records');
    }
  };

  const del = async (id) => {
    if (!window.confirm('Delete this student? This cannot be undone.')) return;
    try {
      await api.delete(`/api/admin/students/${id}`);
      setMsg('🗑️ Student deleted');
      load();
    } catch {
      setMsg('❌ Delete failed');
    }
  };

  const filtered = search
    ? students.filter(
        (s) =>
          (s.fullName || '').toLowerCase().includes(search.toLowerCase()) ||
          (s.username || '').toLowerCase().includes(search.toLowerCase()) ||
          (s.studentCode || '').toLowerCase().includes(search.toLowerCase()) ||
          (s.email || '').toLowerCase().includes(search.toLowerCase())
      )
    : students;

  return (
    <div>
      <Navbar
        user={user}
        onLogout={onLogout}
        links={[
          { to: '/admin', label: 'Dashboard' },
          { to: '/admin/librarians', label: 'Librarians' },
          { to: '/admin/students', label: 'Students' },
          { to: '/admin/reports', label: 'Reports' },
          { to: '/admin/settings', label: 'Settings' },
          { to: '/admin/profile', label: 'Profile' },
        ]}
      />

      <div style={{ padding: '24px', maxWidth: '1300px', margin: '0 auto' }}>
        <h2>🎓 Manage Students</h2>
        {msg && <div style={styles.msg}>{msg}</div>}

        <input
          style={styles.search}
          placeholder="🔍 Search by name, username, student ID, or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div style={styles.tableWrap}>
          <table style={styles.table}>
            <thead>
              <tr style={{ background: '#f9fafb' }}>
                <th style={styles.th}>Unique ID</th>
                <th style={styles.th}>Full Name</th>
                <th style={styles.th}>Username</th>
                <th style={styles.th}>Email</th>
                <th style={styles.th}>Total Due</th>
                <th style={styles.th}>Active Borrows</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ ...styles.td, textAlign: 'center', color: '#9ca3af' }}>
                    No students found.
                  </td>
                </tr>
              ) : (
                filtered.map((s) => {
                  const active = (s.borrowRecords || []).filter(
                    (r) => r.status === 'BORROWED'
                  ).length;
                  return (
                    <tr key={s.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ ...styles.td, fontWeight: 700, color: '#1976d2' }}>
                        {s.studentCode || '—'}
                      </td>
                      <td style={styles.td}>{s.fullName || '—'}</td>
                      <td style={styles.td}>{s.username}</td>
                      <td style={styles.td}>{s.email || '—'}</td>
                      <td style={{ ...styles.td, color: s.totalDue > 0 ? '#c00' : '#16a34a', fontWeight: 700 }}>
                        ₹{(s.totalDue || 0).toFixed(2)}
                      </td>
                      <td style={styles.td}>{active}</td>
                      <td style={styles.td}>
                        <button style={styles.viewBtn} onClick={() => viewRecords(s)}>
                          View Records
                        </button>
                        <button style={styles.delBtn} onClick={() => del(s.id)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Selected student's borrow records */}
        {selected && (
          <div style={styles.recordsBox}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0 }}>
                📋 Records — {selected.fullName} ({selected.studentCode})
              </h3>
              <button style={styles.closeBtn} onClick={() => setSelected(null)}>
                Close
              </button>
            </div>

            <div style={styles.tableWrap}>
              <table style={styles.table}>
                <thead>
                  <tr style={{ background: '#f9fafb' }}>
                    <th style={styles.th}>Book</th>
                    <th style={styles.th}>Borrow Date</th>
                    <th style={styles.th}>Due Date</th>
                    <th style={styles.th}>Return Date</th>
                    <th style={styles.th}>Status</th>
                    <th style={styles.th}>Overdue</th>
                    <th style={styles.th}>Fine</th>
                    <th style={styles.th}>Paid</th>
                  </tr>
                </thead>
                <tbody>
                  {records.length === 0 ? (
                    <tr>
                      <td colSpan="8" style={{ ...styles.td, textAlign: 'center', color: '#9ca3af' }}>
                        No borrow records.
                      </td>
                    </tr>
                  ) : (
                    records.map((r) => (
                      <tr key={r.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={styles.td}><b>{r.bookTitle}</b></td>
                        <td style={styles.td}>{r.borrowDate}</td>
                        <td style={styles.td}>{r.dueDate}</td>
                        <td style={styles.td}>{r.returnDate || '—'}</td>
                        <td style={styles.td}>
                          <span
                            style={{
                              padding: '3px 10px', borderRadius: '12px', fontSize: '11px',
                              fontWeight: 700,
                              background: r.status === 'BORROWED' ? '#fef3c7' : '#dcfce7',
                              color: r.status === 'BORROWED' ? '#92400e' : '#166534',
                            }}
                          >
                            {r.status}
                          </span>
                        </td>
                        <td style={styles.td}>
                          {r.overdueDays > 0 ? (
                            <span style={{ color: '#c00', fontWeight: 700 }}>{r.overdueDays}d</span>
                          ) : '—'}
                        </td>
                        <td style={{ ...styles.td, color: r.fineAmount > 0 ? '#c00' : '#16a34a', fontWeight: 700 }}>
                          ₹{(r.fineAmount || 0).toFixed(2)}
                        </td>
                        <td style={styles.td}>
                          {r.fineAmount <= 0 ? '—' : r.finePaid ? '✅ PAID' : '❌ PENDING'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  search: {
    width: '100%', padding: '12px', borderRadius: '10px',
    border: '1px solid #d1d5db', marginBottom: '18px', fontSize: '14px',
    boxSizing: 'border-box',
  },
  tableWrap: {
    background: '#fff', borderRadius: '12px',
    boxShadow: '0 4px 14px rgba(0,0,0,0.06)', overflowX: 'auto',
  },
  table: { width: '100%', borderCollapse: 'collapse', minWidth: '800px' },
  th: {
    padding: '12px 10px', textAlign: 'left', fontSize: '12px',
    color: '#6b7280', textTransform: 'uppercase', fontWeight: 700,
  },
  td: { padding: '12px 10px', fontSize: '13px', color: '#111827' },
  viewBtn: {
    padding: '6px 12px', background: '#1976d2', color: '#fff',
    border: 'none', borderRadius: '6px', cursor: 'pointer',
    fontSize: '12px', fontWeight: 600, marginRight: '6px',
  },
  delBtn: {
    padding: '6px 12px', background: '#c00', color: '#fff',
    border: 'none', borderRadius: '6px', cursor: 'pointer',
    fontSize: '12px', fontWeight: 600,
  },
  recordsBox: {
    marginTop: '28px', background: '#f9fafb', padding: '20px', borderRadius: '12px',
  },
  closeBtn: {
    padding: '6px 12px', background: '#e5e7eb', color: '#111',
    border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 600,
  },
  msg: {
    background: '#fef9c3', color: '#854d0e', padding: '10px',
    borderRadius: '8px', marginBottom: '14px', fontWeight: 600,
  },
};