import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

// --- PROFILE & BMI ---

export const useProfile = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const profileQuery = useQuery({
    queryKey: ['profile'],
    queryFn: api.getProfile,
  });

  const updateProfileMutation = useMutation({
    mutationFn: api.updateProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      queryClient.invalidateQueries({ queryKey: ['bmi'] });
      queryClient.invalidateQueries({ queryKey: ['calories'] });
      queryClient.invalidateQueries({ queryKey: ['weight'] }); // if weight logs are updated
      showToast('Profile updated successfully!');
    },
    onError: (err: any) => {
      showToast(err.message || 'Failed to update profile', 'error');
    },
  });

  return {
    profile: profileQuery.data,
    isLoading: profileQuery.isLoading,
    isError: profileQuery.isError,
    error: profileQuery.error,
    updateProfile: updateProfileMutation.mutateAsync,
    isUpdating: updateProfileMutation.isPending,
  };
};

export const useBmi = () => {
  return useQuery({
    queryKey: ['bmi'],
    queryFn: api.getBmi,
  });
};

// --- WEIGHT & GOALS ---

export const useWeight = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const logsQuery = useQuery({
    queryKey: ['weightLogs'],
    queryFn: api.getWeightLogs,
  });

  const statsQuery = useQuery({
    queryKey: ['weightStats'],
    queryFn: api.getWeightStats,
  });

  const addLogMutation = useMutation({
    mutationFn: api.addWeightLog,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['weightLogs'] });
      queryClient.invalidateQueries({ queryKey: ['weightStats'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      queryClient.invalidateQueries({ queryKey: ['bmi'] });
      queryClient.invalidateQueries({ queryKey: ['calories'] });
      queryClient.invalidateQueries({ queryKey: ['goalProgress'] });
      showToast('Weight logged successfully!');
    },
    onError: (err: any) => {
      showToast(err.message || 'Failed to log weight', 'error');
    },
  });

  const deleteLogMutation = useMutation({
    mutationFn: api.deleteWeightLog,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['weightLogs'] });
      queryClient.invalidateQueries({ queryKey: ['weightStats'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      queryClient.invalidateQueries({ queryKey: ['bmi'] });
      queryClient.invalidateQueries({ queryKey: ['calories'] });
      queryClient.invalidateQueries({ queryKey: ['goalProgress'] });
      showToast('Weight log deleted.');
    },
    onError: (err: any) => {
      showToast(err.message || 'Failed to delete weight log', 'error');
    },
  });

  return {
    logs: logsQuery.data || [],
    isLoadingLogs: logsQuery.isLoading,
    stats: statsQuery.data,
    isLoadingStats: statsQuery.isLoading,
    addWeight: addLogMutation.mutateAsync,
    deleteWeight: deleteLogMutation.mutateAsync,
    isAdding: addLogMutation.isPending,
  };
};

export const useGoals = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const activeGoalQuery = useQuery({
    queryKey: ['activeGoal'],
    queryFn: api.getActiveGoal,
  });

  const progressQuery = useQuery({
    queryKey: ['goalProgress'],
    queryFn: api.getGoalProgress,
  });

  const createGoalMutation = useMutation({
    mutationFn: api.createGoal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activeGoal'] });
      queryClient.invalidateQueries({ queryKey: ['goalProgress'] });
      showToast('New health goal activated!');
    },
    onError: (err: any) => {
      showToast(err.message || 'Failed to set goal', 'error');
    },
  });

  const updateGoalMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => api.updateGoal(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activeGoal'] });
      queryClient.invalidateQueries({ queryKey: ['goalProgress'] });
      showToast('Goal updated!');
    },
    onError: (err: any) => {
      showToast(err.message || 'Failed to update goal', 'error');
    },
  });

  return {
    activeGoal: activeGoalQuery.data,
    isLoadingGoal: activeGoalQuery.isLoading,
    progress: progressQuery.data,
    isLoadingProgress: progressQuery.isLoading,
    createGoal: createGoalMutation.mutateAsync,
    updateGoal: updateGoalMutation.mutateAsync,
  };
};

// --- NUTRITION (CALORIES & FOOD & MEALS) ---

export const useCaloriesSummary = () => {
  return useQuery({
    queryKey: ['calories'],
    queryFn: api.getCaloriesSummary,
  });
};

