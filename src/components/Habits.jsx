
import { useEffect, useState } from 'react';

const API = 'http://localhost:5000/api/habits';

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

async function request(url, options = {}) {
  const res = await fetch(url, options);
  const data = await res.json();

  if (!res.ok) throw new Error(data.message || 'Something went wrong.');
  return data;
}

function Habits() {
  const [habits, setHabits] = useState([]);
  const [habitInput, setHabitInput] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [error, setError] = useState('');

  const today = getDate(new Date());

  useEffect(() => {
    request(API)
      .then(setHabits)
      .catch(error => setError(error.message));
  }, []);

  const addHabit = async () => {
    if (!habitInput.trim()) {
      setError('Please enter a habit.');
      return;
    }

    try {
      const data = await request(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: habitInput.trim() })
      });

      setHabits([...habits, data]);
      setHabitInput('');
      setError('');
    } catch (error) {
      setError(error.message);
    }
  };

  const completeHabit = async id => {
    try {
      const data = await request(`${API}/${id}/toggle`, { method: 'PUT' });
      setHabits(habits.map(habit => habit._id === id ? data : habit));
      setError('');
    } catch (error) {
      setError(error.message);
    }
  };

  const startEditing = habit => {
    setEditingId(habit._id);
    setEditName(habit.name);
    setError('');
  };

  const saveEdit = async id => {
    if (!editName.trim()) {
      setError('Habit name cannot be empty.');
      return;
    }

    try {
      const data = await request(`${API}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: editName.trim() })
      });

      setHabits(habits.map(habit => habit._id === id ? data : habit));
      setEditingId(null);
      setError('');
    } catch (error) {
      setError(error.message);
    }
  };

  const deleteHabit = async id => {
    try {
      await request(`${API}/${id}`, { method: 'DELETE' });
      setHabits(habits.filter(habit => habit._id !== id));
      setError('');
    } catch (error) {
      setError(error.message);
    }
  };

  return (
    <main className="dashboard">
      <div className="dashboard-heading">
        <p className="eyebrow">YOUR HABITS</p>
        <h1>Small steps, every day.</h1>
        <p>
          Build consistency by keeping track of the habits
          that matter to you.
        </p>
      </div>

      <div className="today-section">
        <div>
          <p className="eyebrow">NEW HABIT</p>
          <h2>What do you want to do consistently?</h2>
        </div>

        <div className="task-input-area">
          <input
            type="text"
            placeholder="Enter a habit..."
            value={habitInput}
            onChange={e => setHabitInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addHabit()}
          />

          <button className="add-button" onClick={addHabit}>
            + Add habit
          </button>
        </div>
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="task-list">
        {habits.length === 0 ? (
          <div className="empty-tasks">
            <p>No habits yet.</p>
            <span>Add a habit you'd like to build.</span>
          </div>
        ) : (
          habits.map(habit => {
            const completed = habit.completedDates.includes(today);

            return (
              <div
                className={`habit-card ${completed ? 'completed' : ''}`}
                key={habit._id}
              >
                <button
                  className="task-check"
                  onClick={() => completeHabit(habit._id)}
                >
                  {completed ? '✓' : ''}
                </button>

                {editingId === habit._id ? (
                  <div className="edit-task">
                    <input
                      value={editName}
                      onChange={e => setEditName(e.target.value)}
                      placeholder="Habit name"
                    />
                    <button onClick={() => saveEdit(habit._id)}>Save</button>
                    <button onClick={() => setEditingId(null)}>Cancel</button>
                  </div>
                ) : (
                  <>
                    <span className="habit-name">{habit.name}</span>
                    <span className="habit-streak">
                      🔥 {getStreak(habit.completedDates)} day streak
                    </span>
                    <button
                      className="edit-task-button"
                      onClick={() => startEditing(habit)}
                    >
                      Edit
                    </button>
                  </>
                )}

                <button
                  className="delete-task"
                  onClick={() => deleteHabit(habit._id)}
                >
                  ×
                </button>
              </div>
            );
          })
        )}
      </div>
    </main>
  );
}

export default Habits;
