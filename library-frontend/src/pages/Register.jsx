import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';

export default function Register() {
  const [form, setForm] = useState({
    username: '',
    password: '',
    role: 'STUDENT',
    fullName: '',
    email: '',
  });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      const res = await api.post('/api/auth/register', form);
      let text = 'Registered successfully!';
      if (res.data.studentCode) text += ` Your student ID: ${res.data.studentCode}`;
      setMsg(text);
      setTimeout(() => nav('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>Register</h2>
        {msg && <div style={styles.success}>{msg}</div>}
        {error && <div style={styles.error}>{error}</div>}
        <form onSubmit={submit}>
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
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <select
            style={styles.input}
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
          >
            <option value="STUDENT">Student</option>
            <option value="LIBRARIAN">Librarian</option>
            <option value="ADMIN">Admin</option>
          </select>
          <button style={styles.btn} type="submit">
            Register
          </button>
        </form>
        <p style={styles.link}>
          Already have account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg,#667eea,#764ba2)',
  },
  card: {
    background: '#fff',
    padding: '40px',
    borderRadius: '16px',
    width: '400px',
    boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
  },
  title: { textAlign: 'center', marginBottom: '24px', color: '#333' },
  input: {
    width: '100%',
    padding: '12px',
    marginBottom: '12px',
    border: '1px solid #ddd',
    borderRadius: '8px',
    boxSizing: 'border-box',
  },
  btn: {
    width: '100%',
    padding: '12px',
    background: '#667eea',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    fontWeight: 600,
    cursor: 'pointer',
  },
  error: {
    background: '#fee',
    color: '#c00',
    padding: '8px',
    borderRadius: '6px',
    marginBottom: '12px',
    fontSize: '14px',
  },
  success: {
    background: '#efe',
    color: '#060',
    padding: '8px',
    borderRadius: '6px',
    marginBottom: '12px',
    fontSize: '14px',
  },
  link: { textAlign: 'center', marginTop: '16px', fontSize: '14px' },
};