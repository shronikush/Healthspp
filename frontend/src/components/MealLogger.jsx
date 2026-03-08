import React, { useEffect, useState } from 'react';
import { addMeal, deleteMeal, fetchSummary } from '../api.js';
import './MealLogger.css';

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack', 'other'];

const EMPTY_FORM = {
  name: '',
  calories: '',
  protein: '',
  carbs: '',
  fat: '',
  fiber: '',
  meal_type: 'other',
};

export default function MealLogger({ date }) {
  const [meals, setMeals] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  const load = () =>
    fetchSummary(date).then(data => setMeals(data.meals));

  useEffect(() => { load(); }, [date]);

  const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.name || !form.calories) return;
    setLoading(true);
    await addMeal({
      ...form,
      calories: Number(form.calories),
      protein: Number(form.protein) || 0,
      carbs: Number(form.carbs) || 0,
      fat: Number(form.fat) || 0,
      fiber: Number(form.fiber) || 0,
      date,
    });
    setForm(EMPTY_FORM);
    setShowForm(false);
    await load();
    setLoading(false);
  };

  const handleDelete = async id => {
    await deleteMeal(id);
    await load();
  };

  const totals = meals.reduce(
    (acc, m) => ({
      calories: acc.calories + m.calories,
      protein: acc.protein + m.protein,
      carbs: acc.carbs + m.carbs,
      fat: acc.fat + m.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  return (
    <div>
      <div className="page-header">
        <h2 className="section-title">Meals</h2>
        <button className="btn btn-primary btn-sm" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ Add Meal'}
        </button>
      </div>

      {showForm && (
        <div className="card">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Meal Name *</label>
              <input name="name" value={form.name} onChange={handleChange} className="form-input" placeholder="e.g. Grilled Chicken" required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Calories *</label>
                <input name="calories" type="number" min="0" value={form.calories} onChange={handleChange} className="form-input" placeholder="kcal" required />
              </div>
              <div className="form-group">
                <label className="form-label">Meal Type</label>
                <select name="meal_type" value={form.meal_type} onChange={handleChange} className="form-input">
                  {MEAL_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                </select>
              </div>
            </div>
            <div className="form-row form-row-4">
              <div className="form-group">
                <label className="form-label">Protein (g)</label>
                <input name="protein" type="number" min="0" step="0.1" value={form.protein} onChange={handleChange} className="form-input" placeholder="0" />
              </div>
              <div className="form-group">
                <label className="form-label">Carbs (g)</label>
                <input name="carbs" type="number" min="0" step="0.1" value={form.carbs} onChange={handleChange} className="form-input" placeholder="0" />
              </div>
              <div className="form-group">
                <label className="form-label">Fat (g)</label>
                <input name="fat" type="number" min="0" step="0.1" value={form.fat} onChange={handleChange} className="form-input" placeholder="0" />
              </div>
              <div className="form-group">
                <label className="form-label">Fiber (g)</label>
                <input name="fiber" type="number" min="0" step="0.1" value={form.fiber} onChange={handleChange} className="form-input" placeholder="0" />
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading ? 'Saving...' : '+ Log Meal'}
            </button>
          </form>
        </div>
      )}

      {meals.length > 0 && (
        <div className="card totals-card">
          <div className="totals-row">
            <div className="total-item">
              <span className="total-num">{Math.round(totals.calories)}</span>
              <span className="total-lbl">kcal</span>
            </div>
            <div className="total-item">
              <span className="total-num">{Math.round(totals.protein)}g</span>
              <span className="total-lbl">protein</span>
            </div>
            <div className="total-item">
              <span className="total-num">{Math.round(totals.carbs)}g</span>
              <span className="total-lbl">carbs</span>
            </div>
            <div className="total-item">
              <span className="total-num">{Math.round(totals.fat)}g</span>
              <span className="total-lbl">fat</span>
            </div>
          </div>
        </div>
      )}

      {MEAL_TYPES.filter(t => meals.some(m => m.meal_type === t)).map(type => (
        <div key={type} className="card">
          <h3 className="meal-type-title">{type.charAt(0).toUpperCase() + type.slice(1)}</h3>
          {meals.filter(m => m.meal_type === type).map(meal => (
            <MealItem key={meal.id} meal={meal} onDelete={handleDelete} />
          ))}
        </div>
      ))}

      {meals.filter(m => !MEAL_TYPES.slice(0, -1).includes(m.meal_type)).length > 0 && (
        <div className="card">
          <h3 className="meal-type-title">Other</h3>
          {meals.filter(m => m.meal_type === 'other').map(meal => (
            <MealItem key={meal.id} meal={meal} onDelete={handleDelete} />
          ))}
        </div>
      )}

      {meals.length === 0 && !showForm && (
        <div className="empty-state">No meals logged. Tap + Add Meal to get started.</div>
      )}
    </div>
  );
}

function MealItem({ meal, onDelete }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="meal-item">
      <div className="meal-row" onClick={() => setExpanded(!expanded)}>
        <div>
          <span className="meal-name">{meal.name}</span>
        </div>
        <div className="meal-right">
          <span className="meal-cal">{meal.calories} kcal</span>
          <button className="btn btn-danger btn-sm" onClick={e => { e.stopPropagation(); onDelete(meal.id); }}>✕</button>
        </div>
      </div>
      {expanded && (
        <div className="meal-macros">
          <span>Protein: <strong>{meal.protein}g</strong></span>
          <span>Carbs: <strong>{meal.carbs}g</strong></span>
          <span>Fat: <strong>{meal.fat}g</strong></span>
          <span>Fiber: <strong>{meal.fiber}g</strong></span>
        </div>
      )}
    </div>
  );
}
