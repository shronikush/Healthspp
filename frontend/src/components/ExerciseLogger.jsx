import React, { useEffect, useState } from 'react';
import { addExercise, deleteExercise, fetchSummary } from '../api.js';
import './ExerciseLogger.css';

const EXERCISE_TYPES = ['cardio', 'strength', 'flexibility', 'sports', 'other'];

const EMPTY_FORM = {
  name: '',
  type: 'cardio',
  duration_minutes: '',
  calories_burned: '',
  notes: '',
};

export default function ExerciseLogger({ date }) {
  const [exercises, setExercises] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  const load = () => fetchSummary(date).then(data => setExercises(data.exercises));

  useEffect(() => { load(); }, [date]);

  const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.name || !form.duration_minutes) return;
    setLoading(true);
    await addExercise({
      ...form,
      duration_minutes: Number(form.duration_minutes),
      calories_burned: Number(form.calories_burned) || 0,
      date,
    });
    setForm(EMPTY_FORM);
    setShowForm(false);
    await load();
    setLoading(false);
  };

  const handleDelete = async id => {
    await deleteExercise(id);
    await load();
  };

  const totalDuration = exercises.reduce((sum, e) => sum + e.duration_minutes, 0);
  const totalBurned = exercises.reduce((sum, e) => sum + e.calories_burned, 0);

  return (
    <div>
      <div className="page-header">
        <h2 className="section-title">Exercise</h2>
        <button className="btn btn-primary btn-sm" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ Log Exercise'}
        </button>
      </div>

      {showForm && (
        <div className="card">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Exercise Name *</label>
              <input name="name" value={form.name} onChange={handleChange} className="form-input" placeholder="e.g. Running" required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Type</label>
                <select name="type" value={form.type} onChange={handleChange} className="form-input">
                  {EXERCISE_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Duration (min) *</label>
                <input name="duration_minutes" type="number" min="1" value={form.duration_minutes} onChange={handleChange} className="form-input" placeholder="30" required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Calories Burned</label>
              <input name="calories_burned" type="number" min="0" value={form.calories_burned} onChange={handleChange} className="form-input" placeholder="0" />
            </div>
            <div className="form-group">
              <label className="form-label">Notes</label>
              <input name="notes" value={form.notes} onChange={handleChange} className="form-input" placeholder="Optional notes..." />
            </div>
            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading ? 'Saving...' : '+ Log Exercise'}
            </button>
          </form>
        </div>
      )}

      {exercises.length > 0 && (
        <div className="card exercise-totals">
          <div className="ex-total-row">
            <div className="ex-total-item">
              <span className="ex-total-num">{totalDuration}</span>
              <span className="ex-total-lbl">min active</span>
            </div>
            <div className="ex-divider" />
            <div className="ex-total-item">
              <span className="ex-total-num">{totalBurned}</span>
              <span className="ex-total-lbl">kcal burned</span>
            </div>
            <div className="ex-divider" />
            <div className="ex-total-item">
              <span className="ex-total-num">{exercises.length}</span>
              <span className="ex-total-lbl">workouts</span>
            </div>
          </div>
        </div>
      )}

      {exercises.length > 0 ? (
        <div className="card">
          {exercises.map(ex => (
            <div key={ex.id} className="exercise-item">
              <div className="exercise-icon">{typeIcon(ex.type)}</div>
              <div className="exercise-info">
                <span className="exercise-name">{ex.name}</span>
                <div className="exercise-meta">
                  <span className="badge badge-blue">{ex.type}</span>
                  <span className="ex-meta-text">{ex.duration_minutes} min</span>
                  {ex.calories_burned > 0 && <span className="ex-meta-text">🔥 {ex.calories_burned} kcal</span>}
                </div>
                {ex.notes && <p className="exercise-notes">{ex.notes}</p>}
              </div>
              <button className="btn btn-danger btn-sm" onClick={() => handleDelete(ex.id)}>✕</button>
            </div>
          ))}
        </div>
      ) : (
        !showForm && <div className="empty-state">No exercises logged. Tap + Log Exercise to start.</div>
      )}
    </div>
  );
}

function typeIcon(type) {
  const icons = { cardio: '🏃', strength: '💪', flexibility: '🧘', sports: '⚽', other: '🏋️' };
  return icons[type] || '🏋️';
}
