import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding weight management database...');

  // 1. Create Default User (id = 1)
  const defaultUser = await prisma.user.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      name: 'John Doe',
      age: 28,
      gender: 'MALE',
      height: 180.0, // cm
      currentWeight: 82.5, // kg
      goalWeight: 75.0, // kg
      activityLevel: 'MODERATE',
      dietPreference: 'BALANCED',
    },
  });
  console.log('Default user upserted:', defaultUser.name);

  // 2. Seed Exercise Types
  const exerciseTypes = [
    { name: 'Outdoor Running', category: 'RUNNING', metValue: 9.8 },
    { name: 'Treadmill Jogging', category: 'RUNNING', metValue: 7.0 },
    { name: 'Brisk Walking', category: 'WALKING', metValue: 3.8 },
    { name: 'Casual Walking', category: 'WALKING', metValue: 2.5 },
    { name: 'Road Cycling', category: 'CYCLING', metValue: 7.5 },
    { name: 'Stationary Cycling', category: 'CYCLING', metValue: 6.0 },
    { name: 'Weightlifting (General)', category: 'GYM', metValue: 4.5 },
    { name: 'Bodyweight Strength', category: 'GYM', metValue: 5.0 },
    { name: 'Vinyasa Yoga', category: 'YOGA', metValue: 3.2 },
    { name: 'Hatha Yoga', category: 'YOGA', metValue: 2.5 },
    { name: 'Swimming (Freestyle)', category: 'OTHER', metValue: 8.0 },
    { name: 'HIIT Workout', category: 'OTHER', metValue: 8.0 },
  ];

  for (const et of exerciseTypes) {
    await prisma.exerciseType.upsert({
      where: { name: et.name },
      update: { category: et.category, metValue: et.metValue },
      create: et,
    });
  }
  console.log('Exercise types seeded.');

  // 3. Seed Food Items
  const foodItems = [
    { name: 'Oatmeal', calories: 150, protein: 5.0, carbs: 27.0, fat: 2.5, fiber: 4.0, servingSize: 40, unit: 'g', barcode: '000000000001' },
    { name: 'Whole Milk', calories: 149, protein: 7.7, carbs: 11.7, fat: 7.9, fiber: 0.0, servingSize: 240, unit: 'ml', barcode: '000000000002' },
    { name: 'Large Egg (Boiled)', calories: 78, protein: 6.3, carbs: 0.6, fat: 5.3, fiber: 0.0, servingSize: 50, unit: 'g', barcode: '000000000003' },
    { name: 'Grilled Chicken Breast', calories: 165, protein: 31.0, carbs: 0.0, fat: 3.6, fiber: 0.0, servingSize: 100, unit: 'g', barcode: '000000000004' },
    { name: 'Brown Rice (Cooked)', calories: 111, protein: 2.6, carbs: 23.0, fat: 0.9, fiber: 1.8, servingSize: 100, unit: 'g', barcode: '000000000005' },
    { name: 'White Rice (Cooked)', calories: 130, protein: 2.7, carbs: 28.0, fat: 0.3, fiber: 0.4, servingSize: 100, unit: 'g', barcode: '000000000006' },
    { name: 'Salmon Fillet (Baked)', calories: 206, protein: 22.0, carbs: 0.0, fat: 12.0, fiber: 0.0, servingSize: 100, unit: 'g', barcode: '000000000007' },
    { name: 'Broccoli (Steamed)', calories: 35, protein: 2.4, carbs: 7.0, fat: 0.4, fiber: 3.3, servingSize: 100, unit: 'g', barcode: '000000000008' },
    { name: 'Banana', calories: 89, protein: 1.1, carbs: 22.8, fat: 0.3, fiber: 2.6, servingSize: 100, unit: 'g', barcode: '000000000009' },
    { name: 'Apple (Medium)', calories: 95, protein: 0.5, carbs: 25.0, fat: 0.3, fiber: 4.4, servingSize: 182, unit: 'g', barcode: '000000000010' },
    { name: 'Avocado', calories: 160, protein: 2.0, carbs: 8.5, fat: 14.7, fiber: 6.7, servingSize: 100, unit: 'g', barcode: '000000000011' },
    { name: 'Almonds', calories: 164, protein: 6.0, carbs: 6.0, fat: 14.0, fiber: 3.5, servingSize: 28, unit: 'g', barcode: '000000000012' },
    { name: 'Whey Protein Powder', calories: 120, protein: 24.0, carbs: 3.0, fat: 1.5, fiber: 0.0, servingSize: 30, unit: 'g', barcode: '000000000013' },
    { name: 'Peanut Butter', calories: 188, protein: 8.0, carbs: 6.0, fat: 16.0, fiber: 1.9, servingSize: 32, unit: 'g', barcode: '000000000014' },
    { name: 'Whole Wheat Bread', calories: 69, protein: 3.6, carbs: 12.0, fat: 0.9, fiber: 1.9, servingSize: 28, unit: 'g', barcode: '000000000015' },
    { name: 'Greek Yogurt (Plain 0%)', calories: 59, protein: 10.0, carbs: 3.6, fat: 0.4, fiber: 0.0, servingSize: 100, unit: 'g', barcode: '000000000016' },
    { name: 'Mixed Green Salad', calories: 15, protein: 1.0, carbs: 3.0, fat: 0.2, fiber: 1.5, servingSize: 100, unit: 'g', barcode: '000000000017' },
    { name: 'Olive Oil Extra Virgin', calories: 119, protein: 0.0, carbs: 0.0, fat: 13.5, fiber: 0.0, servingSize: 14, unit: 'g', barcode: '000000000018' },
    { name: 'Canned Tuna (In Water)', calories: 116, protein: 26.0, carbs: 0.0, fat: 1.0, fiber: 0.0, servingSize: 100, unit: 'g', barcode: '000000000019' },
    { name: 'Sweet Potato (Baked)', calories: 90, protein: 2.0, carbs: 21.0, fat: 0.2, fiber: 3.3, servingSize: 100, unit: 'g', barcode: '000000000020' },
  ];

  const foodRecords = [];
  for (const fi of foodItems) {
    const f = await prisma.foodItem.upsert({
      where: { barcode: fi.barcode },
      update: fi,
      create: fi,
    });
    foodRecords.push(f);
  }
  console.log('Food items seeded.');

  // Clear existing logs to avoid duplication on re-seeding
  await prisma.weightLog.deleteMany({ where: { userId: 1 } });
  await prisma.waterLog.deleteMany({ where: { userId: 1 } });
  await prisma.stepLog.deleteMany({ where: { userId: 1 } });
  await prisma.mealLog.deleteMany({ where: { userId: 1 } });
  await prisma.exerciseLog.deleteMany({ where: { userId: 1 } });
  await prisma.moodLog.deleteMany({ where: { userId: 1 } });
  await prisma.measurement.deleteMany({ where: { userId: 1 } });
  await prisma.fastingLog.deleteMany({ where: { userId: 1 } });
  await prisma.goal.deleteMany({ where: { userId: 1 } });
  await prisma.notification.deleteMany({ where: { userId: 1 } });
  await prisma.achievement.deleteMany({ where: { userId: 1 } });
  await prisma.report.deleteMany({ where: { userId: 1 } });

  // 4. Create Active Goal
  await prisma.goal.create({
    data: {
      userId: 1,
      targetWeight: 75.0,
      targetDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days from now
      weeklyTarget: 0.5, // kg
      isActive: true,
    },
  });

  // 5. Seed 30 Days of Historical Data
  const now = new Date();
  let currentWeight = 85.0; // Started at 85kg 30 days ago
  const dbExercises = await prisma.exerciseType.findMany();

  for (let i = 30; i >= 0; i--) {
    const loggedAt = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    // Set hours to mid-day or appropriate logged times
    loggedAt.setHours(12, 0, 0, 0);

    // A. Weight Logs (every 1-3 days, gradually going down)
    if (i % 2 === 0 || i === 0) {
      // Weight goes down from 85.0 to current 81.2 (approx 0.12 kg decrease per day on average)
      currentWeight -= 0.12 + (Math.random() - 0.5) * 0.2;
      // Precision to 1 decimal
      const finalWeight = Math.round(currentWeight * 10) / 10;
      await prisma.weightLog.create({
        data: {
          userId: 1,
          weight: finalWeight,
          note: i === 30 ? 'Starting weight' : i === 0 ? 'Logged this morning' : `Progress log day -${i}`,
          loggedAt: new Date(loggedAt.getTime() - 4 * 60 * 60 * 1000), // Logged in the morning
        },
      });
      // Update profile currentWeight
      if (i === 0) {
        await prisma.user.update({
          where: { id: 1 },
          data: { currentWeight: finalWeight },
        });
      }
    }

    // B. Water Logs (daily)
    await prisma.waterLog.create({
      data: {
        userId: 1,
        glasses: Math.floor(Math.random() * 6) + 5, // 5 to 10 glasses
        loggedAt,
      },
    });

    // C. Step Logs (daily)
    const steps = Math.floor(Math.random() * 8000) + 4000; // 4000 to 12000 steps
    const distanceKm = Math.round((steps * 0.00075) * 100) / 100;
    const caloriesBurnedSteps = Math.round((steps * 0.04) * 10) / 10;
    await prisma.stepLog.create({
      data: {
        userId: 1,
        steps,
        distanceKm,
        caloriesBurned: caloriesBurnedSteps,
        loggedAt,
      },
    });

    // D. Mood Logs (daily)
    await prisma.moodLog.create({
      data: {
        userId: 1,
        mood: Math.floor(Math.random() * 3) + 3, // 3 to 5
        stressLevel: Math.floor(Math.random() * 3) + 1, // 1 to 3
        sleepHours: Math.round((6.0 + Math.random() * 2.5) * 10) / 10,
        note: `Day -${i} general check-in`,
        loggedAt,
      },
    });

    // E. Meal Logs (breakfast, lunch, dinner, snack on most days)
    // Breakfast: Oatmeal (1.5 servings) + Milk (1 serving)
    const oatmeal = foodRecords.find((f) => f.name === 'Oatmeal')!;
    const milk = foodRecords.find((f) => f.name === 'Whole Milk')!;
    await prisma.mealLog.create({
      data: {
        userId: 1,
        foodItemId: oatmeal.id,
        mealType: 'BREAKFAST',
        quantity: 1.5,
        calories: oatmeal.calories * 1.5,
        loggedAt: new Date(loggedAt.getTime() - 3 * 60 * 60 * 1000), // morning
      },
    });
    await prisma.mealLog.create({
      data: {
        userId: 1,
        foodItemId: milk.id,
        mealType: 'BREAKFAST',
        quantity: 1.0,
        calories: milk.calories * 1.0,
        loggedAt: new Date(loggedAt.getTime() - 3 * 60 * 60 * 1000),
      },
    });

    // Lunch: Grilled Chicken Breast (1.5 servings) + Brown Rice (1.5 servings) + Broccoli (1 serving)
    const chicken = foodRecords.find((f) => f.name === 'Grilled Chicken Breast')!;
    const rice = foodRecords.find((f) => f.name === 'Brown Rice (Cooked)')!;
    const broccoli = foodRecords.find((f) => f.name === 'Broccoli (Steamed)')!;
    await prisma.mealLog.create({
      data: {
        userId: 1,
        foodItemId: chicken.id,
        mealType: 'LUNCH',
        quantity: 1.5,
        calories: chicken.calories * 1.5,
        loggedAt, // afternoon
      },
    });
    await prisma.mealLog.create({
      data: {
        userId: 1,
        foodItemId: rice.id,
        mealType: 'LUNCH',
        quantity: 1.5,
        calories: rice.calories * 1.5,
        loggedAt,
      },
    });
    await prisma.mealLog.create({
      data: {
        userId: 1,
        foodItemId: broccoli.id,
        mealType: 'LUNCH',
        quantity: 1.0,
        calories: broccoli.calories * 1.0,
        loggedAt,
      },
    });

    // Dinner: Salmon (1.5 servings) + Sweet Potato (1.5 servings) + Salad (1 serving) + Olive Oil (0.5 serving)
    const salmon = foodRecords.find((f) => f.name === 'Salmon Fillet (Baked)')!;
    const sweetPotato = foodRecords.find((f) => f.name === 'Sweet Potato (Baked)')!;
    const salad = foodRecords.find((f) => f.name === 'Mixed Green Salad')!;
    const oliveOil = foodRecords.find((f) => f.name === 'Olive Oil Extra Virgin')!;
    await prisma.mealLog.create({
      data: {
        userId: 1,
        foodItemId: salmon.id,
        mealType: 'DINNER',
        quantity: 1.2,
        calories: salmon.calories * 1.2,
        loggedAt: new Date(loggedAt.getTime() + 6 * 60 * 60 * 1000), // evening
      },
    });
    await prisma.mealLog.create({
      data: {
        userId: 1,
        foodItemId: sweetPotato.id,
        mealType: 'DINNER',
        quantity: 1.5,
        calories: sweetPotato.calories * 1.5,
        loggedAt: new Date(loggedAt.getTime() + 6 * 60 * 60 * 1000),
      },
    });
    await prisma.mealLog.create({
      data: {
        userId: 1,
        foodItemId: salad.id,
        mealType: 'DINNER',
        quantity: 1.0,
        calories: salad.calories * 1.0,
        loggedAt: new Date(loggedAt.getTime() + 6 * 60 * 60 * 1000),
      },
    });
    await prisma.mealLog.create({
      data: {
        userId: 1,
        foodItemId: oliveOil.id,
        mealType: 'DINNER',
        quantity: 0.5,
        calories: oliveOil.calories * 0.5,
        loggedAt: new Date(loggedAt.getTime() + 6 * 60 * 60 * 1000),
      },
    });

    // Snack (sometimes): Banana (1 serving)
    if (i % 3 === 0) {
      const banana = foodRecords.find((f) => f.name === 'Banana')!;
      await prisma.mealLog.create({
        data: {
          userId: 1,
          foodItemId: banana.id,
          mealType: 'SNACK',
          quantity: 1.0,
          calories: banana.calories * 1.0,
          loggedAt: new Date(loggedAt.getTime() + 3 * 60 * 60 * 1000),
        },
      });
    }

    // F. Exercise Logs (2-3 times per week)
    if (i % 3 === 1) {
      const runType = dbExercises.find((e) => e.category === 'RUNNING')!;
      const duration = 30 + Math.floor(Math.random() * 20); // 30-50 mins
      // Calories burned approx: duration * MET * weight / 60
      const calBurned = Math.round(((duration * runType.metValue * 80.0) / 60) * 10) / 10;
      await prisma.exerciseLog.create({
        data: {
          userId: 1,
          exerciseTypeId: runType.id,
          durationMinutes: duration,
          caloriesBurned: calBurned,
          note: `Completed run on day -${i}`,
          loggedAt: new Date(loggedAt.getTime() + 4 * 60 * 60 * 1000), // late afternoon
        },
      });
    } else if (i % 7 === 4) {
      const gymType = dbExercises.find((e) => e.category === 'GYM')!;
      const duration = 45 + Math.floor(Math.random() * 20); // 45-65 mins
      const calBurned = Math.round(((duration * gymType.metValue * 80.0) / 60) * 10) / 10;
      await prisma.exerciseLog.create({
        data: {
          userId: 1,
          exerciseTypeId: gymType.id,
          durationMinutes: duration,
          caloriesBurned: calBurned,
          note: `Hit the weights on day -${i}`,
          loggedAt: new Date(loggedAt.getTime() + 4 * 60 * 60 * 1000),
        },
      });
    }

    // G. Fasting Logs (once a week)
    if (i % 7 === 2) {
      const fastStart = new Date(loggedAt.getTime() - 16 * 60 * 60 * 1000); // 16 hours ago
      await prisma.fastingLog.create({
        data: {
          userId: 1,
          startTime: fastStart,
          endTime: loggedAt,
          durationHours: 16.0,
          completed: true,
        },
      });
    }
  }

  // 6. Seed Measurements (starting 30 days ago, mid-way 15 days ago, and today)
  await prisma.measurement.create({
    data: {
      userId: 1,
      waist: 92.5,
      chest: 104.0,
      hips: 101.5,
      bodyFat: 24.5,
      loggedAt: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.measurement.create({
    data: {
      userId: 1,
      waist: 89.0,
      chest: 102.5,
      hips: 99.0,
      bodyFat: 22.0,
      loggedAt: new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.measurement.create({
    data: {
      userId: 1,
      waist: 86.5,
      chest: 101.0,
      hips: 97.0,
      bodyFat: 20.2,
      loggedAt: now,
    },
  });

  // 7. Seed Achievements
  const achievements = [
    { badge: 'FIRST_LOG', title: 'Getting Started', description: 'Log your first weight entry.' },
    { badge: 'WEIGHT_STREAK_7', title: 'Consistency King', description: 'Log weight 7 days in a row.' },
    { badge: 'CALORIE_UNDER', title: 'Calorie Controller', description: 'Stay under your calorie goal for the day.' },
    { badge: 'WATER_GOAL_3', title: 'Hydration Hero', description: 'Reach your water intake goal 3 days in a row.' },
    { badge: 'STREAK_10K_STEPS', title: 'Road Runner', description: 'Exceed 10,000 steps in a single day.' },
  ];

  for (const ac of achievements) {
    await prisma.achievement.create({
      data: {
        userId: 1,
        badge: ac.badge,
        title: ac.title,
        description: ac.description,
        unlockedAt: new Date(now.getTime() - 12 * 24 * 60 * 60 * 1000),
      },
    });
  }

  // 8. Seed Notifications
  const notifications = [
    { type: 'REMINDER', message: 'Remember to log your weight this morning!', isRead: true, createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000) },
    { type: 'ACHIEVEMENT', message: 'Congratulations! You unlocked the "Road Runner" badge!', isRead: false, createdAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000) },
    { type: 'SYSTEM', message: 'Your weekly progress report is now available.', isRead: false, createdAt: now },
  ];

  for (const notif of notifications) {
    await prisma.notification.create({
      data: {
        userId: 1,
        type: notif.type,
        message: notif.message,
        isRead: notif.isRead,
        createdAt: notif.createdAt,
        scheduledAt: notif.createdAt,
      },
    });
  }

  console.log('Database seeding finished successfully!');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
