import React, { useState, useEffect } from 'react';
import { Dashboard } from './components/Dashboard';
import { WeightTracker } from './components/WeightTracker';
import { BmiCalculator } from './components/BmiCalculator';
import { CalorieTracker } from './components/CalorieTracker';
import { MealPlanner } from './components/MealPlanner';
import { ExerciseTracker } from './components/ExerciseTracker';
import { WaterTracker } from './components/WaterTracker';
import { StepCounter } from './components/StepCounter';
import { Measurements } from './components/Measurements';
import { FastingTimer } from './components/FastingTimer';
import { MoodLog } from './components/MoodLog';
import { ProgressReport } from './components/ProgressReport';
import { Achievements } from './components/Achievements';
import { AdminAnalytics } from './components/AdminAnalytics';
import { Settings } from './components/Settings';
import { AiChat } from './components/AiChat';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isDark, setIsDark] = useState(false);

  // Initialize Dark Mode from OS preference or localStorage
  useEffect(() => {
    const savedDark = localStorage.getItem('theme') === 'dark';
    setIsDark(savedDark);
    if (savedDark) {
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    localStorage.setItem('theme', nextDark ? 'dark' : 'light');
    if (nextDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const renderActiveComponent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard onNavigate={setActiveTab} />;
      case 'weight': return <WeightTracker />;
      case 'bmi': return <BmiCalculator />;
      case 'calories': return <CalorieTracker />;
      case 'meal-planner': return <MealPlanner />;
      case 'exercise': return <ExerciseTracker />;
      case 'water': return <WaterTracker />;
      case 'steps': return <StepCounter />;
      case 'measurements': return <Measurements />;
      case 'fasting': return <FastingTimer />;
      case 'mood': return <MoodLog />;
      case 'reports': return <ProgressReport />;
      case 'achievements': return <Achievements />;
      case 'admin': return <AdminAnalytics />;
      case 'settings': return <Settings />;
      case 'ai-chat': return <AiChat />;
      case 'wellness': return <WellnessHub onNavigate={setActiveTab} />;
      default: return <Dashboard onNavigate={setActiveTab} />;
    }
  };

  const navItems = [
    { key: 'dashboard', label: 'Dashboard', icon: '🏠' },
    { key: 'weight', label: 'Weight Tracker', icon: '⚖️' },
    { key: 'bmi', label: 'BMI Calculator', icon: '📊' },
    { key: 'calories', label: 'Calorie Tracker', icon: '🔥' },
    { key: 'meal-planner', label: 'AI Meal Planner', icon: '🤖' },
    { key: 'exercise', label: 'Exercise Tracker', icon: '⚡' },
    { key: 'water', label: 'Water Tracker', icon: '💧' },
    { key: 'steps', label: 'Step Counter', icon: '🚶‍♂️' },
    { key: 'measurements', label: 'Measurements', icon: '📏' },
    { key: 'fasting', label: 'Fasting Timer', icon: '⏳' },
    { key: 'mood', label: 'Mood Log', icon: '🧠' },
    { key: 'reports', label: 'Progress Reports', icon: '📋' },
    { key: 'achievements', label: 'Achievements', icon: '🏆' },
    { key: 'admin', label: 'Admin Analytics', icon: '🛡️' },
    { key: 'settings', label: 'Settings', icon: '⚙️' },
  ];

  return (
    <div className="app-container">
      {/* Sidebar Desktop */}
      <aside className="sidebar">
        <div className="logo-container">
          <span style={{ fontSize: '1.6rem' }}>🍏</span>
          <span className="logo-text">AuraWeight</span>
        </div>
        <nav className="nav-links">
          {navItems.map((item) => (
            <a
              key={item.key}
              href={`#${item.key}`}
              className={`nav-item ${activeTab === item.key ? 'active' : ''}`}
              onClick={(e) => { e.preventDefault(); setActiveTab(item.key); }}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </a>
          ))}
        </nav>
        <button className="btn btn-secondary" onClick={toggleDarkMode} style={{ marginTop: '20px', width: '100%' }}>
          {isDark ? '☀️ Light Mode' : '🌙 Dark Mode'}
        </button>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        {renderActiveComponent()}
      </main>

      {/* Mobile Navigation Bottom Tabs (5 Tabs) */}
      <nav className="mobile-nav">
        <a href="#home" className={`mobile-nav-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('dashboard'); }}>
          <span style={{ fontSize: '1.2rem' }}>🏠</span>
          <span>Home</span>
        </a>
        <a href="#calories" className={`mobile-nav-item ${activeTab === 'calories' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('calories'); }}>
          <span style={{ fontSize: '1.2rem' }}>🔥</span>
          <span>Calories</span>
        </a>
        <a href="#weight" className={`mobile-nav-item ${activeTab === 'weight' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('weight'); }}>
          <span style={{ fontSize: '1.2rem' }}>⚖️</span>
          <span>Weight</span>
        </a>
        <a href="#wellness" className={`mobile-nav-item ${activeTab === 'wellness' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('wellness'); }}>
          <span style={{ fontSize: '1.2rem' }}>🌿</span>
          <span>Wellness</span>
        </a>
        <a href="#coach" className={`mobile-nav-item ${activeTab === 'ai-chat' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('ai-chat'); }}>
          <span style={{ fontSize: '1.2rem' }}>🤖</span>
          <span>Coach</span>
        </a>
      </nav>
    </div>
  );
};

// --- MOBILE WELLNESS HUB SUB-COMPONENT ---
const WellnessHub: React.FC<{ onNavigate: (page: string) => void }> = ({ onNavigate }) => {
  const hubs = [
    { key: 'water', label: 'Water Tracker', icon: '💧', desc: 'Hydration goal logging' },
    { key: 'steps', label: 'Step Counter', icon: '🚶‍♂️', desc: 'Step milestones & metrics' },
    { key: 'fasting', label: 'Fasting Timer', icon: '⏳', desc: 'Intermittent fast tracker' },
    { key: 'mood', label: 'Mood & Sleep', icon: '🧠', desc: 'Wellness checklist check-in' },
    { key: 'measurements', label: 'Measurements', icon: '📏', desc: 'Log chest, hips, waist lines' },
    { key: 'achievements', label: 'Achievements', icon: '🏆', desc: 'Review unlocked badges' },
    { key: 'reports', label: 'Progress Reports', icon: '📋', desc: 'Export PDF/CSV summaries' },
    { key: 'settings', label: 'Profile Settings', icon: '⚙️', desc: 'Update age, goals & preference' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 700, marginBottom: '4px' }}>Wellness Center</h1>
        <p style={{ color: 'var(--text-sub)', fontSize: '0.85rem' }}>Select a tracker module below to view detailed analytics.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        {hubs.map((hub) => (
          <div
            key={hub.key}
            className="card"
            onClick={() => onNavigate(hub.key)}
            style={{ cursor: 'pointer', padding: '16px', display: 'flex', flexDirection: 'column', gap: '4px' }}
          >
            <span style={{ fontSize: '1.8rem' }}>{hub.icon}</span>
            <span style={{ fontWeight: 700, fontSize: '0.9rem', marginTop: '6px' }}>{hub.label}</span>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-sub)' }}>{hub.desc}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default App;
