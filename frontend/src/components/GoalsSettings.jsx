import React, { useEffect, useState } from 'react';
import { fetchGoals, updateGoals } from '../api.js';
import './GoalsSettings.css';

export default function GoalsSettings() {
  const [goals, setGoals] = useState(null);
  const [form, setForm] = useState(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetchGoals().then(data => {
      setGoals(data);
      setForm({ calories: data.calories, protein: data.protein, carbs: data.carbs, fat: data.fat, fiber: data.fiber });
    });
  }, []);

  const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: Number(e.target.value) }));

  const handleSubmit = async e => {
    e.preventDefault();
    await updateGoals(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  if (!form) return <div className="empty-state">Loading...</div>;

  return (
    <div>
      <h2 className="section-title">Daily Goals</h2>
      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="goals-grid">
            <GoalField name="calories" label="Calories" unit="kcal" value={form.calories} onChange={handleChange} icon="⚡" />
            <GoalField name="protein" label="Protein" unit="g" value={form.protein} onChange={handleChange} icon="🥩" />
            <GoalField name="carbs" label="Carbs" unit="g" value={form.carbs} onChange={handleChange} icon="🌾" />
            <GoalField name="fat" label="Fat" unit="g" value={form.fat} onChange={handleChange} icon="🥑" />
            <GoalField name="fiber" label="Fiber" unit="g" value={form.fiber} onChange={handleChange} icon="🥦" />
          </div>
          <button type="submit" className="btn btn-primary btn-block" style={{ marginTop: 16 }}>
            {saved ? '✓ Saved!' : 'Save Goals'}
          </button>
        </form>
      </div>

      <div className="card info-card">
        <h3 className="card-subtitle">Tips</h3>
        <ul className="tips-list">
          <li>🎯 Set realistic goals based on your weight, age, and activity level.</li>
          <li>💪 General guideline: ~0.8–1g of protein per pound of body weight.</li>
          <li>⚡ Average adult needs 1600–2400 kcal/day (varies widely).</li>
          <li>🥦 Aim for 25–38g of fiber daily for good digestion.</li>
        </ul>
      </div>
    </div>
  );
}

function GoalField({ name, label, unit, value, onChange, icon }) {
  return (
    <div className="goal-field">
      <div className="goal-field-label">
        <span>{icon}</span>
        <label className="form-label" style={{ margin: 0 }}>{label} ({unit})</label>
      </div>
      <input
        name={name}
        type="number"
        min="0"
        value={value}
        onChange={onChange}
        className="form-input goal-input"
      />
    </div>
  );
}
