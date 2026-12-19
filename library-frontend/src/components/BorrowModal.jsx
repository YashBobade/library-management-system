import React, { useState } from 'react';
import api from '../api/axios';

export default function BorrowModal({ book, onClose, onSuccess }) {
  const [studentCode, setStudentCode] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const defaultDue = new Date();
  defaultDue.setDate(defaultDue.getDate() + 7);
  const defaultDueStr = defaultDue.toISOString().split('T')[0];

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setMsg('');
    try {
      await api.post('/api/borrow/issue', {
        studentCode,
        bookId: book.id,
        dueDate: dueDate || null,
      });
      setMsg('✅ Book issued successfully');
      setTimeout(() => { onSuccess(); onClose(); }, 1000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to issue');
    }
  };

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <h3 style={{ marginBottom: '4px' }}>Issue Book</h3>
        <p style={{ color: '#6b7280', fontSize: '13px', marginBottom: '14px' }}>
          <b>{book.title}</b> — {book.author}
        </p>
        {msg && <div style={styles.success}>{msg}</div>}
        {error && <div style={styles.error}>{error}</div>}
        <form onSubmit={submit}>
          <label style={styles.label}>Student Unique ID</label>
          <input style={styles.input} placeholder="e.g. TSB7816TNS"
                 value={studentCode} onChange={(e) => setStudentCode(e.target.value)} required />

          <label style={styles.label}>Due Date (optional — default 7 days)</label>
          <input style={styles.input} type="date" value={dueDate}
                 min={new Date().toISOString().split('T')[0]}
                 onChange={(e) => setDueDate(e.target.value)} />
          <p style={{ fontSize: '11px', color: '#9ca3af', margin: '0 0 12px' }}>
            Leave blank to use default: {defaultDueStr}
          </p>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="button" onClick={onClose} style={styles.cancel}>Cancel</button>
            <button type="submit" style={styles.btn}>Issue</button>
          </div>
        </form>
      </div>
    </div>
  );
}

const styles = {
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modal: { background: '#fff', padding: '24px', borderRadius: '14px',
    width: '400px', boxShadow: '0 20px 50px rgba(0,0,0,0.35)' },
  label: { display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '4px' },
  input: { width: '100%', padding: '10px', marginBottom: '10px', borderRadius: '8px',
    border: '1px solid #d1d5db', boxSizing: 'border-box', fontSize: '13px' },
  btn: { flex: 1, padding: '11px', background: '#1976d2', color: '#fff',
    border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 700 },
  cancel: { flex: 1, padding: '11px', background: '#e5e7eb', color: '#111',
    border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 },
  error: { background: '#fee2e2', color: '#b91c1c', padding: '8px',
    borderRadius: '6px', marginBottom: '10px', fontSize: '13px' },
  success: { background: '#dcfce7', color: '#166534', padding: '8px',
    borderRadius: '6px', marginBottom: '10px', fontSize: '13px' },
};