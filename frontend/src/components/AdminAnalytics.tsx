import React from 'react';
import { useAdminAnalytics } from '../hooks/useWeightManager';

export const AdminAnalytics: React.FC = () => {
  const { data: analytics, isLoading } = useAdminAnalytics();

  if (isLoading) {
    return <div className="skeleton" style={{ height: '300px' }} />;
  }

  const breakdown = analytics?.breakdown || { weight: 0, meals: 0, exercise: 0, water: 0, steps: 0, mood: 0 };
  const maxVal = Math.max(...Object.values(breakdown) as number[], 1);

  const getBarColor = (key: string) => {
    if (key === 'meals') return 'var(--primary)';
    if (key === 'water' || key === 'steps') return 'var(--secondary)';
    return 'var(--accent)';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      <div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '6px' }}>System Overview</h1>
        <p style={{ color: 'var(--text-sub)', fontSize: '0.95rem' }}>Platform-wide logging statistics and database metrics (Admin Panel).</p>
      </div>

      {/* Main Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
        <div className="card">
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-sub)' }}>TOTAL LOGGED ITEMS</span>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary)', marginTop: '8px' }}>
            {analytics?.totalLogs || 0}
          </h2>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-sub)', marginTop: '6px' }}>Across all categories</p>
        </div>

        <div className="card">
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-sub)' }}>AVG WEIGHT LOSS</span>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent)', marginTop: '8px' }}>
            {analytics?.avgWeightLoss || 0} kg
          </h2>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-sub)', marginTop: '6px' }}>Overall goal progress</p>
        </div>

        <div className="card">
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-sub)' }}>ACTIVE LOGGING DAYS</span>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--secondary)', marginTop: '8px' }}>
            {analytics?.activeDays || 0} / 30
          </h2>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-sub)', marginTop: '6px' }}>Consistency rate in past month</p>
        </div>
      </div>

      {/* Database breakdown */}
      <div className="card">
        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '24px' }}>Database Record Breakdown</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {Object.entries(breakdown).map(([key, val]: [string, any]) => {
            const pct = Math.round((val / maxVal) * 100);
            return (
              <div key={key} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 600 }}>
                  <span style={{ textTransform: 'uppercase', color: 'var(--text-sub)' }}>{key} LOGS</span>
                  <span>{val} items</span>
                </div>
                <div style={{ height: '10px', backgroundColor: 'var(--bg-app)', borderRadius: '999px', overflow: 'hidden' }}>
                  <div style={{
                    width: `${pct}%`,
                    backgroundColor: getBarColor(key),
                    height: '100%',
                    borderRadius: '999px',
                    transition: 'width 0.8s ease'
                  }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
