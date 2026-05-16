import React, { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import RiskBadge from '../components/RiskBadge';

const CATEGORIES = ['food','transport','entertainment','shopping','healthcare','education','utilities','rent','travel','other'];

const inputStyle = {
  width: '100%', padding: '9px 12px', border: '1px solid #334155',
  borderRadius: 8, background: '#0f172a', color: '#f1f5f9',
  fontSize: 14, boxSizing: 'border-box', outline: 'none',
};

const Expenses = () => {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [filters, setFilters] = useState({ category: '', riskLevel: '' });
  const [lastRisk, setLastRisk] = useState(null); // show risk result after adding
  const [form, setForm] = useState({
    title: '', amount: '', category: 'food',
    date: new Date().toISOString().split('T')[0], note: '',
    monthlyBudget: user?.monthlyBudget || 50000,
  });
  const [error, setError] = useState('');

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.category) params.category = filters.category;
      if (filters.riskLevel) params.riskLevel = filters.riskLevel;
      const { data } = await api.get('/expenses', { params });
      setExpenses(data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchExpenses(); }, [fetchExpenses]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const { data } = await api.post('/expenses', {
        ...form,
        amount: parseFloat(form.amount),
        monthlyBudget: parseFloat(form.monthlyBudget),
      });
      setLastRisk(data.data); // show risk feedback modal
      setShowForm(false);
      setForm({ title: '', amount: '', category: 'food',
        date: new Date().toISOString().split('T')[0], note: '',
        monthlyBudget: user?.monthlyBudget || 50000 });
      fetchExpenses();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add expense');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this expense?')) return;
    try {
      await api.delete(`/expenses/${id}`);
      fetchExpenses();
    } catch (e) { console.error(e); }
  };

  return (
    <div style={{ padding: 24, maxWidth: 1000, margin: '0 auto' }}>
      {/* Risk Result Modal */}
      {lastRisk && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200,
        }}>
          <div style={{
            background: '#1e293b', borderRadius: 16, padding: 36,
            maxWidth: 400, width: '90%', textAlign: 'center',
          }}>
            <div style={{ fontSize: 48 }}>
              {lastRisk.riskLevel === 'high' ? '🚨' : lastRisk.riskLevel === 'medium' ? '⚠️' : '✅'}
            </div>
            <h2 style={{ color: '#f1f5f9', margin: '12px 0 6px' }}>Risk Evaluation Result</h2>
            <p style={{ color: '#94a3b8', margin: '0 0 16px' }}>{lastRisk.title}</p>
            <div style={{ marginBottom: 16 }}>
              <RiskBadge level={lastRisk.riskLevel} score={lastRisk.riskScore} showScore />
            </div>
            <div style={{
              background: '#0f172a', borderRadius: 10, padding: 16,
              textAlign: 'left', fontSize: 13, color: '#94a3b8', marginBottom: 20,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span>Amount vs Budget</span>
                <span style={{ color: '#f1f5f9', fontWeight: 600 }}>
                  +{lastRisk.riskBreakdown?.amountScore}/40
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span>Category Risk</span>
                <span style={{ color: '#f1f5f9', fontWeight: 600 }}>
                  +{lastRisk.riskBreakdown?.categoryScore}/40
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Spending Frequency</span>
                <span style={{ color: '#f1f5f9', fontWeight: 600 }}>
                  +{lastRisk.riskBreakdown?.frequencyScore}/20
                </span>
              </div>
              <div style={{
                borderTop: '1px solid #334155', marginTop: 10, paddingTop: 10,
                display: 'flex', justifyContent: 'space-between', fontWeight: 700,
              }}>
                <span style={{ color: '#f1f5f9' }}>Total Risk Score</span>
                <span style={{ color: '#f1f5f9' }}>{lastRisk.riskScore}/100</span>
              </div>
            </div>
            <button onClick={() => setLastRisk(null)} style={{
              background: '#3b82f6', color: '#fff', border: 'none',
              borderRadius: 8, padding: '10px 28px', cursor: 'pointer', fontWeight: 700,
            }}>Got it</button>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h1 style={{ color: '#f1f5f9', margin: 0 }}>My Expenses</h1>
        <button onClick={() => setShowForm(!showForm)} style={{
          background: '#3b82f6', color: '#fff', border: 'none',
          borderRadius: 8, padding: '10px 20px', cursor: 'pointer', fontWeight: 700, fontSize: 14,
        }}>
          {showForm ? '✕ Cancel' : '+ Add Expense'}
        </button>
      </div>

      {/* Add Expense Form */}
      {showForm && (
        <div style={{
          background: '#1e293b', borderRadius: 12, padding: 24, marginBottom: 24,
        }}>
          <h3 style={{ color: '#f1f5f9', margin: '0 0 16px' }}>New Expense</h3>
          {error && <div style={{ background: '#fee2e2', color: '#991b1b', padding: '8px 12px', borderRadius: 8, marginBottom: 14, fontSize: 14 }}>{error}</div>}
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div>
                <label style={{ color: '#94a3b8', fontSize: 13, display: 'block', marginBottom: 5 }}>Title *</label>
                <input style={inputStyle} value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Lunch at café" required />
              </div>
              <div>
                <label style={{ color: '#94a3b8', fontSize: 13, display: 'block', marginBottom: 5 }}>Amount (PKR) *</label>
                <input style={inputStyle} type="number" min="0.01" step="0.01" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} placeholder="500" required />
              </div>
              <div>
                <label style={{ color: '#94a3b8', fontSize: 13, display: 'block', marginBottom: 5 }}>Category *</label>
                <select style={inputStyle} value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                  {CATEGORIES.map(c => <option key={c} value={c} style={{ textTransform: 'capitalize' }}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                </select>
              </div>
              <div>
                <label style={{ color: '#94a3b8', fontSize: 13, display: 'block', marginBottom: 5 }}>Date *</label>
                <input style={inputStyle} type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} required />
              </div>
              <div>
                <label style={{ color: '#94a3b8', fontSize: 13, display: 'block', marginBottom: 5 }}>Monthly Budget (PKR) *</label>
                <input style={inputStyle} type="number" min="1" value={form.monthlyBudget} onChange={e => setForm({...form, monthlyBudget: e.target.value})} required />
              </div>
              <div>
                <label style={{ color: '#94a3b8', fontSize: 13, display: 'block', marginBottom: 5 }}>Note</label>
                <input style={inputStyle} value={form.note} onChange={e => setForm({...form, note: e.target.value})} placeholder="Optional note..." />
              </div>
            </div>
            <button type="submit" disabled={submitting} style={{
              marginTop: 18, background: '#10b981', color: '#fff', border: 'none',
              borderRadius: 8, padding: '11px 28px', cursor: 'pointer', fontWeight: 700, fontSize: 14,
            }}>
              {submitting ? 'Evaluating Risk...' : '💾 Save & Evaluate Risk'}
            </button>
          </form>
        </div>
      )}

      {/* Filters - Interactive feature 1 */}
      <div style={{
        background: '#1e293b', borderRadius: 12, padding: '14px 18px',
        marginBottom: 18, display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center',
      }}>
        <span style={{ color: '#94a3b8', fontSize: 13, fontWeight: 600 }}>🔍 Filter:</span>
        <select style={{ ...inputStyle, width: 'auto' }} value={filters.category}
          onChange={e => setFilters({...filters, category: e.target.value})}>
          <option value="">All Categories</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
        </select>
        <select style={{ ...inputStyle, width: 'auto' }} value={filters.riskLevel}
          onChange={e => setFilters({...filters, riskLevel: e.target.value})}>
          <option value="">All Risk Levels</option>
          <option value="low">Low Risk</option>
          <option value="medium">Medium Risk</option>
          <option value="high">High Risk</option>
        </select>
        {(filters.category || filters.riskLevel) && (
          <button onClick={() => setFilters({ category: '', riskLevel: '' })} style={{
            background: '#334155', color: '#94a3b8', border: 'none',
            borderRadius: 6, padding: '6px 12px', cursor: 'pointer', fontSize: 13,
          }}>Clear ✕</button>
        )}
      </div>

      {/* Expense list */}
      {loading ? (
        <div style={{ textAlign: 'center', color: '#94a3b8', padding: 40 }}>Loading...</div>
      ) : expenses.length === 0 ? (
        <div style={{ textAlign: 'center', color: '#64748b', padding: 48 }}>
          <div style={{ fontSize: 40 }}>🧾</div>
          <p>No expenses found. Add one above!</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {expenses.map(exp => (
            <div key={exp._id} style={{
              background: '#1e293b', borderRadius: 10, padding: '14px 18px',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              flexWrap: 'wrap', gap: 10, borderLeft: `3px solid ${exp.riskLevel === 'high' ? '#ef4444' : exp.riskLevel === 'medium' ? '#f59e0b' : '#10b981'}`,
            }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                  <span style={{ color: '#f1f5f9', fontWeight: 600 }}>{exp.title}</span>
                  <RiskBadge level={exp.riskLevel} score={exp.riskScore} showScore />
                </div>
                <div style={{ color: '#94a3b8', fontSize: 13 }}>
                  {exp.category.charAt(0).toUpperCase() + exp.category.slice(1)} •{' '}
                  {new Date(exp.date).toLocaleDateString()}
                  {exp.note && ` • ${exp.note}`}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <span style={{ color: '#f1f5f9', fontWeight: 700, fontSize: 16 }}>
                  PKR {exp.amount.toLocaleString()}
                </span>
                <button onClick={() => handleDelete(exp._id)} style={{
                  background: '#450a0a', color: '#ef4444', border: '1px solid #7f1d1d',
                  borderRadius: 6, padding: '5px 10px', cursor: 'pointer', fontSize: 13,
                }}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Expenses;
