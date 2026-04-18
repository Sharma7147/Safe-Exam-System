import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function Signup() {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    full_name: '',
    password: '',
    confirmPassword: '',
    role: 'examiner',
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

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const signupData = {
        email: formData.email,
        username: formData.username,
        full_name: formData.full_name,
        password: formData.password,
        role: formData.role,
      };

      const response = await authAPI.signup(signupData);
      const { access_token, user } = response.data;

      signup(user, access_token);

      // Navigate based on role (mirrors Login behaviour)
      if (user.role === 'examiner') {
        navigate('/dashboard');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Signup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.contentWrap}>
        <div style={styles.infoSide}>
          <h1 style={styles.heroText}>Join the Future of<br/>Secure Testing</h1>
          <p style={styles.heroSub}>Create an examiner account to build, distribute, and grade assessments with advanced anti-cheating protection.</p>
          <div style={styles.blob} />
        </div>
        
        <div style={styles.formSide}>
          <div className="card glass" style={styles.card}>
            <h2 style={styles.title}>Create Account</h2>
            <p style={styles.subtitle}>Enter your details to get started</p>

            {error && <div className="alert alert-danger animate-fade-in">{error}</div>}

            <form onSubmit={handleSubmit} style={styles.form}>
              <div className="form-group" style={{ marginBottom: '1rem' }}>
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

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label htmlFor="username">Username</label>
                  <input
                    type="text"
                    id="username"
                    name="username"
                    placeholder="johndoe"
                    value={formData.username}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label htmlFor="full_name">Full Name</label>
                  <input
                    type="text"
                    id="full_name"
                    name="full_name"
                    placeholder="John Doe"
                    value={formData.full_name}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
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
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label htmlFor="confirmPassword">Confirm Password</label>
                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    placeholder="••••••••"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-block"
                style={{ marginTop: '1.5rem', padding: '0.85rem' }}
                disabled={loading}
              >
                {loading ? 'Creating Account...' : 'Sign Up As Examiner'}
              </button>
            </form>

            <p style={styles.switchText}>
              Already have an account? <Link to="/login" style={{ fontWeight: 600 }}>Login here</Link>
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
    background: 'radial-gradient(circle, rgba(16,185,129,0.15) 0%, rgba(16,185,129,0) 70%)',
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
    maxWidth: '480px',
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
