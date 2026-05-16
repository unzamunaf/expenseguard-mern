import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import RiskBadge from '../components/RiskBadge';

const StatCard = ({ label, value, sub, color }) => (
  <div style={{
    background: '#1e293b', borderRadius: 12, padding: '20px 24px',
    borderLeft: `4px solid ${color}`, flex: 1, minWidth: 180,
  }}>
    <div style={{ color: '#94a3b8', fontSize: 13, marginBottom: 4 }}>{label}</div>
    <div style={{ color: '#f1f5f9', fontSize: 26, fontWeight: 700 }}>{value}</div>
    {sub && <div style={{ color: '#64748b', fontSize: 12, marginTop: 2 }}>{sub}</div>}
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [highRisk, setHighRisk] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [s, h] = await Promise.all([
          api.get('/analytics/summary'),
          api.get('/analytics/high-risk'),
        ]);
        setSummary(s.data.data);
        setHighRisk(h.data.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return (
    <div style={{ padding: 40, textAlign: 'center', color: '#94a3b8' }}>Loading dashboard...</div>
  );

  const budgetUsed = summary ? (summary.totalSpent / user.monthlyBudget) * 100 : 0;
  const budgetColor = budgetUsed > 90 ? '#ef4444' : budgetUsed > 70 ? '#f59e0b' : '#10b981';

  return (
    <div style={{ padding: '24px', maxWidth: 1100, margin: '0 auto' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ color: '#f1f5f9', margin: 0 }}>Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
        <p style={{ color: '#94a3b8', margin: '4px 0 0' }}>
          {new Date().toLocaleString('default', { month: 'long', year: 'numeric' })} overview
        </p>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 24 }}>
        <StatCard
          label="Total Spent This Month"
          value={`PKR ${(summary?.totalSpent || 0).toLocaleString()}`}
          sub={`of PKR ${user?.monthlyBudget?.toLocaleString()} budget`}
          color="#3b82f6"
        />
        <StatCard
          label="Expenses Logged"
          value={summary?.expenseCount || 0}
          sub="this month"
          color="#8b5cf6"
        />
        <StatCard
          label="Avg Risk Score"
          value={`${summary?.averageRiskScore || 0}/100`}
          sub="across all expenses"
          color={summary?.averageRiskScore > 60 ? '#ef4444' : '#10b981'}
        />
        <StatCard
          label="High Risk Alerts"
          value={highRisk.length}
          sub="in last 30 days"
          color="#ef4444"
        />
      </div>

      {/* Budget bar */}
      <div style={{ background: '#1e293b', borderRadius: 12, padding: 24, marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
          <span style={{ color: '#f1f5f9', fontWeight: 600 }}>Monthly Budget Usage</span>
          <span style={{ color: budgetColor, fontWeight: 700 }}>{budgetUsed.toFixed(1)}%</span>
        </div>
        <div style={{ background: '#334155', borderRadius: 999, height: 12, overflow: 'hidden' }}>
          <div style={{
            height: '100%', width: `${Math.min(budgetUsed, 100)}%`,
            background: budgetColor, borderRadius: 999, transition: 'width 0.5s',
          }} />
        </div>
        <div style={{ color: '#64748b', fontSize: 12, marginTop: 8 }}>
          PKR {(summary?.totalSpent || 0).toLocaleString()} spent of PKR {user?.monthlyBudget?.toLocaleString()}
        </div>
      </div>

      {/* High risk table */}
      {highRisk.length > 0 && (
        <div style={{ background: '#1e293b', borderRadius: 12, padding: 24 }}>
          <h3 style={{ color: '#ef4444', margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
            ⚠️ High Risk Expenses (Last 30 Days)
          </h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  {['Title', 'Amount', 'Category', 'Risk Score', 'Date'].map(h => (
                    <th key={h} style={{
                      color: '#64748b', fontWeight: 600, fontSize: 13,
                      textAlign: 'left', padding: '8px 12px', borderBottom: '1px solid #334155',
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {highRisk.map(e => (
                  <tr key={e._id} style={{ borderBottom: '1px solid #1e293b' }}>
                    <td style={{ padding: '10px 12px', color: '#f1f5f9' }}>{e.title}</td>
                    <td style={{ padding: '10px 12px', color: '#f1f5f9', fontWeight: 600 }}>
                      PKR {e.amount.toLocaleString()}
                    </td>
                    <td style={{ padding: '10px 12px', color: '#94a3b8', textTransform: 'capitalize' }}>
                      {e.category}
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <RiskBadge level={e.riskLevel} score={e.riskScore} showScore />
                    </td>
                    <td style={{ padding: '10px 12px', color: '#94a3b8', fontSize: 13 }}>
                      {new Date(e.date).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!summary?.expenseCount && (
        <div style={{
          background: '#1e293b', borderRadius: 12, padding: 40,
          textAlign: 'center', color: '#64748b',
        }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📊</div>
          <p>No expenses yet. <button onClick={() => navigate('/expenses')} style={{
            background: 'none', border: 'none', color: '#3b82f6',
            cursor: 'pointer', fontWeight: 600, fontSize: 15,
          }}>Add your first expense →</button></p>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
