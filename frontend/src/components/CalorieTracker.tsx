import React, { useState, useEffect } from 'react';
import { useCaloriesSummary, useMeals } from '../hooks/useWeightManager';
import { api } from '../services/api';
import { ResponsiveContainer, PieChart, Pie, Cell, Legend, Tooltip } from 'recharts';

export const CalorieTracker: React.FC = () => {
  const { data: summary, isLoading: loadingSummary } = useCaloriesSummary();
  const { meals, logMeal, removeMeal, isLoading: loadingMeals } = useMeals();

  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [selectedFood, setSelectedFood] = useState<any | null>(null);
  const [quantity, setQuantity] = useState('1');
  const [mealType, setMealType] = useState('BREAKFAST');

  // Trigger search on query change
  useEffect(() => {
    const delayDebounce = setTimeout(async () => {
      if (search.trim()) {
        const results = await api.searchFood(search);
        setSearchResults(results);
      } else {
        setSearchResults([]);
      }
    }, 300);
    return () => clearTimeout(delayDebounce);
  }, [search]);

  const handleSelectFood = (food: any) => {
    setSelectedFood(food);
    setSearch('');
    setSearchResults([]);
  };

  const handleLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFood) return;

    const qty = parseFloat(quantity);
    if (!isNaN(qty) && qty > 0) {
      await logMeal({
        foodItemId: selectedFood.id,
        mealType,
        quantity: qty,
      });
      setSelectedFood(null);
      setQuantity('1');
    }
  };

  const isLoading = loadingSummary || loadingMeals;
  if (isLoading) {
    return <div className="skeleton" style={{ height: '400px' }} />;
  }

  // Format macro chart data
  const macroData = [
    { name: 'Carbs', value: summary?.consumedMacros?.carbs || 0 },
    { name: 'Protein', value: summary?.consumedMacros?.protein || 0 },
    { name: 'Fat', value: summary?.consumedMacros?.fat || 0 },
  ].filter((m) => m.value > 0);

  const COLORS = ['#0ea5e9', '#22c55e', '#f59e0b']; // sky-500, green-500, amber-500

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      <div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '6px' }}>Calorie Tracker</h1>
        <p style={{ color: 'var(--text-sub)', fontSize: '0.95rem' }}>Monitor your daily calorie intake and macro nutrition balances.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
        {/* Left Side: Log food */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Log a Meal</h3>
          
          {!selectedFood ? (
            <div className="form-group" style={{ position: 'relative' }}>
              <label className="form-label">Search Food Item</label>
              <input
                type="text"
                placeholder="e.g. Chicken breast, Oatmeal..."
                className="form-input"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {searchResults.length > 0 && (
                <div style={{
                  position: 'absolute', top: '100%', left: 0, right: 0,
                  backgroundColor: 'var(--bg-card)', border: '0.5px solid var(--border)',
                  borderRadius: '8px', zIndex: 10, maxHeight: '200px', overflowY: 'auto',
                  boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
                }}>
                  {searchResults.map((f) => (
                    <div
                      key={f.id}
                      onClick={() => handleSelectFood(f)}
                      style={{ padding: '10px 14px', cursor: 'pointer', borderBottom: '0.5px solid var(--border)' }}
                    >
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{f.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-sub)' }}>{f.calories} kcal per {f.servingSize}{f.unit}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleLog} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ padding: '10px', backgroundColor: 'rgba(34, 197, 94, 0.05)', borderRadius: '8px', border: '0.5px solid var(--border)' }}>
                <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{selectedFood.name}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-sub)' }}>
                  {selectedFood.calories} kcal / P: {selectedFood.protein}g / C: {selectedFood.carbs}g / F: {selectedFood.fat}g
                </div>
                <button type="button" onClick={() => setSelectedFood(null)} style={{ background: 'none', border: 'none', color: 'var(--danger)', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer', marginTop: '6px' }}>Change Food</button>
              </div>

              <div className="form-group">
                <label className="form-label">Meal Type</label>
                <select className="form-select" value={mealType} onChange={(e) => setMealType(e.target.value)}>
                  <option value="BREAKFAST">Breakfast</option>
                  <option value="LUNCH">Lunch</option>
                  <option value="DINNER">Dinner</option>
                  <option value="SNACK">Snack</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Servings (Multiplier of {selectedFood.servingSize}{selectedFood.unit})</label>
                <input
                  type="number"
                  step="0.1"
                  className="form-input"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Log Meal</button>
            </form>
          )}
        </div>

        {/* Right Side: Macros chart */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, alignSelf: 'flex-start', marginBottom: '12px' }}>Macros Breakdown</h3>
          {macroData.length === 0 ? (
            <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--text-sub)' }}>
              <span style={{ fontSize: '2.5rem' }}>🥗</span>
              <p style={{ marginTop: '8px', fontSize: '0.9rem' }}>Log meals to view today's macro distribution.</p>
            </div>
          ) : (
            <div style={{ width: '100%', height: 200 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={macroData} cx="50%" cy="50%" innerRadius={50} outerRadius={70} paddingAngle={4} dataKey="value">
                    {macroData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `${value}g`} />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Logged Meals List */}
      <div className="card">
        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '16px' }}>Today's Logged Meals</h3>
        {meals.length === 0 ? (
          <p style={{ color: 'var(--text-sub)', fontSize: '0.9rem' }}>No meals logged today yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {meals.map((meal: any) => (
              <div key={meal.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderBottom: '0.5px solid var(--border)' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '2px 6px', borderRadius: '4px', backgroundColor: 'var(--border)', color: 'var(--text-sub)' }}>
                      {meal.mealType}
                    </span>
                    <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>{meal.foodItem.name}</span>
                  </div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-sub)' }}>
                    Qty: {meal.quantity} × {meal.foodItem.servingSize}{meal.foodItem.unit} (P: {Math.round(meal.foodItem.protein * meal.quantity)}g, C: {Math.round(meal.foodItem.carbs * meal.quantity)}g, F: {Math.round(meal.foodItem.fat * meal.quantity)}g)
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '1.05rem' }}>{Math.round(meal.calories)} kcal</span>
                  <button onClick={() => removeMeal(meal.id)} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', fontSize: '0.8rem' }}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
