import React from 'react';
import { useAchievements } from '../hooks/useWeightManager';

export const Achievements: React.FC = () => {
  const { data: achievements, isLoading } = useAchievements();

  if (isLoading) {
    return <div className="skeleton" style={{ height: '300px' }} />;
  }

  const getBadgeEmoji = (badge: string) => {
    switch (badge) {
      case 'FIRST_LOG': return '🎉';
      case 'WEIGHT_STREAK_7': return '👑';
      case 'CALORIE_UNDER': return '🛡️';
      case 'WATER_GOAL_3': return '💧';
      case 'STREAK_10K_STEPS': return '🏃‍♂️';
      case 'FASTING_16': return '⏳';
      default: return '🏅';
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      <div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '6px' }}>Gamified Badges</h1>
        <p style={{ color: 'var(--text-sub)', fontSize: '0.95rem' }}>Track your streaks, milestones, and wellness accomplishments.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
        {achievements?.map((ac) => (
          <div
            key={ac.badge}
            className="card"
            style={{
              display: 'flex', gap: '16px', alignItems: 'center',
              opacity: ac.unlocked ? 1 : 0.45,
              backgroundColor: ac.unlocked ? 'var(--bg-card)' : 'rgba(0,0,0,0.02)',
              borderStyle: ac.unlocked ? 'solid' : 'dashed'
            }}
          >
            {/* Badge Icon circle */}
            <div style={{
              width: '60px', height: '60px', borderRadius: '50%',
              backgroundColor: ac.unlocked ? 'rgba(34, 197, 94, 0.12)' : 'var(--border)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '2rem', flexShrink: 0
            }}>
              {getBadgeEmoji(ac.badge)}
            </div>

            <div>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '4px' }}>
                {ac.title} {ac.unlocked && '✨'}
              </h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-sub)', lineHeight: '1.3' }}>
                {ac.description}
              </p>
              {ac.unlocked && ac.unlockedAt && (
                <span style={{ fontSize: '0.7rem', color: 'var(--primary)', fontWeight: 600, display: 'block', marginTop: '6px' }}>
                  Unlocked on {new Date(ac.unlockedAt).toLocaleDateString()}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