export const useMeals = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const mealsQuery = useQuery({
    queryKey: ['meals'],
    queryFn: api.getMealsToday,
  });

  const logMealMutation = useMutation({
    mutationFn: api.logMeal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meals'] });
      queryClient.invalidateQueries({ queryKey: ['calories'] });
      showToast('Meal logged successfully!');
    },
    onError: (err: any) => {
      showToast(err.message || 'Failed to log meal', 'error');
    },
  });

  const removeMealMutation = useMutation({
    mutationFn: api.removeMeal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meals'] });
      queryClient.invalidateQueries({ queryKey: ['calories'] });
      showToast('Meal removed.');
    },
    onError: (err: any) => {
      showToast(err.message || 'Failed to remove meal', 'error');
    },
  });

  return {
    meals: mealsQuery.data || [],
    isLoading: mealsQuery.isLoading,
    logMeal: logMealMutation.mutateAsync,
    removeMeal: removeMealMutation.mutateAsync,
    isLogging: logMealMutation.isPending,
  };
};

// --- FITNESS (EXERCISE) ---

export const useExercise = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const exerciseQuery = useQuery({
    queryKey: ['exercises'],
    queryFn: api.getExerciseLogsToday,
  });

  const logExerciseMutation = useMutation({
    mutationFn: api.logExercise,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exercises'] });
      queryClient.invalidateQueries({ queryKey: ['calories'] });
      showToast('Workout logged!');
    },
    onError: (err: any) => {
      showToast(err.message || 'Failed to log workout', 'error');
    },
  });

  const removeExerciseMutation = useMutation({
    mutationFn: api.removeExercise,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exercises'] });
      queryClient.invalidateQueries({ queryKey: ['calories'] });
      showToast('Workout removed.');
    },
    onError: (err: any) => {
      showToast(err.message || 'Failed to remove workout', 'error');
    },
  });

  return {
    exercises: exerciseQuery.data || [],
    isLoading: exerciseQuery.isLoading,
    logExercise: logExerciseMutation.mutateAsync,
    removeExercise: removeExerciseMutation.mutateAsync,
  };
};

// --- WATER ---

export const useWater = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const waterQuery = useQuery({
    queryKey: ['water'],
    queryFn: api.getWaterToday,
  });

  const historyQuery = useQuery({
    queryKey: ['waterHistory'],
    queryFn: api.getWaterHistory,
  });

  const logWaterMutation = useMutation({
    mutationFn: api.logWater,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['water'] });
      queryClient.invalidateQueries({ queryKey: ['waterHistory'] });
      showToast('Water logged!');
    },
    onError: (err: any) => {
      showToast(err.message || 'Failed to log water', 'error');
    },
  });

  return {
    water: waterQuery.data || { glasses: 0 },
    isLoadingWater: waterQuery.isLoading,
    history: historyQuery.data || [],
    isLoadingHistory: historyQuery.isLoading,
    logWater: logWaterMutation.mutateAsync,
  };
};

// --- STEPS ---

export const useSteps = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const stepsQuery = useQuery({
    queryKey: ['steps'],
    queryFn: api.getStepsToday,
  });

  const weeklyQuery = useQuery({
    queryKey: ['weeklySteps'],
    queryFn: api.getWeeklySteps,
  });

  const logStepsMutation = useMutation({
    mutationFn: api.logSteps,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['steps'] });
      queryClient.invalidateQueries({ queryKey: ['weeklySteps'] });
      queryClient.invalidateQueries({ queryKey: ['calories'] });
      showToast('Steps logged successfully!');
    },
    onError: (err: any) => {
      showToast(err.message || 'Failed to log steps', 'error');
    },
  });

  return {
    steps: stepsQuery.data || { steps: 0, distanceKm: 0, caloriesBurned: 0 },
    isLoadingSteps: stepsQuery.isLoading,
    weeklySteps: weeklyQuery.data || [],
    isLoadingWeekly: weeklyQuery.isLoading,
    logSteps: logStepsMutation.mutateAsync,
  };
};

// --- WELLNESS (MEASUREMENTS, FASTING, MOOD) ---

export const useMeasurements = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const historyQuery = useQuery({
    queryKey: ['measurementsHistory'],
    queryFn: api.getMeasurementsHistory,
  });

  const latestQuery = useQuery({
    queryKey: ['latestMeasurement'],
    queryFn: api.getLatestMeasurement,
  });

  const addMeasurementMutation = useMutation({
    mutationFn: api.addMeasurement,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['measurementsHistory'] });
      queryClient.invalidateQueries({ queryKey: ['latestMeasurement'] });
      showToast('Measurements saved!');
    },
    onError: (err: any) => {
      showToast(err.message || 'Failed to save measurements', 'error');
    },
  });

  return {
    history: historyQuery.data || [],
    latest: latestQuery.data,
    isLoading: historyQuery.isLoading || latestQuery.isLoading,
    addMeasurement: addMeasurementMutation.mutateAsync,
  };
};

