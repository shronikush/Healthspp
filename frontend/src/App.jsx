import React, { useState } from 'react';
import Dashboard from './components/Dashboard.jsx';
import MealLogger from './components/MealLogger.jsx';
import ExerciseLogger from './components/ExerciseLogger.jsx';
import GoalsSettings from './components/GoalsSettings.jsx';
import './App.css';

const TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: '📊' },
  { id: 'meals', label: 'Meals', icon: '🍽️' },
  { id: 'exercise', label: 'Exercise', icon: '🏃' },
  { id: 'goals', label: 'Goals', icon: '🎯' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const today = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(today);

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <h1 className="app-title">HealthSpp</h1>
          <input
            type="date"
            value={date}
            max={today}
            onChange={e => setDate(e.target.value)}
            className="date-picker"
          />
        </div>
      </header>

      <main className="app-main">
        {activeTab === 'dashboard' && <Dashboard date={date} />}
        {activeTab === 'meals' && <MealLogger date={date} />}
        {activeTab === 'exercise' && <ExerciseLogger date={date} />}
        {activeTab === 'goals' && <GoalsSettings />}
      </main>

      <nav className="bottom-nav">
        {TABS.map(tab => (
          <button
            key={tab.id}
            className={`nav-item ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="nav-icon">{tab.icon}</span>
            <span className="nav-label">{tab.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
