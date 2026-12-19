import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import Navbar from '../components/Navbar';

export default function ManageStudents({ user, onLogout }) {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({
    username: '',
    password: '',
    fullName: '',
    email: '',
  });
  const [msg, setMsg] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentRecords, setStudentRecords] = useState([]);

  const load = () => api.get('/api/users/students').then((r) => setStudents(r.data));
  useEffect(() => {
    load();
  }, []);

  const createStudent = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      const res = await api.post('/api/auth/register', {
        ...form,
        role: 'STUDENT',
      });
      setMsg(`✅ Student created! Unique ID: ${res.data.studentCode}`);
      setForm({ username: '', password: '', fullName: '', email: '' });
      load();
    } catch (err) {
      setMsg('Error: ' + (err.response?.data?.message || 'failed'));
    }
  };

  const viewRecords = async (student) => {
    setSelectedStudent(student);
    const res = await api.get(`/api/borrow/student/${student.id}`);
    setStudentRecords(res.data);
  };

  return (
    <div>
      <Navbar
        user={user}
        onLogout={onLogout}
        links={[
          { to: '/librarian', label: 'Dashboard' },
          { to: '/librarian/books', label: 'Books' },
          { to: '/librarian/students', label: 'Students' },
        ]}
      />
      <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
        <h2>Create Student Account</h2>
        {msg && <div style={styles.msg}>{msg}</div>}

        <form onSubmit={createStudent} style={styles.form}>
          <input
            style={styles.input}
            placeholder="Username"
            required
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
          />
          <input
            style={styles.input}
            type="password"
            placeholder="Password"
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <input
            style={styles.input}
            placeholder="Full Name"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
          />
          <input
            style={styles.input}
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <button style={styles.btn} type="submit">
            Create Student
          </button>
        </form>

        <h3 style={{ marginTop: '32px' }}>All Students</h3>
        <table style={styles.table}>
          <thead>
            <tr style={{ background: '#f5f5f5' }}>
              <th style={styles.th}>Unique ID</th>
              <th style={styles.th}>Name</th>
              <th style={styles.th}>Username</th>
              <th style={styles.th}>Email</th>
              <th style={styles.th}>Total Due</th>
              <th style={styles.th}>Action</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s.id} style={{ borderBottom: '1px solid #eee' }}>
                <td
                  style={{
                    ...styles.td,
                    fontWeight: 600,
                    color: '#1976d2',
                  }}
                >
                  {s.studentCode}
                </td>
                <td style={styles.td}>{s.fullName}</td>
                <td style={styles.td}>{s.username}</td>
                <td style={styles.td}>{s.email}</td>
                <td style={styles.td}>
                  ¥{s.totalDue?.toFixed(2) || '0.00'}
                </td>
                <td style={styles.td}>
                  <button
                    style={styles.viewBtn}
                    onClick={() => viewRecords(s)}
                  >
                    View Records
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {selectedStudent && (
          <div style={styles.recordsBox}>
            <h3>
              Records for {selectedStudent.fullName} (
              {selectedStudent.studentCode})
            </h3>
            <table style={styles.table}>
              <thead>
                <tr style={{ background: '#f5f5f5' }}>
                  <th style={styles.th}>Book</th>
                  <th style={styles.th}>Borrow</th>
                  <th style={styles.th}>Due</th>
                  <th style={styles.th}>Return</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Fine</th>
                </tr>
              </thead>
              <tbody>
                {studentRecords.map((r) => (
                  <tr key={r.id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={styles.td}>{r.bookTitle}</td>
                    <td style={styles.td}>{r.borrowDate}</td>
                    <td style={styles.td}>{r.dueDate}</td>
                    <td style={styles.td}>{r.returnDate || '-'}</td>
                    <td style={styles.td}>{r.status}</td>
                    <td style={styles.td}>
                      ¥{r.fineAmount?.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  form: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '12px',
    background: '#fff',
    padding: '20px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
  },
  input: {
    padding: '10px',
    borderRadius: '6px',
    border: '1px solid #ddd',
  },
  btn: {
    gridColumn: 'span 2',
    padding: '12px',
    background: '#1976d2',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: 600,
  },
  msg: {
    background: '#efe',
    color: '#060',
    padding: '10px',
    borderRadius: '8px',
    marginBottom: '16px',
    fontWeight: 600,
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    background: '#fff',
    borderRadius: '8px',
    overflow: 'hidden',
    marginTop: '12px',
  },
  th: { padding: '10px', textAlign: 'left', fontSize: '12px', color: '#555' },
  td: { padding: '10px', fontSize: '13px' },
  viewBtn: {
    padding: '5px 10px',
    background: '#1976d2',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px',
  },
  recordsBox: {
    marginTop: '32px',
    padding: '20px',
    background: '#f9f9f9',
    borderRadius: '12px',
  },
};