export const useFasting = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const activeQuery = useQuery({
    queryKey: ['activeFasting'],
    queryFn: api.getActiveFasting,
  });

  const historyQuery = useQuery({
    queryKey: ['fastingHistory'],
    queryFn: api.getFastingHistory,
  });

  const startMutation = useMutation({
    mutationFn: api.startFasting,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activeFasting'] });
      showToast('Fasting countdown started!');
    },
    onError: (err: any) => {
      showToast(err.message || 'Failed to start fasting', 'error');
    },
  });

  const stopMutation = useMutation({
    mutationFn: api.stopFasting,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['activeFasting'] });
      queryClient.invalidateQueries({ queryKey: ['fastingHistory'] });
      showToast(`Fasting complete! You fasted for ${data.durationHours} hours.`);
    },
    onError: (err: any) => {
      showToast(err.message || 'Failed to stop fasting', 'error');
    },
  });

  return {
    activeFast: activeQuery.data,
    history: historyQuery.data || [],
    isLoading: activeQuery.isLoading || historyQuery.isLoading,
    startFasting: startMutation.mutateAsync,
    stopFasting: stopMutation.mutateAsync,
  };
};

export const useMood = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const todayQuery = useQuery({
    queryKey: ['moodToday'],
    queryFn: api.getMoodToday,
  });

  const historyQuery = useQuery({
    queryKey: ['moodHistory'],
    queryFn: api.getMoodHistory,
  });

  const logMoodMutation = useMutation({
    mutationFn: api.logMood,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['moodToday'] });
      queryClient.invalidateQueries({ queryKey: ['moodHistory'] });
      showToast('Mood check-in complete!');
    },
    onError: (err: any) => {
      showToast(err.message || 'Failed to save check-in', 'error');
    },
  });

  return {
    moodToday: todayQuery.data,
    history: historyQuery.data || [],
    isLoading: todayQuery.isLoading || historyQuery.isLoading,
    logMood: logMoodMutation.mutateAsync,
  };
};

// --- REPORTS ---

export const useReports = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const weeklyQuery = useQuery({ queryKey: ['reports', 'weekly'], queryFn: api.getWeeklyReports });
  const monthlyQuery = useQuery({ queryKey: ['reports', 'monthly'], queryFn: api.getMonthlyReports });
  const yearlyQuery = useQuery({ queryKey: ['reports', 'yearly'], queryFn: api.getYearlyReports });

  const generateMutation = useMutation({
    mutationFn: api.generateReport,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      showToast('Progress report generated successfully!');
    },
    onError: (err: any) => {
      showToast(err.message || 'Failed to generate report', 'error');
    },
  });

  return {
    weekly: weeklyQuery.data || [],
    monthly: monthlyQuery.data || [],
    yearly: yearlyQuery.data || [],
    isLoading: weeklyQuery.isLoading || monthlyQuery.isLoading || yearlyQuery.isLoading,
    generateReport: generateMutation.mutateAsync,
    isGenerating: generateMutation.isPending,
  };
};

// --- ACHIEVEMENTS & NOTIFICATIONS ---

export const useAchievements = () => {
  return useQuery({
    queryKey: ['achievements'],
    queryFn: api.getAchievements,
  });
};

export const useNotifications = () => {
  const queryClient = useQueryClient();

  const notifQuery = useQuery({
    queryKey: ['notifications'],
    queryFn: api.getNotifications,
  });

  const markReadMutation = useMutation({
    mutationFn: api.markNotificationRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const clearMutation = useMutation({
    mutationFn: api.clearNotifications,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  return {
    notifications: notifQuery.data || [],
    isLoading: notifQuery.isLoading,
    markRead: markReadMutation.mutateAsync,
    clearAll: clearMutation.mutateAsync,
  };
};

// --- ADMIN ---

export const useAdminAnalytics = () => {
  return useQuery({
    queryKey: ['adminAnalytics'],
    queryFn: api.getAdminAnalytics,
  });
};

// --- AI ASSISTANT ---

export const useAiChat = () => {
  const { showToast } = useToast();

  const chatMutation = useMutation({
    mutationFn: api.chatWithAi,
    onError: (err: any) => {
      showToast(err.message || 'Failed to chat with AI', 'error');
    },
  });

  return {
    sendMessage: chatMutation.mutateAsync,
    isPending: chatMutation.isPending,
  };
};

export const useAiSuggestions = () => {
  const mealsQuery = useQuery({
    queryKey: ['aiMealSuggestions'],
    queryFn: api.getMealSuggestions,
    enabled: false, // Trigger manually
  });

  const workoutsQuery = useQuery({
    queryKey: ['aiWorkoutSuggestions'],
    queryFn: api.getWorkoutSuggestions,
    enabled: false, // Trigger manually
  });

  return {
    mealSuggestions: mealsQuery.data || [],
    isLoadingMeals: mealsQuery.isFetching,
    refetchMeals: mealsQuery.refetch,
    workoutSuggestions: workoutsQuery.data || [],
    isLoadingWorkouts: workoutsQuery.isFetching,
    refetchWorkouts: workoutsQuery.refetch,
  };
};
