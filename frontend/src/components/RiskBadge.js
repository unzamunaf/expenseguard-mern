import React from 'react';

const colors = {
  low: { bg: '#d1fae5', text: '#065f46', dot: '#10b981' },
  medium: { bg: '#fef3c7', text: '#92400e', dot: '#f59e0b' },
  high: { bg: '#fee2e2', text: '#991b1b', dot: '#ef4444' },
};

const RiskBadge = ({ level, score, showScore = false }) => {
  const c = colors[level] || colors.medium;
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        padding: '3px 10px',
        borderRadius: 999,
        background: c.bg,
        color: c.text,
        fontWeight: 600,
        fontSize: 12,
        textTransform: 'capitalize',
      }}
    >
      <span style={{ width: 8, height: 8, borderRadius: '50%', background: c.dot, display: 'inline-block' }} />
      {level} risk{showScore && score !== undefined ? ` (${score})` : ''}
    </span>
  );
};

export default RiskBadge;
