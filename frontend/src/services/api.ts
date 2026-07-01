const API_BASE_URL = 'http://localhost:5000/api/v1';

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL}/${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  const config = {
    ...options,
    headers,
  };

  const response = await fetch(url, config);

  if (!response.ok) {
    const errorJson = await response.json().catch(() => ({}));
    const message = errorJson.error?.message || response.statusText || 'Request failed';
    throw new Error(message);
  }

  const result = await response.json();
  // NestJS response is shaped: { data }
  return result.data;
}

export const api = {
  // Profile & BMI
  getProfile: () => request<any>('profile'),
  updateProfile: (data: any) => request<any>('profile', { method: 'PUT', body: JSON.stringify(data) }),
  getBmi: () => request<any>('bmi'),

  // Weight & Goals
  getWeightLogs: () => request<any[]>('weight'),
  addWeightLog: (data: any) => request<any>('weight', { method: 'POST', body: JSON.stringify(data) }),
  deleteWeightLog: (id: number) => request<any>(`weight/${id}`, { method: 'DELETE' }),
  getWeightStats: () => request<any>('weight/stats'),
  getActiveGoal: () => request<any>('goals'),
  createGoal: (data: any) => request<any>('goals', { method: 'POST', body: JSON.stringify(data) }),
  updateGoal: (id: number, data: any) => request<any>(`goals/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  getGoalProgress: () => request<any>('goals/progress'),

  // Nutrition (Calories & Food & Meals)
  getCaloriesSummary: () => request<any>('calories'),
  searchFood: (q: string) => request<any[]>(`food?q=${encodeURIComponent(q)}`),
  getFoodByBarcode: (code: string) => request<any>(`food/barcode/${code}`),
  createCustomFood: (data: any) => request<any>('food', { method: 'POST', body: JSON.stringify(data) }),
  getMealsToday: () => request<any[]>('meals'),
  logMeal: (data: any) => request<any>('meals', { method: 'POST', body: JSON.stringify(data) }),
  removeMeal: (id: number) => request<any>(`meals/${id}`, { method: 'DELETE' }),

  // Fitness (Exercise)
  getExerciseTypes: (category?: string) => request<any[]>(`exercise-types${category ? `?category=${category}` : ''}`),
  getExerciseLogsToday: () => request<any[]>('exercise'),
  logExercise: (data: any) => request<any>('exercise', { method: 'POST', body: JSON.stringify(data) }),
  removeExercise: (id: number) => request<any>(`exercise/${id}`, { method: 'DELETE' }),

  // Water Tracker
  getWaterToday: () => request<any>('water'),
  logWater: (glasses: number) => request<any>('water', { method: 'POST', body: JSON.stringify({ glasses }) }),
  getWaterHistory: () => request<any[]>('water/history'),

  // Step Counter
  getStepsToday: () => request<any>('steps'),
  logSteps: (steps: number) => request<any>('steps', { method: 'POST', body: JSON.stringify({ steps }) }),
  getWeeklySteps: () => request<any[]>('steps/weekly'),

  // Measurements
  getMeasurementsHistory: () => request<any[]>('measurements'),
  getLatestMeasurement: () => request<any>('measurements/latest'),
  addMeasurement: (data: any) => request<any>('measurements', { method: 'POST', body: JSON.stringify(data) }),

  // Fasting
  getActiveFasting: () => request<any>('fasting'),
  startFasting: () => request<any>('fasting/start', { method: 'POST' }),
  stopFasting: () => request<any>('fasting/stop', { method: 'PUT' }),
  getFastingHistory: () => request<any[]>('fasting/history'),

  // Mood
  getMoodToday: () => request<any>('mood'),
  logMood: (data: any) => request<any>('mood', { method: 'POST', body: JSON.stringify(data) }),
  getMoodHistory: () => request<any[]>('mood/history'),

  // Reports
  getWeeklyReports: () => request<any[]>('reports/weekly'),
  getMonthlyReports: () => request<any[]>('reports/monthly'),
  getYearlyReports: () => request<any[]>('reports/yearly'),
  generateReport: (data: any) => request<any>('reports/generate', { method: 'POST', body: JSON.stringify(data) }),

  // Achievements
  getAchievements: () => request<any[]>('achievements'),

  // Notifications
  getNotifications: () => request<any[]>('notifications'),
  markNotificationRead: (id: number) => request<any>(`notifications/${id}`, { method: 'PATCH' }),
  clearNotifications: () => request<any>('notifications', { method: 'DELETE' }),

  // Admin Overview
  getAdminAnalytics: () => request<any>('admin/analytics'),

  // AI Assistant
  chatWithAi: (message: string) => request<any>('ai/chat', { method: 'POST', body: JSON.stringify({ message }) }),
  getMealSuggestions: () => request<any[]>('ai/meal-suggest'),
  getWorkoutSuggestions: () => request<any[]>('ai/workout-suggest'),
};
