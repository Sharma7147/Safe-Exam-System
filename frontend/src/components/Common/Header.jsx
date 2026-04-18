import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Header() {
  const navigate = useNavigate();
  const { user, logout, isAuthenticated } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="glass" style={styles.header}>
      <div className="container" style={styles.container}>
        <div style={styles.content}>
          
          {/* Logo / Brand Name */}
          <Link to="/" style={styles.brand}>
            <span style={styles.logoIcon}>📝</span>
            Safe Exam System
          </Link>

          {/* Nav Items */}
          {isAuthenticated ? (
            <div style={styles.userSection}>
              <div style={styles.userInfo}>
                <span style={styles.userName}>{user?.full_name || user?.email}</span>
                <span style={styles.userRole}>{user?.role}</span>
              </div>
              <button onClick={handleLogout} className="btn btn-secondary">
                Logout
              </button>
            </div>
          ) : (
            <div style={styles.authButtons}>
              <Link to="/login" style={styles.linkBtn}>Login</Link>
              <Link to="/signup" className="btn btn-primary" style={styles.signupBtn}>Sign Up</Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

const styles = {
  header: {
    position: 'sticky',
    top: 0,
    zIndex: 1000,
    borderBottom: '1px solid rgba(226, 232, 240, 0.4)',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
  },
  container: {
    height: '70px',
    display: 'flex',
    alignItems: 'center',
  },
  content: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '1.25rem',
    fontWeight: 800,
    color: 'var(--text-main)',
    fontFamily: 'var(--font-display)',
    textDecoration: 'none',
  },
  logoIcon: {
    fontSize: '1.5rem',
  },
  userSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.25rem',
  },
  userInfo: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    lineHeight: 1.2,
  },
  userName: {
    fontWeight: 600,
    fontSize: '0.95rem',
    color: 'var(--text-main)',
  },
  userRole: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    fontWeight: 700,
  },
  authButtons: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  linkBtn: {
    fontWeight: 600,
    fontSize: '0.95rem',
    color: 'var(--text-main)',
  },
  signupBtn: {
    padding: '0.5rem 1.25rem',
    borderRadius: '999px',
  }
};
