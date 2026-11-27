
import { useEffect, useState } from 'react';

const BASE = 'http://localhost:5000/api';

function getDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function getStreak(dates) {
  const completed = new Set(dates);
  const date = new Date();
  let streak = 0;

  if (!completed.has(getDate(date))) date.setDate(date.getDate() - 1);

  while (completed.has(getDate(date))) {
    streak++;
    date.setDate(date.getDate() - 1);
  }

  return streak;
}

function Progress() {
  const [tasks, setTasks] = useState([]);
  const [goals, setGoals] = useState([]);
  const [habits, setHabits] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      fetch(`${BASE}/tasks`).then(res => res.json()),
      fetch(`${BASE}/goals`).then(res => res.json()),
      fetch(`${BASE}/habits`).then(res => res.json())
    ])
      .then(([taskData, goalData, habitData]) => {
        setTasks(taskData);
        setGoals(goalData);
        setHabits(habitData);
      })
      .catch(() => setError('Unable to load progress data.'));
  }, []);

  const completedTasks = tasks.filter(task => task.completed).length;
  const taskProgress = tasks.length
    ? Math.round(completedTasks / tasks.length * 100) : 0;

  const goalProgress = goals.length
    ? Math.round(goals.reduce((sum, goal) => sum + goal.progress, 0) / goals.length)
    : 0;

  const today = new Date();
  const dates = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(today);
    date.setDate(today.getDate() - 6 + i);
    return getDate(date);
  });

  const habitChecks = habits.reduce((total, habit) =>
    total + habit.completedDates.filter(date => dates.includes(date)).length, 0
  );

  const habitProgress = habits.length
    ? Math.round(habitChecks / (habits.length * 7) * 100) : 0;

  const weeklyTasks = dates.map(date => ({
    date,
    count: tasks.filter(task =>
      task.completedAt && getDate(new Date(task.completedAt)) === date
    ).length
  }));

  const maxTasks = Math.max(...weeklyTasks.map(day => day.count), 1);

  const performance = [
    ['Tasks', taskProgress],
    ['Goals', goalProgress],
    ['Habits', habitProgress]
  ];

  return (
    <main className="dashboard">
      <div className="dashboard-heading">
        <p className="eyebrow">YOUR PROGRESS</p>
        <h1>See how far you've come.</h1>
        <p>Track your consistency and achievements over time.</p>
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="summary-cards">
        <div className="summary-card">
          <span>Tasks</span>
          <strong>{taskProgress}%</strong>
          <p>Tasks completed</p>
        </div>

        <div className="summary-card">
          <span>Goals</span>
          <strong>{goalProgress}%</strong>
          <p>Average goal progress</p>
        </div>

        <div className="summary-card">
          <span>Habits</span>
          <strong>{habitProgress}%</strong>
          <p>Weekly consistency</p>
        </div>
      </div>

      <div className="task-list">
        <h2>Weekly task activity</h2>

        {weeklyTasks.map(day => (
          <div className="task-item" key={day.date}>
            <span className="task-text">
              {new Date(`${day.date}T12:00:00`).toLocaleDateString(
                'en-IN', { weekday: 'short', day: 'numeric' }
              )}
            </span>

            <div className="progress-bar">
              <div className="progress-fill" style={{
                width: `${day.count / maxTasks * 100}%`
              }}></div>
            </div>

            <span>{day.count}</span>
          </div>
        ))}
      </div>

      <div className="task-list">
        <h2>Current habit streaks</h2>

        {habits.length === 0 ? (
          <p>No habits added yet.</p>
        ) : habits.map(habit => (
          <div className="task-item" key={habit._id}>
            <span className="task-text">{habit.name}</span>
            <strong>{getStreak(habit.completedDates)} days</strong>
          </div>
        ))}
      </div>

      <div className="task-list">
        <h2>Overall performance</h2>

        {performance.map(([name, value]) => (
          <div className="task-item" key={name}>
            <span className="task-text">{name}</span>
            <div className="progress-bar">
              <div className="progress-fill" style={{
                width: `${value}%`
              }}></div>
            </div>
            <span>{value}%</span>
          </div>
        ))}
      </div>
    </main>
  );
}

export default Progress;
