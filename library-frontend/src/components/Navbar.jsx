import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Navbar({ user, onLogout, links = [] }) {
  const nav = useNavigate();

  const logout = () => {
    onLogout();
    nav('/login');
  };

  return (
    <div style={styles.nav}>
      <div style={styles.brand}>📚 Library Management</div>
      <div style={styles.links}>
        {links.map((l) => (
          <Link key={l.to} to={l.to} style={styles.link}>
            {l.label}
          </Link>
        ))}
        <span style={styles.user}>
          {user.fullName || user.username}
          {user.studentCode && ` (${user.studentCode})`}
        </span>
        <button style={styles.logout} onClick={logout}>
          Logout
        </button>
      </div>
    </div>
  );
}

const styles = {
  nav: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '14px 32px',
    background: 'linear-gradient(90deg,#1976d2,#42a5f5)',
    color: '#fff',
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
  },
  brand: { fontSize: '18px', fontWeight: 700 },
  links: { display: 'flex', alignItems: 'center', gap: '14px' },
  link: {
    color: '#fff',
    fontSize: '14px',
    padding: '6px 12px',
    borderRadius: '6px',
    background: 'rgba(255,255,255,0.15)',
  },
  user: { fontSize: '14px', opacity: 0.9 },
  logout: {
    background: '#fff',
    color: '#1976d2',
    border: 'none',
    padding: '6px 14px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: 600,
  },
};