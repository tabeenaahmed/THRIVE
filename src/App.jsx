
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';

import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import Tasks from './components/Tasks';
import Goals from './components/Goals';
import Habits from './components/Habits';
import Progress from './components/Progress';

const BASE = 'http://localhost:5000/api';

function getToday() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${date.getFullYear()}-${month}-${day}`;
}

function Home() {
  const [tasks, setTasks] = useState([]);
  const [goals, setGoals] = useState([]);
  const [habits, setHabits] = useState([]);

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
      .catch(error => console.log('Home data error:', error));
  }, []);

  const today = getToday();

  const completedTasks = tasks.filter(
    task => task.completed
  ).length;

  const completedHabits = habits.filter(
    habit => habit.completedDates.includes(today)
  ).length;

  const totalItems = tasks.length + habits.length;

  const progress = totalItems
    ? Math.round(
        ((completedTasks + completedHabits) / totalItems) * 100
      )
    : 0;

  return (
    <main className="intro">
      <div className="intro-text">
        <p className="eyebrow">
          YOUR SPACE FOR PROGRESS
        </p>

        <h1>
          Grow into the
          <span> person you want to be.</span>
        </h1>

        <p className="intro-description">
          Bring your tasks, goals, and habits together in one
          peaceful space and keep track of your progress along
          the way.
        </p>

        <Link to="/dashboard" className="start-button">
          Start thriving
        </Link>
      </div>

      <div className="progress-card">
        <div className="card-top">
          <p>Overall progress</p>
          <span>{progress}%</span>
        </div>

        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${progress}%` }}
          ></div>
        </div>

        <div className="progress-stats">
          <div>
            <strong>{tasks.length.toString().padStart(2, '0')}</strong>
            <span>Tasks</span>
          </div>

          <div>
            <strong>{habits.length.toString().padStart(2, '0')}</strong>
            <span>Habits</span>
          </div>

          <div>
            <strong>{goals.length.toString().padStart(2, '0')}</strong>
            <span>Goals</span>
          </div>
        </div>
      </div>
    </main>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/tasks" element={<Tasks />} />
        <Route path="/goals" element={<Goals />} />
        <Route path="/habits" element={<Habits />} />
        <Route path="/progress" element={<Progress />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
