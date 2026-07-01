import React, { useState, useEffect } from 'react';
import { useMood } from '../hooks/useWeightManager';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export const MoodLog: React.FC = () => {
  const { moodToday, history, logMood, isLoading } = useMood();

  const [selectedMood, setSelectedMood] = useState(3); // default neutral
  const [stressLevel, setStressLevel] = useState(3); // default moderate
  const [sleepHours, setSleepHours] = useState('7');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (moodToday) {
      setSelectedMood(moodToday.mood);
      setStressLevel(moodToday.stressLevel);
      setSleepHours(moodToday.sleepHours.toString());
      setNote(moodToday.note || '');
    }
  }, [moodToday]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const sleep = parseFloat(sleepHours);
    if (!isNaN(sleep) && sleep >= 0) {
      await logMood({
        mood: selectedMood,
        stressLevel,
        sleepHours: sleep,
        note: note || undefined,
      });
    }
  };

  if (isLoading) {
    return <div className="skeleton" style={{ height: '300px' }} />;
  }

  const moods = [
    { value: 1, emoji: '😢', label: 'Sad' },
    { value: 2, emoji: '😕', label: 'Low' },
    { value: 3, emoji: '😐', label: 'Neutral' },
    { value: 4, emoji: '🙂', label: 'Good' },
    { value: 5, emoji: '😄', label: 'Great' },
  ];

  // Format chart data (chronological order)
  const chartData = history.map((m: any) => ({
    day: new Date(m.loggedAt).toLocaleDateString(undefined, { weekday: 'short' }),
    mood: m.mood,
    sleep: m.sleepHours,
  }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      <div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '6px' }}>Mood & Wellness</h1>
        <p style={{ color: 'var(--text-sub)', fontSize: '0.95rem' }}>Log your daily mental wellness, stress levels, and sleep hours.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
        {/* Mood Form */}
        <div className="card">
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '16px' }}>Daily Check-In</h3>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            
            {/* Emoji selector */}
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">How are you feeling today?</label>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px' }}>
                {moods.map((m) => (
                  <button
                    key={m.value}
                    type="button"
                    onClick={() => setSelectedMood(m.value)}
                    style={{
                      background: selectedMood === m.value ? 'rgba(34, 197, 94, 0.15)' : 'none',
                      border: selectedMood === m.value ? '1px solid var(--primary)' : 'none',
                      borderRadius: '8px', padding: '6px', fontSize: '1.8rem', cursor: 'pointer',
                      display: 'flex', flexDirection: 'column', alignItems: 'center', transition: 'all 0.2s'
                    }}
                    title={m.label}
                  >
                    <span>{m.emoji}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Stress level */}
            <div className="form-group" style={{ margin: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-sub)' }}>
                <span>STRESS LEVEL</span>
                <span style={{ color: 'var(--text-main)' }}>{stressLevel} / 5</span>
              </div>
              <input
                type="range" min="1" max="5" className="slider"
                value={stressLevel} onChange={(e) => setStressLevel(parseInt(e.target.value))}
                style={{ width: '100%', margin: '6px 0', accentColor: 'var(--primary)' }}
              />
            </div>

            {/* Sleep hours */}
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Sleep Duration (Hours)</label>
              <input
                type="number" step="0.5" placeholder="e.g. 7.5" className="form-input"
                value={sleepHours} onChange={(e) => setSleepHours(e.target.value)} required
              />
            </div>

            {/* Notes */}
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Daily Notes</label>
              <input
                type="text" placeholder="e.g. Slept early, felt energetic" className="form-input"
                value={note} onChange={(e) => setNote(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary">Save Check-In</button>
          </form>
        </div>

        {/* Weekly wellness trends */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Weekly Mood & Sleep</h3>
          {chartData.length === 0 ? (
            <p style={{ color: 'var(--text-sub)', fontSize: '0.9rem', textAlign: 'center', padding: '40px 0' }}>No check-ins logged this week.</p>
          ) : (
            <div style={{ width: '100%', height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="day" stroke="var(--text-sub)" fontSize={11} tickLine={false} />
                  <YAxis yAxisId="left" domain={[1, 5]} stroke="var(--primary)" fontSize={11} tickLine={false} />
                  <YAxis yAxisId="right" orientation="right" domain={[0, 12]} stroke="var(--secondary)" fontSize={11} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)', borderRadius: '8px' }} />
                  <Line yAxisId="left" type="monotone" dataKey="mood" stroke="var(--primary)" strokeWidth={2.5} name="Mood (1-5)" />
                  <Line yAxisId="right" type="monotone" dataKey="sleep" stroke="var(--secondary)" strokeWidth={2.5} name="Sleep (hrs)" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
