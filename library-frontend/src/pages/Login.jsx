import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/api/auth/login', { username, password });
      onLogin(res.data);

      const role = res.data.role;
      if (role === 'ADMIN') nav('/admin');
      else if (role === 'LIBRARIAN') nav('/librarian');
      else nav('/student');
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.logo}>📚</div>
        <h2 style={styles.title}>Library Login</h2>
        <p style={styles.subtitle}>Sign in to continue</p>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={submit}>
          <label style={styles.label}>Username</label>
          <input
            style={styles.input}
            placeholder="Enter username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />

          <label style={styles.label}>Password</label>
          <input
            style={styles.input}
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button style={styles.btn} type="submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Login'}
          </button>
        </form>

        <p style={styles.link}>
          No account? <Link to="/register" style={styles.linkA}>Register</Link>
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
    padding: '20px',
  },
  card: {
    background: '#fff',
    padding: '40px',
    borderRadius: '16px',
    width: '380px',
    maxWidth: '100%',
    boxShadow: '0 20px 50px rgba(0,0,0,0.25)',
  },
  logo: { fontSize: '48px', textAlign: 'center', marginBottom: '8px' },
  title: { textAlign: 'center', margin: '0 0 6px', color: '#111827', fontSize: '24px' },
  subtitle: { textAlign: 'center', color: '#6b7280', fontSize: '14px', marginBottom: '24px' },
  label: { display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '6px' },
  input: {
    width: '100%', padding: '12px', marginBottom: '16px',
    border: '1px solid #d1d5db', borderRadius: '8px',
    boxSizing: 'border-box', fontSize: '14px', outline: 'none',
  },
  btn: {
    width: '100%', padding: '13px', background: '#667eea', color: '#fff',
    border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '15px', cursor: 'pointer',
  },
  error: {
    background: '#fee2e2', color: '#b91c1c', padding: '10px',
    borderRadius: '8px', marginBottom: '16px', fontSize: '13px', textAlign: 'center',
  },
  link: { textAlign: 'center', marginTop: '18px', fontSize: '14px', color: '#6b7280' },
  linkA: { color: '#667eea', fontWeight: 700, textDecoration: 'none' },
};