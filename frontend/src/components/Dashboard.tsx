import React from 'react';
import { useCaloriesSummary, useWater, useSteps, useWeight, useBmi } from '../hooks/useWeightManager';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

interface DashboardProps {
  onNavigate: (page: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const { data: calories, isLoading: loadingCal } = useCaloriesSummary();
  const { water, logWater, isLoadingWater } = useWater();
  const { logSteps, weeklySteps, isLoadingSteps } = useSteps();
  const { stats, isLoadingStats } = useWeight();
  const { data: bmiData, isLoading: loadingBmi } = useBmi();

  const handleQuickWater = () => {
    logWater(1);
  };

  const handleQuickSteps = () => {
    const input = prompt('Enter steps walked:');
    if (input) {
      const num = parseInt(input, 10);
      if (!isNaN(num) && num >= 0) {
        logSteps(num);
      }
    }
  };

  const isLoading = loadingCal || isLoadingWater || isLoadingSteps || isLoadingStats || loadingBmi;

  if (isLoading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div className="skeleton skeleton-title" />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
          <div className="skeleton skeleton-card" />
          <div className="skeleton skeleton-card" />
          <div className="skeleton skeleton-card" />
          <div className="skeleton skeleton-card" />
        </div>
        <div className="skeleton" style={{ height: '300px' }} />
      </div>
    );
  }

  // Format weekly steps chart data
  const chartData = (weeklySteps || []).map((s: any) => ({
    day: new Date(s.loggedAt).toLocaleDateString(undefined, { weekday: 'short' }),
    steps: s.steps,
  }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      <div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '6px' }}>Welcome back!</h1>
        <p style={{ color: 'var(--text-sub)', fontSize: '0.95rem' }}>Here is your health summary for today.</p>
      </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
        {/* Weight */}
        <div className="card" onClick={() => onNavigate('weight')} style={{ cursor: 'pointer' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-sub)' }}>WEIGHT</span>
            <span style={{ fontSize: '1.2rem' }}>⚖️</span>
          </div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 700 }}>{stats?.currentWeight || 0} <span style={{ fontSize: '1rem', fontWeight: 500 }}>kg</span></h2>
          <p style={{ color: 'var(--primary)', fontSize: '0.8rem', marginTop: '6px', fontWeight: 600 }}>
            {stats?.totalLoss > 0 ? `▼ ${stats.totalLoss} kg lost` : stats?.totalLoss < 0 ? `▲ ${Math.abs(stats.totalLoss)} kg gained` : 'Starting weight'}
          </p>
        </div>

        {/* BMI */}
        <div className="card" onClick={() => onNavigate('bmi')} style={{ cursor: 'pointer' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-sub)' }}>BMI</span>
            <span style={{ fontSize: '1.2rem' }}>📊</span>
          </div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 700 }}>{bmiData?.bmi || 0}</h2>
          <span className="badge" style={{
            display: 'inline-block',
            padding: '3px 8px',
            borderRadius: '6px',
            fontSize: '0.75rem',
            fontWeight: 600,
            marginTop: '6px',
            backgroundColor: bmiData?.category === 'HEALTHY' ? 'rgba(34, 197, 94, 0.15)' : 'rgba(245, 158, 11, 0.15)',
            color: bmiData?.category === 'HEALTHY' ? 'var(--primary)' : 'var(--accent)'
          }}>
            {bmiData?.category || 'HEALTHY'}
          </span>
        </div>

        {/* Calories */}
        <div className="card" onClick={() => onNavigate('calories')} style={{ cursor: 'pointer' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-sub)' }}>DAILY CALORIES</span>
            <span style={{ fontSize: '1.2rem' }}>🔥</span>
          </div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 700 }}>{calories?.remainingCalories || 0} <span style={{ fontSize: '1rem', fontWeight: 500 }}>kcal</span></h2>
          <p style={{ color: 'var(--text-sub)', fontSize: '0.8rem', marginTop: '6px' }}>
            Consumed: {calories?.caloriesConsumed || 0} kcal
          </p>
        </div>

        {/* Water */}
        <div className="card" onClick={() => onNavigate('water')} style={{ cursor: 'pointer' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-sub)' }}>WATER</span>
            <span style={{ fontSize: '1.2rem' }}>💧</span>
          </div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 700 }}>{water?.glasses || 0} / <span style={{ fontSize: '1rem', fontWeight: 500, color: 'var(--text-sub)' }}>8 glasses</span></h2>
          <p style={{ color: 'var(--text-sub)', fontSize: '0.8rem', marginTop: '6px' }}>
            Goal: {Math.min(100, Math.round(((water?.glasses || 0) / 8) * 100))}% reached
          </p>
        </div>
      </div>

      {/* Quick Action Buttons */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
        <button className="btn btn-primary" onClick={handleQuickWater}>
          <span>+ Add Glass Water</span>
        </button>
        <button className="btn btn-secondary" onClick={handleQuickSteps}>
          <span>Log Today's Steps</span>
        </button>
        <button className="btn btn-secondary" onClick={() => onNavigate('weight')}>
          <span>Record New Weight</span>
        </button>
        <button className="btn btn-secondary" onClick={() => onNavigate('ai-chat')}>
          <span>Ask AI Coach</span>
        </button>
      </div>

      {/* Weekly Activity Chart */}
      <div className="card" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '20px' }}>Weekly Step Tracker</h3>
        {chartData.length === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', padding: '40px 0' }}>
            <span style={{ fontSize: '2rem' }}>🚶‍♂️</span>
            <p style={{ color: 'var(--text-sub)', fontSize: '0.9rem' }}>No steps recorded in the past week. Start logging steps to view history!</p>
          </div>
        ) : (
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="day" stroke="var(--text-sub)" fontSize={12} tickLine={false} />
                <YAxis stroke="var(--text-sub)" fontSize={12} tickLine={false} />
                <Tooltip cursor={{ fill: 'rgba(34, 197, 94, 0.05)' }} contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)', borderRadius: '8px' }} />
                <Bar dataKey="steps" fill="var(--primary)" radius={[4, 4, 0, 0]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
};
