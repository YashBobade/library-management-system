import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import Navbar from '../components/Navbar';

export default function StudentHistory({ user, onLogout }) {
  const [records, setRecords] = useState([]);
  const [msg, setMsg] = useState('');
  const [extendId, setExtendId] = useState(null);
  const [newDate, setNewDate] = useState('');

  const load = () => api.get(`/api/borrow/student/${user.id}`).then((r) => setRecords(r.data));
  useEffect(() => { load(); }, [user.id]);

  const extend = async (recordId, currentDue) => {
    if (!newDate) return;
    try {
      await api.post(`/api/borrow/extend/${recordId}`, {
        dueDate: newDate,
        isStudent: true,
      });
      setMsg('✅ Due date extended (max 7 days)');
      setExtendId(null);
      setNewDate('');
      load();
    } catch (err) {
      setMsg('❌ ' + (err.response?.data?.message || 'Failed'));
    }
  };

  const openExtend = (r) => {
    setExtendId(r.id);
    const d = new Date(r.dueDate);
    d.setDate(d.getDate() + 7);
    setNewDate(d.toISOString().split('T')[0]);
  };

  const totalDue = records.filter((r) => r.fineAmount > 0 && !r.finePaid)
    .reduce((s, r) => s + r.fineAmount, 0);

  return (
    <div>
      <Navbar
        user={user}
        onLogout={onLogout}
        links={[{ to: '/student', label: 'Library' }, { to: '/student/history', label: 'My Borrow History' }]}
      />
      <div style={{ padding: '24px', maxWidth: '1400px', margin: '0 auto' }}>
        <div style={styles.headerRow}>
          <h2>📋 My Borrow History</h2>
          <div style={styles.dueBox}>Unpaid Fine: <b style={{ color: '#c00' }}>₹{totalDue.toFixed(2)}</b></div>
        </div>
        {msg && <div style={styles.msg}>{msg}</div>}

        <div style={styles.tableWrap}>
          <table style={styles.table}>
            <thead>
              <tr style={{ background: '#f9fafb' }}>
                <th style={styles.th}>Book</th>
                <th style={styles.th}>Borrow</th>
                <th style={styles.th}>Due</th>
                <th style={styles.th}>Return</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Overdue</th>
                <th style={styles.th}>Fine</th>
                <th style={styles.th}>Payment</th>
                <th style={styles.th}>Action</th>
              </tr>
            </thead>
            <tbody>
              {records.length === 0 ? (
                <tr><td colSpan="9" style={{ ...styles.td, textAlign: 'center', color: '#9ca3af' }}>No records yet.</td></tr>
              ) : records.map((r) => {
                const isBorrowed = r.status === 'BORROWED';
                const overdue = r.overdueDays > 0;
                return (
                  <tr key={r.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={styles.td}><b>{r.bookTitle}</b></td>
                    <td style={styles.td}>{r.borrowDate}</td>
                    <td style={{ ...styles.td, color: overdue ? '#c00' : 'inherit', fontWeight: overdue ? 700 : 400 }}>
                      {r.dueDate}
                    </td>
                    <td style={styles.td}>{r.returnDate || '—'}</td>
                    <td style={styles.td}>
                      <span style={{
                        padding: '3px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 700,
                        background: isBorrowed ? '#fef3c7' : '#dcfce7',
                        color: isBorrowed ? '#92400e' : '#166534',
                      }}>
                        {r.status}
                      </span>
                    </td>
                    <td style={styles.td}>
                      {overdue ? <span style={{ color: '#c00', fontWeight: 700 }}>{r.overdueDays}d</span> : '—'}
                    </td>
                    <td style={{ ...styles.td, color: r.fineAmount > 0 ? '#c00' : '#16a34a', fontWeight: 700 }}>
                      ₹{r.fineAmount?.toFixed(2) || '0.00'}
                    </td>
                    <td style={styles.td}>
                      {r.fineAmount <= 0 ? '—' : r.finePaid
                        ? <span style={styles.paidBadge}>PAID ✅</span>
                        : <span style={styles.pendingBadge}>PENDING</span>}
                    </td>
                    <td style={styles.td}>
                      {isBorrowed && (
                        <button style={styles.extendBtn} onClick={() => openExtend(r)}>
                          Extend +7d
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {extendId && (
          <div style={styles.overlay} onClick={() => setExtendId(null)}>
            <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
              <h3 style={{ marginBottom: '10px' }}>Extend Due Date</h3>
              <p style={{ fontSize: '13px', color: '#6b7280', marginBottom: '12px' }}>
                Students can extend up to 7 days from current due date. ₹5/day fine if overdue.
              </p>
              <input type="date" style={styles.input} value={newDate}
                     onChange={(e) => setNewDate(e.target.value)} />
              <div style={{ display: 'flex', gap: '8px' }}>
                <button style={styles.cancel} onClick={() => setExtendId(null)}>Cancel</button>
                <button style={styles.confirm} onClick={() => extend(extendId)}>Confirm Extend</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  headerRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' },
  dueBox: { background: '#fff7ed', padding: '10px 16px', borderRadius: '10px',
    border: '1px solid #fdba74', fontSize: '14px' },
  msg: { background: '#fef9c3', color: '#854d0e', padding: '10px', borderRadius: '8px', marginBottom: '14px' },
  tableWrap: { background: '#fff', borderRadius: '12px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)', overflowX: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse', minWidth: '900px' },
  th: { padding: '12px 10px', textAlign: 'left', fontSize: '12px', color: '#6b7280',
    textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 700 },
  td: { padding: '12px 10px', fontSize: '13px', color: '#111827' },
  paidBadge: { background: '#dcfce7', color: '#166534', padding: '3px 10px',
    borderRadius: '12px', fontSize: '11px', fontWeight: 700 },
  pendingBadge: { background: '#fee2e2', color: '#b91c1c', padding: '3px 10px',
    borderRadius: '12px', fontSize: '11px', fontWeight: 700 },
  extendBtn: { padding: '6px 12px', background: '#1976d2', color: '#fff',
    border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: 600 },
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modal: { background: '#fff', padding: '22px', borderRadius: '12px', width: '360px' },
  input: { width: '100%', padding: '10px', borderRadius: '8px',
    border: '1px solid #d1d5db', marginBottom: '14px', boxSizing: 'border-box' },
  cancel: { flex: 1, padding: '10px', background: '#e5e7eb', border: 'none',
    borderRadius: '8px', cursor: 'pointer', fontWeight: 600 },
  confirm: { flex: 1, padding: '10px', background: '#1976d2', color: '#fff',
    border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 700 },
};