
import { useEffect, useState } from 'react';

const API = 'http://localhost:5000/api/goals';

function getToday() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function Goals() {
  const [goals, setGoals] = useState([]);
  const [goalInput, setGoalInput] = useState('');
  const [description, setDescription] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editDate, setEditDate] = useState('');
  const [error, setError] = useState('');

  const today = getToday();

  useEffect(() => {
    fetch(API)
      .then(res => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(setGoals)
      .catch(() => setError('Unable to load goals.'));
  }, []);

  const addGoal = async () => {
    if (!goalInput.trim()) {
      setError('Please enter a goal.');
      return;
    }

    if (targetDate && targetDate < today) {
      setError('Target date cannot be in the past.');
      return;
    }

    try {
      const res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: goalInput.trim(),
          description: description.trim(),
          targetDate: targetDate || null
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setGoals(prev => [...prev, data]);
      setGoalInput('');
      setDescription('');
      setTargetDate('');
      setError('');
    } catch (error) {
      setError(error.message || 'Unable to add goal.');
    }
  };

  const updateGoal = async (id, changes) => {
    try {
      const res = await fetch(`${API}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(changes)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setGoals(prev => prev.map(goal => goal._id === id ? data : goal));
      setError('');
      return true;
    } catch (error) {
      setError(error.message || 'Unable to update goal.');
      return false;
    }
  };

  const updateProgress = (goal, change) => {
    const progress = Math.max(0, Math.min(100, goal.progress + change));

    updateGoal(goal._id, {
      progress,
      completed: progress === 100
    });
  };

  const startEditing = goal => {
    setEditingId(goal._id);
    setEditTitle(goal.title);
    setEditDescription(goal.description || '');
    setEditDate(goal.targetDate ? goal.targetDate.slice(0, 10) : '');
    setError('');
  };

  const saveEdit = async id => {
    if (!editTitle.trim()) {
      setError('Goal name cannot be empty.');
      return;
    }

    const original = goals.find(goal => goal._id === id);
    const originalDate = original?.targetDate
      ? original.targetDate.slice(0, 10) : '';

    if (editDate && editDate < today && editDate !== originalDate) {
      setError('Target date cannot be in the past.');
      return;
    }

    if (await updateGoal(id, {
      title: editTitle.trim(),
      description: editDescription.trim(),
      targetDate: editDate || null
    })) {
      setEditingId(null);
    }
  };

  const deleteGoal = async id => {
    try {
      const res = await fetch(`${API}/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setGoals(prev => prev.filter(goal => goal._id !== id));
      setError('');
    } catch (error) {
      setError(error.message || 'Unable to delete goal.');
    }
  };

  return (
    <main className="dashboard">
      <div className="dashboard-heading">
        <p className="eyebrow">YOUR GOALS</p>
        <h1>Keep moving forward.</h1>
        <p>Set meaningful goals and track your progress as you grow.</p>
      </div>

      <div className="today-section">
        <div>
          <p className="eyebrow">NEW GOAL</p>
          <h2>What are you working towards?</h2>
        </div>

        <div className="task-input-area">
          <input
            placeholder="Enter a goal..."
            value={goalInput}
            onChange={e => setGoalInput(e.target.value)}
          />

          <input
            placeholder="Description (optional)"
            value={description}
            onChange={e => setDescription(e.target.value)}
          />

          <input
            type="date"
            min={today}
            value={targetDate}
            onChange={e => setTargetDate(e.target.value)}
          />

          <button className="add-button" onClick={addGoal}>
            + Add goal
          </button>
        </div>
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="task-list">
        {goals.length === 0 ? (
          <div className="empty-tasks">
            <p>No goals yet.</p>
            <span>Add something you want to achieve.</span>
          </div>
        ) : goals.map(goal => (
          <div className="goal-card" key={goal._id}>
            {editingId === goal._id ? (
              <div className="edit-task">
                <input
                  value={editTitle}
                  onChange={e => setEditTitle(e.target.value)}
                  placeholder="Goal title"
                />

                <input
                  value={editDescription}
                  onChange={e => setEditDescription(e.target.value)}
                  placeholder="Description"
                />

                <input
                  type="date"
                  min={today}
                  value={editDate}
                  onChange={e => setEditDate(e.target.value)}
                />

                <button onClick={() => saveEdit(goal._id)}>Save</button>
                <button onClick={() => setEditingId(null)}>Cancel</button>
              </div>
            ) : (
              <>
                <div className="goal-top">
                  <span className="goal-title">{goal.title}</span>
                  <span className="goal-percent">{goal.progress}%</span>
                </div>

                {goal.description && <p>{goal.description}</p>}

                {goal.targetDate && (
                  <small>
                    Target: {new Date(goal.targetDate).toLocaleDateString()}
                  </small>
                )}

                <div className="progress-bar">
                  <div className="progress-fill" style={{
                    width: `${goal.progress}%`
                  }}></div>
                </div>

                <div className="goal-actions">
                  <button onClick={() => updateProgress(goal, -10)} disabled={goal.progress === 0}>-10%</button>
                  <button onClick={() => updateProgress(goal, 10)} disabled={goal.progress === 100}>+10%</button>
                  <button onClick={() => startEditing(goal)}>Edit</button>
                  <button onClick={() => deleteGoal(goal._id)}>Delete</button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </main>
  );
}

export default Goals;
