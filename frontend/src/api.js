const BASE = '/api';

export async function fetchSummary(date) {
  const res = await fetch(`${BASE}/summary?date=${date}`);
  return res.json();
}

export async function addMeal(meal) {
  const res = await fetch(`${BASE}/meals`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(meal),
  });
  return res.json();
}

export async function deleteMeal(id) {
  await fetch(`${BASE}/meals/${id}`, { method: 'DELETE' });
}

export async function addExercise(exercise) {
  const res = await fetch(`${BASE}/exercises`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(exercise),
  });
  return res.json();
}

export async function deleteExercise(id) {
  await fetch(`${BASE}/exercises/${id}`, { method: 'DELETE' });
}

export async function fetchGoals() {
  const res = await fetch(`${BASE}/goals`);
  return res.json();
}

export async function updateGoals(goals) {
  const res = await fetch(`${BASE}/goals`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(goals),
  });
  return res.json();
}
