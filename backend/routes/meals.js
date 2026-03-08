const express = require('express');
const router = express.Router();
const db = require('../db');

// Get meals for a specific date
router.get('/', (req, res) => {
  const { date } = req.query;
  if (!date) return res.status(400).json({ error: 'date query param required' });

  const meals = db.prepare('SELECT * FROM meals WHERE date = ? ORDER BY created_at').all(date);
  res.json(meals);
});

// Add a meal
router.post('/', (req, res) => {
  const { name, calories, protein = 0, carbs = 0, fat = 0, fiber = 0, date, meal_type = 'other' } = req.body;
  if (!name || !calories || !date) {
    return res.status(400).json({ error: 'name, calories, and date are required' });
  }

  const result = db.prepare(
    'INSERT INTO meals (name, calories, protein, carbs, fat, fiber, date, meal_type) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(name, calories, protein, carbs, fat, fiber, date, meal_type);

  const meal = db.prepare('SELECT * FROM meals WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(meal);
});

// Delete a meal
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  const meal = db.prepare('SELECT * FROM meals WHERE id = ?').get(id);
  if (!meal) return res.status(404).json({ error: 'Meal not found' });

  db.prepare('DELETE FROM meals WHERE id = ?').run(id);
  res.json({ message: 'Meal deleted' });
});

module.exports = router;
