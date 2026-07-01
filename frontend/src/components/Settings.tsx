import React, { useState, useEffect } from 'react';
import { useProfile } from '../hooks/useWeightManager';

export const Settings: React.FC = () => {
  const { profile, updateProfile, isUpdating, isLoading } = useProfile();

  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('MALE');
  const [height, setHeight] = useState('');
  const [currentWeight, setCurrentWeight] = useState('');
  const [goalWeight, setGoalWeight] = useState('');
  const [activityLevel, setActivityLevel] = useState('MODERATE');
  const [dietPreference, setDietPreference] = useState('BALANCED');

  useEffect(() => {
    if (profile) {
      setName(profile.name);
      setAge(profile.age.toString());
      setGender(profile.gender);
      setHeight(profile.height.toString());
      setCurrentWeight(profile.currentWeight.toString());
      setGoalWeight(profile.goalWeight.toString());
      setActivityLevel(profile.activityLevel);
      setDietPreference(profile.dietPreference);
    }
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({
      name,
      age: parseInt(age, 10),
      gender,
      height: parseFloat(height),
      currentWeight: parseFloat(currentWeight),
      goalWeight: parseFloat(goalWeight),
      activityLevel,
      dietPreference,
    });
  };

  if (isLoading) {
    return <div className="skeleton" style={{ height: '350px' }} />;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      <div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '6px' }}>Settings</h1>
        <p style={{ color: 'var(--text-sub)', fontSize: '0.95rem' }}>Configure your personal profile metrics, activity levels, and diet choices.</p>
      </div>

      <div className="card">
        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '20px' }}>Edit Profile Profile Details</h3>
        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
          
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input type="text" className="form-input" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>

          <div className="form-group">
            <label className="form-label">Age</label>
            <input type="number" className="form-input" value={age} onChange={(e) => setAge(e.target.value)} required />
          </div>

          <div className="form-group">
            <label className="form-label">Gender</label>
            <select className="form-select" value={gender} onChange={(e) => setGender(e.target.value)}>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Height (cm)</label>
            <input type="number" step="0.1" className="form-input" value={height} onChange={(e) => setHeight(e.target.value)} required />
          </div>

          <div className="form-group">
            <label className="form-label">Current Weight (kg)</label>
            <input type="number" step="0.1" className="form-input" value={currentWeight} onChange={(e) => setCurrentWeight(e.target.value)} required />
          </div>

          <div className="form-group">
            <label className="form-label">Goal Weight (kg)</label>
            <input type="number" step="0.1" className="form-input" value={goalWeight} onChange={(e) => setGoalWeight(e.target.value)} required />
          </div>

          <div className="form-group">
            <label className="form-label">Activity Level</label>
            <select className="form-select" value={activityLevel} onChange={(e) => setActivityLevel(e.target.value)}>
              <option value="SEDENTARY">Sedentary (Little to no exercise)</option>
              <option value="LIGHT">Lightly Active (1-3 days/week)</option>
              <option value="MODERATE">Moderately Active (3-5 days/week)</option>
              <option value="VERY">Very Active (6-7 days/week)</option>
              <option value="EXTRA">Extra Active (Hard exercise/physical job)</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Dietary Preference</label>
            <select className="form-select" value={dietPreference} onChange={(e) => setDietPreference(e.target.value)}>
              <option value="BALANCED">Balanced Diet</option>
              <option value="LOW_CARB">Low Carb</option>
              <option value="KETO">Ketogenic (Keto)</option>
              <option value="VEGETARIAN">Vegetarian</option>
              <option value="VEGAN">Vegan</option>
              <option value="PALEO">Paleo</option>
            </select>
          </div>

          <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
            <button type="submit" className="btn btn-primary" style={{ padding: '12px 28px' }} disabled={isUpdating}>
              {isUpdating ? 'Saving Changes...' : 'Save Settings'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
