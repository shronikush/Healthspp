const express = require('express');
const router = express.Router();
const db = require('../db');

// Get exercises for a specific date
router.get('/', (req, res) => {
  const { date } = req.query;
  if (!date) return res.status(400).json({ error: 'date query param required' });

  const exercises = db.prepare('SELECT * FROM exercises WHERE date = ? ORDER BY created_at').all(date);
  res.json(exercises);
});

// Log an exercise
router.post('/', (req, res) => {
  const { name, type, duration_minutes, calories_burned = 0, date, notes = '' } = req.body;
  if (!name || !type || !duration_minutes || !date) {
    return res.status(400).json({ error: 'name, type, duration_minutes, and date are required' });
  }

  const result = db.prepare(
    'INSERT INTO exercises (name, type, duration_minutes, calories_burned, date, notes) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(name, type, duration_minutes, calories_burned, date, notes);

  const exercise = db.prepare('SELECT * FROM exercises WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(exercise);
});

// Delete an exercise
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  const exercise = db.prepare('SELECT * FROM exercises WHERE id = ?').get(id);
  if (!exercise) return res.status(404).json({ error: 'Exercise not found' });

  db.prepare('DELETE FROM exercises WHERE id = ?').run(id);
  res.json({ message: 'Exercise deleted' });
});

module.exports = router;
