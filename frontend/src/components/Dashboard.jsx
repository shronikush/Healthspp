import React, { useEffect, useState } from 'react';
import { fetchSummary } from '../api.js';
import { RadialBarChart, RadialBar, ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import './Dashboard.css';

const MACRO_COLORS = ['#4f86f7', '#34c759', '#ff9500', '#af52de'];

function ProgressRing({ label, value, goal, color, unit = 'g' }) {
  const pct = Math.min((value / goal) * 100, 100);
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="progress-ring-wrap">
      <svg width="84" height="84" viewBox="0 0 84 84">
        <circle cx="42" cy="42" r={radius} fill="none" stroke="#e5e5ea" strokeWidth="8" />
        <circle
          cx="42" cy="42" r={radius} fill="none"
          stroke={color} strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 42 42)"
          style={{ transition: 'stroke-dashoffset 0.5s ease' }}
        />
        <text x="42" y="46" textAnchor="middle" fontSize="13" fontWeight="700" fill={color}>
          {Math.round(pct)}%
        </text>
      </svg>
      <p className="ring-label">{label}</p>
      <p className="ring-value">{Math.round(value)}<span className="ring-unit">/{goal}{unit}</span></p>
    </div>
  );
}

function CalorieBar({ consumed, burned, goal }) {
  const net = consumed - burned;
  const pct = Math.min((net / goal) * 100, 100);
  const color = net > goal ? 'var(--danger)' : net > goal * 0.85 ? 'var(--warning)' : 'var(--success)';

  return (
    <div className="calorie-bar-wrap">
      <div className="calorie-bar-header">
        <span className="calorie-label">Net Calories</span>
        <span className="calorie-numbers">
          <span style={{ color }}>{net}</span>
          <span className="calorie-goal"> / {goal} kcal</span>
        </span>
      </div>
      <div className="calorie-track">
        <div
          className="calorie-fill"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
      <div className="calorie-breakdown">
        <span>🍽️ Eaten: <strong>{consumed}</strong></span>
        <span>🔥 Burned: <strong>{burned}</strong></span>
        <span>📊 Remaining: <strong>{Math.max(0, goal - net)}</strong></span>
      </div>
    </div>
  );
}

export default function Dashboard({ date }) {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchSummary(date).then(data => {
      setSummary(data);
      setLoading(false);
    });
  }, [date]);

  if (loading) return <div className="empty-state">Loading...</div>;
  if (!summary) return <div className="empty-state">Failed to load data.</div>;

  const { totals, caloriesBurned, goals, meals, exercises } = summary;

  const macroData = [
    { name: 'Protein', value: Math.round(totals.protein), goal: goals.protein, color: MACRO_COLORS[0], unit: 'g' },
    { name: 'Carbs', value: Math.round(totals.carbs), goal: goals.carbs, color: MACRO_COLORS[1], unit: 'g' },
    { name: 'Fat', value: Math.round(totals.fat), goal: goals.fat, color: MACRO_COLORS[2], unit: 'g' },
    { name: 'Fiber', value: Math.round(totals.fiber), goal: goals.fiber, color: MACRO_COLORS[3], unit: 'g' },
  ];

  const pieData = macroData.map(m => ({ name: m.name, value: m.value }));

  return (
    <div>
      <h2 className="section-title">
        {date === new Date().toISOString().split('T')[0] ? "Today's Summary" : `Summary for ${date}`}
      </h2>

      <div className="card">
        <CalorieBar consumed={totals.calories} burned={caloriesBurned} goal={goals.calories} />
      </div>

      <div className="card">
        <h3 className="card-subtitle">Macronutrients</h3>
        <div className="macro-rings">
          {macroData.map(m => (
            <ProgressRing key={m.name} label={m.name} value={m.value} goal={m.goal} color={m.color} unit={m.unit} />
          ))}
        </div>
        {totals.protein + totals.carbs + totals.fat > 0 && (
          <div className="macro-pie">
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({ name, value }) => value > 0 ? `${name}: ${value}g` : ''}>
                  {pieData.map((entry, i) => (
                    <Cell key={entry.name} fill={MACRO_COLORS[i]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="card">
        <h3 className="card-subtitle">Today's Meals ({meals.length})</h3>
        {meals.length === 0 ? (
          <p className="empty-state">No meals logged yet.</p>
        ) : (
          <ul className="summary-list">
            {meals.map(meal => (
              <li key={meal.id} className="summary-item">
                <span className="summary-name">{meal.name}</span>
                <span className="summary-value">{meal.calories} kcal</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="card">
        <h3 className="card-subtitle">Today's Exercises ({exercises.length})</h3>
        {exercises.length === 0 ? (
          <p className="empty-state">No exercises logged yet.</p>
        ) : (
          <ul className="summary-list">
            {exercises.map(ex => (
              <li key={ex.id} className="summary-item">
                <span className="summary-name">{ex.name} <span className="muted">({ex.duration_minutes} min)</span></span>
                <span className="summary-value">-{ex.calories_burned} kcal</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
