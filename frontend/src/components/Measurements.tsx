import React, { useState } from 'react';
import { useMeasurements } from '../hooks/useWeightManager';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export const Measurements: React.FC = () => {
  const { history, latest, addMeasurement, isLoading } = useMeasurements();

  const [waist, setWaist] = useState('');
  const [chest, setChest] = useState('');
  const [hips, setHips] = useState('');
  const [bodyFat, setBodyFat] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!waist && !chest && !hips && !bodyFat) return;

    await addMeasurement({
      waist: waist ? parseFloat(waist) : undefined,
      chest: chest ? parseFloat(chest) : undefined,
      hips: hips ? parseFloat(hips) : undefined,
      bodyFat: bodyFat ? parseFloat(bodyFat) : undefined,
    });

    setWaist('');
    setChest('');
    setHips('');
    setBodyFat('');
  };

  if (isLoading) {
    return <div className="skeleton" style={{ height: '300px' }} />;
  }

  // Format chart data (reverse history to show chronologically)
  const chartData = [...history].reverse().map((m: any) => ({
    date: new Date(m.loggedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    waist: m.waist || undefined,
    bodyFat: m.bodyFat || undefined,
  })).filter((c) => c.waist || c.bodyFat);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      <div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '6px' }}>Body Measurements</h1>
        <p style={{ color: 'var(--text-sub)', fontSize: '0.95rem' }}>Log and review body waist, chest, hips, and body fat changes over time.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
        {/* Log measurements form */}
        <div className="card">
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '16px' }}>Log New Statistics</h3>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Waist Circumference (cm)</label>
              <input type="number" step="0.1" placeholder="e.g. 85.0" className="form-input" value={waist} onChange={(e) => setWaist(e.target.value)} />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Chest (cm)</label>
              <input type="number" step="0.1" placeholder="e.g. 102.0" className="form-input" value={chest} onChange={(e) => setChest(e.target.value)} />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Hips (cm)</label>
              <input type="number" step="0.1" placeholder="e.g. 98.0" className="form-input" value={hips} onChange={(e) => setHips(e.target.value)} />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Body Fat Percentage (%)</label>
              <input type="number" step="0.1" placeholder="e.g. 18.5" className="form-input" value={bodyFat} onChange={(e) => setBodyFat(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '8px' }}>Save Stats</button>
          </form>
        </div>

        {/* Latest measurements summary */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px', justifyContent: 'center' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Latest Body Metrics</h3>
          {latest ? (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div style={{ padding: '12px', backgroundColor: 'var(--bg-app)', borderRadius: '8px', textAlign: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-sub)', fontWeight: 600 }}>WAIST</span>
                <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--primary)' }}>{latest.waist ? `${latest.waist} cm` : '—'}</h3>
              </div>
              <div style={{ padding: '12px', backgroundColor: 'var(--bg-app)', borderRadius: '8px', textAlign: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-sub)', fontWeight: 600 }}>BODY FAT</span>
                <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--secondary)' }}>{latest.bodyFat ? `${latest.bodyFat} %` : '—'}</h3>
              </div>
              <div style={{ padding: '12px', backgroundColor: 'var(--bg-app)', borderRadius: '8px', textAlign: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-sub)', fontWeight: 600 }}>CHEST</span>
                <h3 style={{ fontSize: '1.3rem', fontWeight: 700 }}>{latest.chest ? `${latest.chest} cm` : '—'}</h3>
              </div>
              <div style={{ padding: '12px', backgroundColor: 'var(--bg-app)', borderRadius: '8px', textAlign: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-sub)', fontWeight: 600 }}>HIPS</span>
                <h3 style={{ fontSize: '1.3rem', fontWeight: 700 }}>{latest.hips ? `${latest.hips} cm` : '—'}</h3>
              </div>
            </div>
          ) : (
            <p style={{ color: 'var(--text-sub)', fontSize: '0.9rem', textAlign: 'center' }}>No body metrics logged yet.</p>
          )}
        </div>
      </div>

      {/* Chart */}
      <div className="card">
        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '20px' }}>Waist & Body Fat Trends</h3>
        {chartData.length === 0 ? (
          <p style={{ color: 'var(--text-sub)', fontSize: '0.9rem', textAlign: 'center', padding: '30px 0' }}>No historical charts.</p>
        ) : (
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="date" stroke="var(--text-sub)" fontSize={11} tickLine={false} />
                <YAxis yAxisId="left" stroke="var(--primary)" fontSize={11} tickLine={false} />
                <YAxis yAxisId="right" orientation="right" stroke="var(--secondary)" fontSize={11} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)', borderRadius: '8px' }} />
                <Line yAxisId="left" type="monotone" dataKey="waist" stroke="var(--primary)" strokeWidth={2.5} name="Waist (cm)" connectNulls />
                <Line yAxisId="right" type="monotone" dataKey="bodyFat" stroke="var(--secondary)" strokeWidth={2.5} name="Body Fat (%)" connectNulls />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
};
