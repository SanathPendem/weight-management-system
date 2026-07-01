import React, { useState, useEffect } from 'react';
import { useBmi, useProfile } from '../hooks/useWeightManager';

export const BmiCalculator: React.FC = () => {
  const { data: serverBmi, isLoading } = useBmi();
  const { profile } = useProfile();

  // For interactive calculator testing
  const [weight, setWeight] = useState(70);
  const [height, setHeight] = useState(175);
  const [calcBmi, setCalcBmi] = useState(22.9);

  useEffect(() => {
    if (profile) {
      setWeight(profile.currentWeight);
      setHeight(profile.height);
    }
  }, [profile]);

  useEffect(() => {
    const heightM = height / 100;
    const computed = weight / (heightM * heightM);
    setCalcBmi(Math.round(computed * 10) / 10);
  }, [weight, height]);

  if (isLoading) {
    return <div className="skeleton" style={{ height: '300px' }} />;
  }

  // Categories helper
  const getCategoryDetails = (bmiValue: number) => {
    if (bmiValue < 18.5) return { label: 'Underweight', color: '#0ea5e9', range: 'Below 18.5' };
    if (bmiValue >= 18.5 && bmiValue < 25.0) return { label: 'Normal Weight', color: '#22c55e', range: '18.5 – 24.9' };
    if (bmiValue >= 25.0 && bmiValue < 30.0) return { label: 'Overweight', color: '#f59e0b', range: '25.0 – 29.9' };
    return { label: 'Obese', color: '#ef4444', range: '30.0 and Above' };
  };

  const currentCat = getCategoryDetails(calcBmi);
  const heightInM = height / 100;
  const minHealthyWeight = Math.round(18.5 * heightInM * heightInM * 10) / 10;
  const maxHealthyWeight = Math.round(24.9 * heightInM * heightInM * 10) / 10;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      <div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '6px' }}>BMI Calculator</h1>
        <p style={{ color: 'var(--text-sub)', fontSize: '0.95rem' }}>Body Mass Index (BMI) evaluates your body weight relative to your height.</p>
      </div>

      {/* Main Overview */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
        {/* Profile BMI display */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '32px 20px', textAlign: 'center' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-sub)' }}>YOUR PROFILE BMI</span>
          <h1 style={{ fontSize: '3.5rem', fontWeight: 800, margin: '12px 0', color: 'var(--primary)' }}>
            {serverBmi?.bmi || '0'}
          </h1>
          <span className="badge" style={{
            padding: '4px 12px',
            borderRadius: '6px',
            fontSize: '0.85rem',
            fontWeight: 700,
            backgroundColor: serverBmi?.category === 'HEALTHY' ? 'rgba(34, 197, 94, 0.15)' : 'rgba(245, 158, 11, 0.15)',
            color: serverBmi?.category === 'HEALTHY' ? 'var(--primary)' : 'var(--accent)'
          }}>
            {serverBmi?.category === 'HEALTHY' ? 'Normal / Healthy' : serverBmi?.category || 'HEALTHY'}
          </span>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-sub)', marginTop: '16px' }}>{serverBmi?.description}</p>
        </div>

        {/* Dynamic Calculator Sliders */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Interactive Test Tool</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-sub)' }}>Adjust sliders to simulate weight or height changes and view shifts instantly.</p>

          <div className="form-group" style={{ margin: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-sub)' }}>
              <span>HEIGHT</span>
              <span style={{ color: 'var(--text-main)' }}>{height} cm</span>
            </div>
            <input
              type="range"
              min="100"
              max="220"
              className="slider"
              value={height}
              onChange={(e) => setHeight(parseInt(e.target.value))}
              style={{ width: '100%', margin: '8px 0', accentColor: 'var(--primary)' }}
            />
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-sub)' }}>
              <span>WEIGHT</span>
              <span style={{ color: 'var(--text-main)' }}>{weight} kg</span>
            </div>
            <input
              type="range"
              min="30"
              max="150"
              className="slider"
              value={weight}
              onChange={(e) => setWeight(parseInt(e.target.value))}
              style={{ width: '100%', margin: '8px 0', accentColor: 'var(--primary)' }}
            />
          </div>

          <div style={{ borderTop: '0.5px solid var(--border)', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-sub)', fontWeight: 500 }}>SIMULATED BMI</span>
              <h3 style={{ fontSize: '1.4rem', fontWeight: 700 }}>{calcBmi}</h3>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-sub)', fontWeight: 500 }}>CATEGORY</span>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: currentCat.color }}>{currentCat.label}</h3>
            </div>
          </div>
        </div>
      </div>

      {/* Healthy Weight Card & Scale */}
      <div className="card">
        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '16px' }}>Ideal Weight Range</h3>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-sub)', marginBottom: '20px' }}>
          For your height of <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>{height} cm</span>, the healthy weight range is between{' '}
          <span style={{ fontWeight: 600, color: 'var(--primary)' }}>{minHealthyWeight} kg</span> and{' '}
          <span style={{ fontWeight: 600, color: 'var(--primary)' }}>{maxHealthyWeight} kg</span>.
        </p>

        {/* Gauge Scale Visual */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', height: '14px', borderRadius: '999px', overflow: 'hidden' }}>
            <div style={{ flex: 18.5, backgroundColor: '#0ea5e9' }} title="Underweight (< 18.5)" />
            <div style={{ flex: 6.5, backgroundColor: '#22c55e' }} title="Normal (18.5 - 24.9)" />
            <div style={{ flex: 5, backgroundColor: '#f59e0b' }} title="Overweight (25.0 - 29.9)" />
            <div style={{ flex: 10, backgroundColor: '#ef4444' }} title="Obese (>= 30.0)" />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-sub)', fontWeight: 600, padding: '0 4px' }}>
            <span>Underweight</span>
            <span>Normal</span>
            <span>Overweight</span>
            <span>Obese</span>
          </div>
        </div>
      </div>
    </div>
  );
};
