import React, { useState } from 'react';
import { useSteps } from '../hooks/useWeightManager';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { useToast } from '../context/ToastContext';

export const StepCounter: React.FC = () => {
  const { steps, weeklySteps, logSteps, isLoadingSteps } = useSteps();
  const { showToast } = useToast();
  const [stepInput, setStepInput] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stepInput) return;

    const num = parseInt(stepInput, 10);
    if (!isNaN(num) && num >= 0) {
      await logSteps(num);
      setStepInput('');
    }
  };

  const handleSync = async () => {
    // Generate a random step count between 6000 and 11000 steps
    const simulatedSteps = Math.floor(Math.random() * 5000) + 6000;
    await logSteps(simulatedSteps);
    showToast(`Synced with wearable device: ${simulatedSteps.toLocaleString()} steps imported!`);
  };

  if (isLoadingSteps) {
    return <div className="skeleton" style={{ height: '300px' }} />;
  }

  // Format weekly steps chart data
  const chartData = (weeklySteps || []).map((s: any) => ({
    day: new Date(s.loggedAt).toLocaleDateString(undefined, { weekday: 'short', month: 'numeric', day: 'numeric' }),
    steps: s.steps,
  }));

  const stepsToday = steps?.steps || 0;
  const distanceKm = steps?.distanceKm || 0;
  const caloriesBurned = steps?.caloriesBurned || 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      <div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '6px' }}>Step Counter</h1>
        <p style={{ color: 'var(--text-sub)', fontSize: '0.95rem' }}>Track your daily steps, distance covered, and active calorie burn.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
        {/* Step logging card */}
        <div className="card">
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '16px' }}>Log Daily Steps</h3>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Steps Walked</label>
              <input
                type="number"
                placeholder="e.g. 8000"
                className="form-input"
                value={stepInput}
                onChange={(e) => setStepInput(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              Log Steps
            </button>
          </form>

          <div style={{ borderTop: '0.5px solid var(--border)', marginTop: '20px', paddingTop: '20px' }}>
            <button className="btn btn-secondary" onClick={handleSync} style={{ width: '100%' }}>
              ⌚ Sync Wearable (Apple/Fitbit)
            </button>
          </div>
        </div>

        {/* Step details summary */}
        <div className="card" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px', justifyContent: 'center', alignContent: 'center' }}>
          <div style={{ textAlign: 'center' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-sub)' }}>STEPS TODAY</span>
            <h1 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary)', margin: '4px 0' }}>
              {stepsToday.toLocaleString()}
            </h1>
            <div className="progress-bar" style={{ height: '8px', backgroundColor: 'var(--border)', borderRadius: '999px', width: '80%', margin: '8px auto', overflow: 'hidden' }}>
              <div style={{ width: `${Math.min(100, (stepsToday / 10000) * 100)}%`, backgroundColor: 'var(--primary)', height: '100%' }} />
            </div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-sub)' }}>Target: 10,000 steps</span>
          </div>

          <div style={{ display: 'flex', borderTop: '0.5px solid var(--border)', paddingTop: '16px', justifyContent: 'space-around', textAlign: 'center' }}>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-sub)' }}>DISTANCE</span>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{distanceKm} km</h3>
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-sub)' }}>ACTIVE BURN</span>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{caloriesBurned} kcal</h3>
            </div>
          </div>
        </div>
      </div>

      {/* Weekly steps chart */}
      <div className="card">
        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '20px' }}>Weekly Step History</h3>
        {chartData.length === 0 ? (
          <p style={{ color: 'var(--text-sub)', fontSize: '0.9rem', textAlign: 'center', padding: '30px 0' }}>No step history logged.</p>
        ) : (
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="day" stroke="var(--text-sub)" fontSize={11} tickLine={false} />
                <YAxis stroke="var(--text-sub)" fontSize={11} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)', borderRadius: '8px' }} />
                <Bar dataKey="steps" fill="var(--primary)" radius={[4, 4, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
};
