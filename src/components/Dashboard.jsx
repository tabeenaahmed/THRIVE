import { useEffect, useState } from 'react';

const BASE = 'http://localhost:5000/api';

function getToday() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${date.getFullYear()}-${month}-${day}`;
}

function Dashboard() {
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
      .catch(() => setError('Unable to load dashboard data.'));
  }, []);

  const today = getToday();
  const pendingTasks = tasks.filter(task => !task.completed).length;
  const completedTasks = tasks.filter(task => task.completed).length;
  const completedHabits = habits.filter(habit =>
    habit.completedDates.includes(today)
  ).length;
  const activeGoals = goals.filter(goal => !goal.completed).length;

  const totalItems = tasks.length + habits.length;
  const progress = totalItems
    ? Math.round((completedTasks + completedHabits) / totalItems * 100)
    : 0;

  return (
    <main className="dashboard">
      <div className="dashboard-heading">
        <p className="eyebrow">YOUR SPACE</p>
        <h1>Your daily overview.</h1>
        <p>Everything you're working towards, in one place.</p>
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="summary-cards">
        <div className="summary-card">
          <span>Tasks</span>
          <strong>{String(pendingTasks).padStart(2, '0')}</strong>
          <p>Still to complete</p>
        </div>

        <div className="summary-card">
          <span>Habits</span>
          <strong>{String(completedHabits).padStart(2, '0')}</strong>
          <p>Completed today</p>
        </div>

        <div className="summary-card">
          <span>Goals</span>
          <strong>{String(activeGoals).padStart(2, '0')}</strong>
          <p>Goals in progress</p>
        </div>
      </div>

      <div className="today-section">
        <div>
          <p className="eyebrow">YOUR ACTIVITY</p>
          <h2>{progress}% completion</h2>
          <p>Keep going. Small steps add up.</p>
        </div>

        <div className="progress-card">
          <div className="card-top">
            <p>Tasks and habits</p>
            <span>{progress}%</span>
          </div>

          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }}></div>
          </div>
        </div>
      </div>

      <div className="task-list">
        <div className="empty-tasks">
          <p>Keep building your progress.</p>
          <span>
            Manage your tasks, goals and habits from the navigation above.
          </span>
        </div>
      </div>
    </main>
  );
}
export default Dashboard;
