const express = require('express');
const router = express.Router();
const db = require('../db');

// Get current goals
router.get('/', (req, res) => {
  const goals = db.prepare('SELECT * FROM daily_goals ORDER BY id DESC LIMIT 1').get();
  res.json(goals);
});

// Update goals
router.put('/', (req, res) => {
  const { calories = 2000, protein = 150, carbs = 250, fat = 65, fiber = 25 } = req.body;

  db.prepare(
    'UPDATE daily_goals SET calories = ?, protein = ?, carbs = ?, fat = ?, fiber = ?, updated_at = datetime("now") WHERE id = (SELECT id FROM daily_goals ORDER BY id DESC LIMIT 1)'
  ).run(calories, protein, carbs, fat, fiber);

  const goals = db.prepare('SELECT * FROM daily_goals ORDER BY id DESC LIMIT 1').get();
  res.json(goals);
});

module.exports = router;
