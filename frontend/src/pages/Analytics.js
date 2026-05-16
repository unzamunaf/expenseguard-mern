import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import api from '../utils/api';

const RISK_COLORS = { low: '#10b981', medium: '#f59e0b', high: '#ef4444' };
const CAT_COLORS = ['#3b82f6','#8b5cf6','#ec4899','#f59e0b','#10b981','#06b6d4','#f97316','#84cc16','#6366f1','#14b8a6'];

const Analytics = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/analytics/summary', { params: { month, year } });
        setSummary(data.data);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    fetch();
  }, [month, year]);

  const riskPieData = summary?.riskDistribution?.map(r => ({
    name: r._id ? (r._id.charAt(0).toUpperCase() + r._id.slice(1) + ' Risk') : 'Unknown',
    value: r.count,
    color: RISK_COLORS[r._id] || '#94a3b8',
  })) || [];

  const barData = summary?.categoryBreakdown?.map((c, i) => ({
    name: c._id.charAt(0).toUpperCase() + c._id.slice(1),
    amount: Math.round(c.totalAmount),
    avgRisk: Math.round(c.avgRiskScore),
    color: CAT_COLORS[i % CAT_COLORS.length],
  })) || [];

  return (
    <div style={{ padding: 24, maxWidth: 1100, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <h1 style={{ color: '#f1f5f9', margin: 0 }}>📊 Analytics</h1>
        {/* Interactive feature 2: Month/Year selector */}
        <div style={{ display: 'flex', gap: 10 }}>
          <select
            value={month}
            onChange={e => setMonth(Number(e.target.value))}
            style={{ background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155', borderRadius: 8, padding: '8px 12px' }}
          >
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i+1} value={i+1}>
                {new Date(2000, i).toLocaleString('default', { month: 'long' })}
              </option>
            ))}
          </select>
          <select
            value={year}
            onChange={e => setYear(Number(e.target.value))}
            style={{ background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155', borderRadius: 8, padding: '8px 12px' }}
          >
            {[2023, 2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', color: '#94a3b8', padding: 60 }}>Loading analytics...</div>
      ) : !summary?.expenseCount ? (
        <div style={{ textAlign: 'center', color: '#64748b', padding: 60 }}>
          <div style={{ fontSize: 48 }}>📉</div>
          <p>No data for this month.</p>
        </div>
      ) : (
        <>
          {/* Summary row */}
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 28 }}>
            {[
              { label: 'Total Spent', value: `PKR ${summary.totalSpent.toLocaleString()}` },
              { label: 'Expenses', value: summary.expenseCount },
              { label: 'Avg Risk Score', value: `${summary.averageRiskScore}/100` },
            ].map(({ label, value }) => (
              <div key={label} style={{
                flex: 1, minWidth: 180, background: '#1e293b', borderRadius: 12,
                padding: '18px 22px',
              }}>
                <div style={{ color: '#94a3b8', fontSize: 13 }}>{label}</div>
                <div style={{ color: '#f1f5f9', fontWeight: 700, fontSize: 22 }}>{value}</div>
              </div>
            ))}
          </div>

          {/* Charts row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
            {/* Bar: spending by category */}
            <div style={{ background: '#1e293b', borderRadius: 12, padding: 20 }}>
              <h3 style={{ color: '#f1f5f9', margin: '0 0 16px', fontSize: 15 }}>Spending by Category</h3>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={barData}>
                  <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 8 }}
                    labelStyle={{ color: '#f1f5f9' }}
                    formatter={(v) => [`PKR ${v.toLocaleString()}`, 'Amount']}
                  />
                  <Bar dataKey="amount" radius={[4,4,0,0]}>
                    {barData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Pie: risk distribution */}
            <div style={{ background: '#1e293b', borderRadius: 12, padding: 20 }}>
              <h3 style={{ color: '#f1f5f9', margin: '0 0 16px', fontSize: 15 }}>Risk Distribution</h3>
              {riskPieData.length > 0 ? (
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie data={riskPieData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`}>
                      {riskPieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 8 }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div style={{ color: '#64748b', textAlign: 'center', paddingTop: 80 }}>No risk data</div>
              )}
            </div>
          </div>

          {/* Category table with avg risk */}
          <div style={{ background: '#1e293b', borderRadius: 12, padding: 24 }}>
            <h3 style={{ color: '#f1f5f9', margin: '0 0 16px', fontSize: 15 }}>Category Risk Summary</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  {['Category', 'Total Spent', '# Expenses', 'Avg Risk', 'Max Risk'].map(h => (
                    <th key={h} style={{ color: '#64748b', fontWeight: 600, textAlign: 'left', padding: '8px 12px', borderBottom: '1px solid #334155', fontSize: 13 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {summary.categoryBreakdown.map((c) => {
                  const avg = Math.round(c.avgRiskScore);
                  const riskColor = avg >= 70 ? '#ef4444' : avg >= 35 ? '#f59e0b' : '#10b981';
                  return (
                    <tr key={c._id} style={{ borderBottom: '1px solid #0f172a' }}>
                      <td style={{ padding: '10px 12px', color: '#f1f5f9', textTransform: 'capitalize', fontWeight: 600 }}>{c._id}</td>
                      <td style={{ padding: '10px 12px', color: '#f1f5f9' }}>PKR {Math.round(c.totalAmount).toLocaleString()}</td>
                      <td style={{ padding: '10px 12px', color: '#94a3b8' }}>{c.count}</td>
                      <td style={{ padding: '10px 12px' }}>
                        <span style={{ color: riskColor, fontWeight: 700 }}>{avg}/100</span>
                      </td>
                      <td style={{ padding: '10px 12px', color: '#ef4444', fontWeight: 600 }}>{Math.round(c.maxRiskScore)}/100</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default Analytics;
