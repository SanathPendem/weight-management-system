import React from 'react';
import { useAiSuggestions, useMeals } from '../hooks/useWeightManager';
import { api } from '../services/api';

export const MealPlanner: React.FC = () => {
  const { mealSuggestions, isLoadingMeals, refetchMeals } = useAiSuggestions();
  const { logMeal } = useMeals();

  const handleGenerate = () => {
    refetchMeals();
  };

  const handleLogSuggested = async (suggested: any) => {
    // 1. First find or create a custom food item in database matching the name and calories
    try {
      const foodItem = await api.createCustomFood({
        name: suggested.name,
        calories: suggested.calories,
        protein: suggested.protein,
        carbs: suggested.carbs,
        fat: suggested.fat,
        servingSize: 1,
        unit: 'serving',
      });

      // 2. Log it as a meal
      await logMeal({
        foodItemId: foodItem.id,
        mealType: suggested.mealType || 'LUNCH',
        quantity: 1,
      });
    } catch (e) {
      console.error('Failed to log suggested meal:', e);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      <div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '6px' }}>AI Meal Planner</h1>
        <p style={{ color: 'var(--text-sub)', fontSize: '0.95rem' }}>Generate custom meal recommendations tailored to your daily calorie budget and dietary preferences.</p>
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '32px', textAlign: 'center', gap: '16px' }}>
        <span style={{ fontSize: '3rem' }}>🤖</span>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Personalized AI Suggestions</h2>
        <p style={{ color: 'var(--text-sub)', fontSize: '0.9rem', maxWidth: '500px' }}>
          Our AI scans your remaining calorie budget and diet preferences to compile a set of custom healthy options for Breakfast, Lunch, and Dinner.
        </p>
        <button
          className="btn btn-primary"
          onClick={handleGenerate}
          disabled={isLoadingMeals}
          style={{ padding: '12px 24px', fontSize: '1rem' }}
        >
          {isLoadingMeals ? 'Generating Plan...' : 'Generate Meal Suggestions'}
        </button>
      </div>

      {isLoadingMeals && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
          <div className="skeleton skeleton-card" />
          <div className="skeleton skeleton-card" />
          <div className="skeleton skeleton-card" />
        </div>
      )}

      {!isLoadingMeals && mealSuggestions.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Your Recommended Menu</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
            {mealSuggestions.map((meal: any, idx: number) => (
              <div key={idx} className="card" style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
                <div>
                  <span style={{
                    fontSize: '0.75rem', fontWeight: 700, padding: '3px 8px', borderRadius: '4px',
                    backgroundColor: 'rgba(14, 165, 233, 0.15)', color: 'var(--secondary)', display: 'inline-block', marginBottom: '12px'
                  }}>
                    {meal.mealType}
                  </span>
                  <h4 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '8px' }}>{meal.name}</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-sub)', marginBottom: '16px', lineHeight: '1.4' }}>{meal.description}</p>
                  
                  {/* Macros info */}
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '20px' }}>
                    <div style={{ padding: '6px 10px', backgroundColor: 'var(--bg-app)', borderRadius: '6px', fontSize: '0.8rem', textAlign: 'center' }}>
                      <div style={{ fontWeight: 700 }}>{meal.protein}g</div>
                      <div style={{ color: 'var(--text-sub)', fontSize: '0.7rem' }}>Protein</div>
                    </div>
                    <div style={{ padding: '6px 10px', backgroundColor: 'var(--bg-app)', borderRadius: '6px', fontSize: '0.8rem', textAlign: 'center' }}>
                      <div style={{ fontWeight: 700 }}>{meal.carbs}g</div>
                      <div style={{ color: 'var(--text-sub)', fontSize: '0.7rem' }}>Carbs</div>
                    </div>
                    <div style={{ padding: '6px 10px', backgroundColor: 'var(--bg-app)', borderRadius: '6px', fontSize: '0.8rem', textAlign: 'center' }}>
                      <div style={{ fontWeight: 700 }}>{meal.fat}g</div>
                      <div style={{ color: 'var(--text-sub)', fontSize: '0.7rem' }}>Fat</div>
                    </div>
                  </div>
                </div>

                <div style={{ borderTop: '0.5px solid var(--border)', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--primary)' }}>{meal.calories} kcal</span>
                  <button className="btn btn-secondary btn-sm" onClick={() => handleLogSuggested(meal)}>
                    Log Meal
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
