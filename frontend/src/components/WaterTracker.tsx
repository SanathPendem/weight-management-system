import React from 'react';
import { useWater } from '../hooks/useWeightManager';

export const WaterTracker: React.FC = () => {
  const { water, history, logWater, isLoadingWater } = useWater();

  const handleAdd = (qty: number) => {
    logWater(qty);
  };

  if (isLoadingWater) {
    return <div className="skeleton" style={{ height: '300px' }} />;
  }

  const glassesLogged = water?.glasses || 0;
  const goal = 8; // Default 8 glasses
  const percent = Math.min(100, Math.round((glassesLogged / goal) * 100));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      <div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '6px' }}>Water Tracker</h1>
        <p style={{ color: 'var(--text-sub)', fontSize: '0.95rem' }}>Track your daily water intake and keep your body hydrated.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
        {/* Animated cup display */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '32px 20px' }}>
          {/* Glass Tapered Container */}
          <div style={{
            width: '120px', height: '170px',
            border: '4px solid var(--border)',
            borderTop: 'none',
            borderRadius: '0 0 16px 16px',
            position: 'relative',
            overflow: 'hidden',
            marginBottom: '20px',
            boxShadow: 'inset 0 0 10px rgba(0, 0, 0, 0.05)'
          }}>
            {/* Water Fill */}
            <div style={{
              position: 'absolute', bottom: 0, left: 0, right: 0,
              height: `${percent}%`,
              backgroundColor: 'rgba(14, 165, 233, 0.75)',
              transition: 'height 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              {percent > 15 && (
                <span style={{ color: 'white', fontWeight: 700, fontSize: '0.9rem' }}>{percent}%</span>
              )}
            </div>
          </div>

          <h2 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '4px' }}>{glassesLogged} / {goal} glasses</h2>
          <p style={{ color: 'var(--text-sub)', fontSize: '0.85rem' }}>Daily Target: 2.0 Liters (8 glasses)</p>
        </div>

        {/* Quick Log controls */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '20px', justifyContent: 'center' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Log Hydration</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-sub)' }}>Add glasses of water consumed today. A standard glass holds 250ml.</p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <button className="btn btn-primary" onClick={() => handleAdd(1)} style={{ padding: '14px' }}>
              + 1 Glass (250ml)
            </button>
            <button className="btn btn-primary" onClick={() => handleAdd(2)} style={{ padding: '14px', backgroundColor: 'var(--secondary)' }}>
              + 2 Glasses (500ml)
            </button>
          </div>
          
          <button className="btn btn-secondary" onClick={() => handleAdd(-1)} disabled={glassesLogged <= 0} style={{ padding: '10px' }}>
            Remove 1 Glass
          </button>
        </div>
      </div>

      {/* Hydration History */}
      <div className="card">
        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '16px' }}>Hydration Log History</h3>
        {history.length === 0 ? (
          <p style={{ color: 'var(--text-sub)', fontSize: '0.9rem' }}>No water logged recently.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {history.map((log: any) => (
              <div key={log.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', borderBottom: '0.5px solid var(--border)' }}>
                <span style={{ fontWeight: 500 }}>
                  {new Date(log.loggedAt).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
                </span>
                <span style={{ fontWeight: 700, color: 'var(--secondary)' }}>{log.glasses} glasses ({log.glasses * 250} ml)</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
