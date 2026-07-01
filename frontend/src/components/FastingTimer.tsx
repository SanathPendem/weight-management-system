import React, { useState, useEffect } from 'react';
import { useFasting } from '../hooks/useWeightManager';

export const FastingTimer: React.FC = () => {
  const { activeFast, history, startFasting, stopFasting, isLoading } = useFasting();
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Active fast timer update loop
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (activeFast) {
      const startTime = new Date(activeFast.startTime).getTime();
      const updateTimer = () => {
        const diffMs = Date.now() - startTime;
        setElapsedSeconds(Math.floor(diffMs / 1000));
      };
      updateTimer(); // initial call
      interval = setInterval(updateTimer, 1000);
    } else {
      setElapsedSeconds(0);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [activeFast]);

  const handleStart = async () => {
    await startFasting();
  };

  const handleStop = async () => {
    if (window.confirm('Are you sure you want to stop fasting and save this log?')) {
      await stopFasting();
    }
  };

  if (isLoading) {
    return <div className="skeleton" style={{ height: '300px' }} />;
  }

  // Formatting helper: seconds to HH:MM:SS
  const formatTime = (totalSecs: number) => {
    const hrs = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    return [
      hrs.toString().padStart(2, '0'),
      mins.toString().padStart(2, '0'),
      secs.toString().padStart(2, '0'),
    ].join(':');
  };

  const targetHours = 16;
  const targetSeconds = targetHours * 3600;
  const percentCompleted = activeFast ? Math.min(100, Math.round((elapsedSeconds / targetSeconds) * 100)) : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      <div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '6px' }}>Fasting Timer</h1>
        <p style={{ color: 'var(--text-sub)', fontSize: '0.95rem' }}>Track your intermittent fasting windows and history.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
        {/* Fasting visual countdown/countup */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', textAlign: 'center' }}>
          {activeFast ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
              <span className="badge" style={{ backgroundColor: 'rgba(245, 158, 11, 0.15)', color: 'var(--accent)', fontWeight: 700, padding: '4px 10px', borderRadius: '6px' }}>
                ACTIVE FASTING
              </span>
              
              {/* Circular Ring Timer Visual */}
              <div style={{
                position: 'relative', width: '180px', height: '180px', borderRadius: '50%',
                border: '8px solid var(--border)',
                borderTopColor: 'var(--accent)',
                transform: `rotate(${percentCompleted * 3.6}deg)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'transform 0.5s ease', margin: '12px 0'
              }}>
                <div style={{
                  transform: `rotate(-${percentCompleted * 3.6}deg)`,
                  textAlign: 'center'
                }}>
                  <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-main)' }}>
                    {formatTime(elapsedSeconds)}
                  </h1>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-sub)', fontWeight: 600 }}>ELAPSED TIME</span>
                </div>
              </div>

              <p style={{ fontSize: '0.85rem', color: 'var(--text-sub)' }}>
                Target: {targetHours} hours ({percentCompleted}% completed)
              </p>

              <button className="btn btn-primary" onClick={handleStop} style={{ backgroundColor: 'var(--danger)', width: '100%', marginTop: '8px' }}>
                Stop Fasting & Save
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
              <span style={{ fontSize: '3rem' }}>⏰</span>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 700 }}>Ready to start your fast?</h2>
              <p style={{ color: 'var(--text-sub)', fontSize: '0.85rem', maxWidth: '300px' }}>
                We recommend the standard 16:8 fasting method (16 hours fasting, 8 hours eating window).
              </p>
              <button className="btn btn-primary" onClick={handleStart} style={{ padding: '12px 28px', marginTop: '8px' }}>
                Start 16h Fast Now
              </button>
            </div>
          )}
        </div>

        {/* Fasting history */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Fasting Log History</h3>
          {history.length === 0 ? (
            <p style={{ color: 'var(--text-sub)', fontSize: '0.9rem' }}>No completed fasts logged yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '280px', overflowY: 'auto' }}>
              {history.map((h: any) => (
                <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', borderBottom: '0.5px solid var(--border)' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                      {new Date(h.startTime).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-sub)' }}>
                      Start: {new Date(h.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <span style={{ fontWeight: 700, color: 'var(--accent)' }}>{h.durationHours} hrs</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
