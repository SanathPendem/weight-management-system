import React, { useState } from 'react';
import { useExercise } from '../hooks/useWeightManager';
import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';

export const ExerciseTracker: React.FC = () => {
  const { exercises, logExercise, removeExercise, isLoading } = useExercise();

  const { data: exerciseTypes, isLoading: loadingTypes } = useQuery({
    queryKey: ['exerciseTypes'],
    queryFn: () => api.getExerciseTypes(),
  });

  const [selectedType, setSelectedType] = useState('');
  const [duration, setDuration] = useState('');
  const [note, setNote] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedType || !duration) return;

    const mins = parseFloat(duration);
    const typeId = parseInt(selectedType, 10);
    if (!isNaN(mins) && mins > 0 && !isNaN(typeId)) {
      await logExercise({
        exerciseTypeId: typeId,
        durationMinutes: mins,
        note: note || undefined,
      });
      setSelectedType('');
      setDuration('');
      setNote('');
    }
  };

  const isPageLoading = isLoading || loadingTypes;

  if (isPageLoading) {
    return <div className="skeleton" style={{ height: '300px' }} />;
  }

  // Calculate total calories burned
  const totalBurned = exercises.reduce((acc: number, ex: any) => acc + ex.caloriesBurned, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      <div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '6px' }}>Exercise Tracker</h1>
        <p style={{ color: 'var(--text-sub)', fontSize: '0.95rem' }}>Log workouts and track active calories burned during activities.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
        {/* Log workout form */}
        <div className="card">
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '16px' }}>Log a Workout</h3>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Exercise Type</label>
              <select
                className="form-select"
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                required
              >
                <option value="">Select exercise...</option>
                {exerciseTypes?.map((et: any) => (
                  <option key={et.id} value={et.id}>
                    [{et.category}] {et.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Duration (Minutes)</label>
              <input
                type="number"
                placeholder="e.g. 30"
                className="form-input"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Note (optional)</label>
              <input
                type="text"
                placeholder="e.g. High intensity"
                className="form-input"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              Log Exercise
            </button>
          </form>
        </div>

        {/* Workout summary card */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
          <span style={{ fontSize: '3rem', marginBottom: '8px' }}>⚡</span>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Calories Burned Today</h3>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary)', margin: '12px 0' }}>
            {Math.round(totalBurned)} <span style={{ fontSize: '1.2rem', fontWeight: 500 }}>kcal</span>
          </h1>
          <p style={{ color: 'var(--text-sub)', fontSize: '0.85rem' }}>
            Total active workouts logged: {exercises.length}
          </p>
        </div>
      </div>

      {/* Today's exercise logs */}
      <div className="card">
        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '16px' }}>Today's Exercise Logs</h3>
        {exercises.length === 0 ? (
          <p style={{ color: 'var(--text-sub)', fontSize: '0.9rem' }}>No workouts logged today yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {exercises.map((ex: any) => (
              <div key={ex.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderBottom: '0.5px solid var(--border)' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{
                      fontSize: '0.7rem', fontWeight: 700, padding: '2px 6px', borderRadius: '4px',
                      backgroundColor: 'rgba(34, 197, 94, 0.12)', color: 'var(--primary)'
                    }}>
                      {ex.exerciseType.category}
                    </span>
                    <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>{ex.exerciseType.name}</span>
                  </div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-sub)' }}>
                    Duration: {ex.durationMinutes} mins {ex.note ? `| Note: ${ex.note}` : ''}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '1.05rem' }}>-{Math.round(ex.caloriesBurned)} kcal</span>
                  <button onClick={() => removeExercise(ex.id)} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', fontSize: '0.8rem' }}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
