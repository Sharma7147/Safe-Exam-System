import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await authAPI.login(formData);
      const { access_token, user } = response.data;

      login(user, access_token);

      if (user.role === 'examiner') {
        navigate('/dashboard');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.contentWrap}>
        <div style={styles.infoSide}>
          <h1 style={styles.heroText}>Welcome back to <br/>Secure Exams</h1>
          <p style={styles.heroSub}>Sign in to continue to your dashboard and manage or take your examinations with full integrity.</p>
          <div style={styles.blob} />
        </div>
        
        <div style={styles.formSide}>
          <div className="card glass" style={styles.card}>
            <h2 style={styles.title}>Account Login</h2>
            <p style={styles.subtitle}>Enter your credentials to access your account</p>

            {error && <div className="alert alert-danger animate-fade-in">{error}</div>}

            <form onSubmit={handleSubmit} style={styles.form}>
              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  placeholder="name@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="password">Password</label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-block"
                style={{ marginTop: '1rem', padding: '0.85rem' }}
                disabled={loading}
              >
                {loading ? 'Logging in...' : 'Sign In To Account'}
              </button>
            </form>

            <p style={styles.switchText}>
              Don't have an account? <Link to="/signup" style={{ fontWeight: 600 }}>Create one now</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: 'calc(100vh - 70px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem 1.5rem',
  },
  contentWrap: {
    maxWidth: '1000px',
    width: '100%',
    display: 'flex',
    flexWrap: 'wrap',
    gap: '4rem',
    alignItems: 'center',
  },
  infoSide: {
    flex: '1 1 400px',
    position: 'relative',
  },
  heroText: {
    fontSize: '2.5rem',
    lineHeight: 1.2,
    marginBottom: '1rem',
  },
  heroSub: {
    fontSize: '1.1rem',
    color: 'var(--text-muted)',
    maxWidth: '85%',
  },
  blob: {
    position: 'absolute',
    top: '-20%', left: '-10%',
    width: '300px', height: '300px',
    background: 'radial-gradient(circle, rgba(79,70,229,0.15) 0%, rgba(79,70,229,0) 70%)',
    borderRadius: '50%',
    zIndex: -1,
  },
  formSide: {
    flex: '1 1 400px',
    display: 'flex',
    justifyContent: 'center',
  },
  card: {
    width: '100%',
    maxWidth: '420px',
    margin: 0,
    padding: '2.5rem',
  },
  title: {
    textAlign: 'left',
    margin: '0 0 0.5rem',
    fontSize: '1.75rem',
  },
  subtitle: {
    textAlign: 'left',
    marginBottom: '2rem',
    fontSize: '0.9rem',
  },
  form: {
    width: '100%',
  },
  switchText: {
    textAlign: 'center',
    marginTop: '2rem',
    fontSize: '0.9rem',
    color: 'var(--text-muted)',
  },
};
