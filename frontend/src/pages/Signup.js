import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const inputStyle = {
  width: '100%', padding: '10px 14px', border: '1px solid #334155',
  borderRadius: 8, background: '#1e293b', color: '#f1f5f9',
  fontSize: 15, boxSizing: 'border-box', outline: 'none',
};

const Signup = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', monthlyBudget: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/signup', {
        ...form,
        monthlyBudget: parseFloat(form.monthlyBudget) || 50000,
      });
      login(data.token, data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', background: '#0f172a',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div style={{
        background: '#1e293b', padding: 40, borderRadius: 16,
        width: '100%', maxWidth: 440, boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
      }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ fontSize: 40 }}>💸</div>
          <h1 style={{ color: '#f1f5f9', margin: '8px 0 4px', fontSize: 24 }}>Create Account</h1>
          <p style={{ color: '#94a3b8', margin: 0 }}>Start tracking your expenses smarter</p>
        </div>

        {error && (
          <div style={{
            background: '#fee2e2', color: '#991b1b', padding: '10px 14px',
            borderRadius: 8, marginBottom: 16, fontSize: 14,
          }}>{error}</div>
        )}

        <form onSubmit={handleSubmit}>
          {[
            { name: 'name', label: 'Full Name', type: 'text', placeholder: 'Ali Khan' },
            { name: 'email', label: 'Email', type: 'email', placeholder: 'you@example.com' },
            { name: 'password', label: 'Password', type: 'password', placeholder: 'Min 6 characters' },
            { name: 'monthlyBudget', label: 'Monthly Budget (PKR)', type: 'number', placeholder: '50000' },
          ].map(({ name, label, type, placeholder }) => (
            <div key={name} style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', color: '#94a3b8', marginBottom: 6, fontSize: 14 }}>
                {label}
              </label>
              <input
                style={inputStyle}
                type={type}
                name={name}
                value={form[name]}
                onChange={handleChange}
                placeholder={placeholder}
                required={name !== 'monthlyBudget'}
              />
            </div>
          ))}
          <button type="submit" disabled={loading} style={{
            width: '100%', padding: '12px', background: '#3b82f6',
            color: '#fff', border: 'none', borderRadius: 8, fontWeight: 700,
            fontSize: 16, cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.7 : 1, marginTop: 8,
          }}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>
        <p style={{ textAlign: 'center', color: '#94a3b8', marginTop: 20, fontSize: 14 }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#3b82f6', textDecoration: 'none', fontWeight: 600 }}>
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
