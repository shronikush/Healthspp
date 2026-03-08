const express = require('express');
const router = express.Router();
const db = require('../db');

// Get daily summary for a date
router.get('/', (req, res) => {
  const { date } = req.query;
  if (!date) return res.status(400).json({ error: 'date query param required' });

  const meals = db.prepare('SELECT * FROM meals WHERE date = ?').all(date);
  const exercises = db.prepare('SELECT * FROM exercises WHERE date = ?').all(date);
  const goals = db.prepare('SELECT * FROM daily_goals ORDER BY id DESC LIMIT 1').get();

  const totals = meals.reduce(
    (acc, meal) => ({
      calories: acc.calories + meal.calories,
      protein: acc.protein + meal.protein,
      carbs: acc.carbs + meal.carbs,
      fat: acc.fat + meal.fat,
      fiber: acc.fiber + meal.fiber,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
  );

  const caloriesBurned = exercises.reduce((sum, e) => sum + e.calories_burned, 0);
  const netCalories = totals.calories - caloriesBurned;

  res.json({
    date,
    totals,
    caloriesBurned,
    netCalories,
    goals,
    meals,
    exercises,
  });
});

module.exports = router;
