import React, { useState } from 'react';
import { useWeight, useGoals } from '../hooks/useWeightManager';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, ReferenceLine, CartesianGrid } from 'recharts';

export const WeightTracker: React.FC = () => {
  const { logs, addWeight, deleteWeight, isLoadingLogs } = useWeight();
  const { progress } = useGoals();

  const [weight, setWeight] = useState('');
  const [note, setNote] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!weight) return;

    const num = parseFloat(weight);
    if (!isNaN(num) && num > 0) {
      await addWeight({ weight: num, note: note || undefined });
      setWeight('');
      setNote('');
    }
  };

  if (isLoadingLogs) {
    return <div className="skeleton" style={{ height: '400px' }} />;
  }

  // Format chart data (reverse logs to show chronologically)
  const chartData = [...logs].reverse().map((l: any) => ({
    date: new Date(l.loggedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    weight: l.weight,
  }));

  const targetWeight = progress?.targetWeight;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      <div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '6px' }}>Weight Tracker</h1>
        <p style={{ color: 'var(--text-sub)', fontSize: '0.95rem' }}>Track your weight shifts and stay on course towards your target.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
        {/* Log Weight Form */}
        <div className="card">
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '16px' }}>Log New Weight</h3>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                placeholder="e.g. 70.5"
                className="form-input"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Note (optional)</label>
              <input
                type="text"
                placeholder="e.g. Logged after workout"
                className="form-input"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              Save Log
            </button>
          </form>
        </div>

        {/* Goal Ring / Summary */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
          <span style={{ fontSize: '2.5rem', marginBottom: '12px' }}>🎯</span>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '8px' }}>Goal Progress</h3>
          {progress ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <p style={{ fontSize: '0.95rem', color: 'var(--text-sub)' }}>
                Target: <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>{progress.targetWeight} kg</span> (by {new Date(progress.targetDate).toLocaleDateString()})
              </p>
              <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary)', margin: '8px 0' }}>
                {progress.progressPercentage}%
              </h2>
              <p style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-sub)' }}>
                {progress.lostSoFar > 0 ? `${progress.lostSoFar} kg lost so far.` : 'Starting your goal!'} {progress.remainingToLose > 0 ? `${progress.remainingToLose} kg remaining.` : 'Goal reached! 🎉'}
              </p>
              <p style={{ fontSize: '0.8rem', color: 'var(--accent)', fontWeight: 600 }}>
                ⌛ {progress.remainingDays} days remaining
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
              <p style={{ color: 'var(--text-sub)', fontSize: '0.9rem' }}>No active weight goals set.</p>
              <button className="btn btn-secondary btn-sm" style={{ marginTop: '12px' }}>Define Goal</button>
            </div>
          )}
        </div>
      </div>

      {/* Chart */}
      <div className="card">
        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '20px' }}>Weight History Trend</h3>
        {chartData.length === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px 0' }}>
            <span style={{ fontSize: '2rem' }}>📈</span>
            <p style={{ color: 'var(--text-sub)', marginTop: '8px' }}>No logs recorded yet. Start logging your weight to populate the chart.</p>
          </div>
        ) : (
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="date" stroke="var(--text-sub)" fontSize={12} tickLine={false} />
                <YAxis domain={['auto', 'auto']} stroke="var(--text-sub)" fontSize={12} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)', borderRadius: '8px' }} />
                {targetWeight && (
                  <ReferenceLine y={targetWeight} label={{ value: `Target (${targetWeight} kg)`, position: 'top', fill: 'var(--accent)', fontSize: 11, fontWeight: 600 }} stroke="var(--accent)" strokeDasharray="4 4" />
                )}
                <Line type="monotone" dataKey="weight" stroke="var(--primary)" strokeWidth={3} dot={{ r: 4, fill: 'var(--primary)' }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* History List */}
      <div className="card">
        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '16px' }}>Logged Weight Entries</h3>
        {logs.length === 0 ? (
          <p style={{ color: 'var(--text-sub)', fontSize: '0.9rem' }}>No entries found.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-sub)' }}>
                  <th style={{ padding: '12px 8px' }}>Date</th>
                  <th style={{ padding: '12px 8px' }}>Weight</th>
                  <th style={{ padding: '12px 8px' }}>Note</th>
                  <th style={{ padding: '12px 8px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log: any) => (
                  <tr key={log.id} style={{ borderBottom: '0.5px solid var(--border)' }}>
                    <td style={{ padding: '12px 8px' }}>{new Date(log.loggedAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}</td>
                    <td style={{ padding: '12px 8px', fontWeight: 600 }}>{log.weight} kg</td>
                    <td style={{ padding: '12px 8px', color: 'var(--text-sub)' }}>{log.note || '—'}</td>
                    <td style={{ padding: '12px 8px', textAlign: 'right' }}>
                      <button
                        onClick={() => deleteWeight(log.id)}
                        style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', fontWeight: 500 }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
