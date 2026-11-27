
import { useEffect, useState } from 'react';

const API = 'http://localhost:5000/api/tasks';

function getToday() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [taskInput, setTaskInput] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [dueDate, setDueDate] = useState('');
  const [filter, setFilter] = useState('All');
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [editPriority, setEditPriority] = useState('Medium');
  const [editDate, setEditDate] = useState('');
  const [error, setError] = useState('');

  const today = getToday();

  useEffect(() => {
    fetch(API)
      .then(res => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(setTasks)
      .catch(() => setError('Unable to load tasks.'));
  }, []);

  const addTask = async () => {
    if (!taskInput.trim()) {
      setError('Please enter a task.');
      return;
    }

    if (dueDate && dueDate < today) {
      setError('Due date cannot be in the past.');
      return;
    }

    try {
      const res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: taskInput.trim(),
          priority,
          dueDate: dueDate || null
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setTasks([data, ...tasks]);
      setTaskInput('');
      setPriority('Medium');
      setDueDate('');
      setError('');
    } catch (error) {
      setError(error.message || 'Unable to add task.');
    }
  };

  const updateTask = async (id, changes) => {
    try {
      const res = await fetch(`${API}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(changes)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setTasks(tasks.map(task => task._id === id ? data : task));
      setError('');
      return true;
    } catch (error) {
      setError(error.message || 'Unable to update task.');
      return false;
    }
  };

  const toggleTask = task =>
    updateTask(task._id, { completed: !task.completed });

  const deleteTask = async id => {
    try {
      const res = await fetch(`${API}/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setTasks(tasks.filter(task => task._id !== id));
      setError('');
    } catch (error) {
      setError(error.message || 'Unable to delete task.');
    }
  };

  const startEditing = task => {
    setEditingId(task._id);
    setEditText(task.title);
    setEditPriority(task.priority);
    setEditDate(task.dueDate ? task.dueDate.slice(0, 10) : '');
    setError('');
  };

  const saveEdit = async id => {
    if (!editText.trim()) {
      setError('Task name cannot be empty.');
      return;
    }

    const original = tasks.find(task => task._id === id);
    const originalDate = original?.dueDate
      ? original.dueDate.slice(0, 10)
      : '';

    if (editDate && editDate < today && editDate !== originalDate) {
      setError('Due date cannot be in the past.');
      return;
    }

    if (await updateTask(id, {
      title: editText.trim(),
      priority: editPriority,
      dueDate: editDate || null
    })) {
      setEditingId(null);
    }
  };

  const filteredTasks = tasks.filter(task =>
    filter === 'All' ||
    (filter === 'Pending' && !task.completed) ||
    (filter === 'Completed' && task.completed)
  );

  return (
    <main className="dashboard">
      <div className="dashboard-heading">
        <p className="eyebrow">YOUR TASKS</p>
        <h1>Get things done.</h1>
        <p>Keep track of what you want to accomplish today.</p>
      </div>

      <div className="today-section">
        <div>
          <p className="eyebrow">TODAY</p>
          <h2>What are you working on?</h2>
        </div>

        <div className="task-input-area">
          <input
            type="text"
            placeholder="Add a task..."
            value={taskInput}
            onChange={e => setTaskInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addTask()}
          />

          <select value={priority} onChange={e => setPriority(e.target.value)}>
            <option value="High">High priority</option>
            <option value="Medium">Medium priority</option>
            <option value="Low">Low priority</option>
          </select>

          <input
            type="date"
            min={today}
            value={dueDate}
            onChange={e => setDueDate(e.target.value)}
          />

          <button className="add-button" onClick={addTask}>
            + Add task
          </button>
        </div>
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="task-filters">
        {['All', 'Pending', 'Completed'].map(option => (
          <button
            key={option}
            className={filter === option ? 'active-filter' : ''}
            onClick={() => setFilter(option)}
          >
            {option}
          </button>
        ))}
      </div>

      <div className="task-list">
        {filteredTasks.length === 0 ? (
          <div className="empty-tasks">
            <p>No tasks found.</p>
            <span>Add something you'd like to accomplish.</span>
          </div>
        ) : (
          filteredTasks.map(task => (
            <div
              className={`task-item ${task.completed ? 'completed' : ''}`}
              key={task._id}
            >
              <button className="task-check" onClick={() => toggleTask(task)}>
                {task.completed ? '✓' : ''}
              </button>

              <div className="task-details">
                {editingId === task._id ? (
                  <div className="edit-task">
                    <input
                      value={editText}
                      onChange={e => setEditText(e.target.value)}
                    />

                    <select
                      value={editPriority}
                      onChange={e => setEditPriority(e.target.value)}
                    >
                      <option value="High">High priority</option>
                      <option value="Medium">Medium priority</option>
                      <option value="Low">Low priority</option>
                    </select>

                    <input
                      type="date"
                      min={today}
                      value={editDate}
                      onChange={e => setEditDate(e.target.value)}
                    />

                    <button onClick={() => saveEdit(task._id)}>Save</button>
                    <button onClick={() => setEditingId(null)}>Cancel</button>
                  </div>
                ) : (
                  <>
                    <span className="task-text">{task.title}</span>
                    <small>
                      {task.priority} priority
                      {task.dueDate
                        ? ` • Due: ${new Date(task.dueDate).toLocaleDateString()}`
                        : ''}
                    </small>
                  </>
                )}
              </div>

              {editingId !== task._id && (
                <button
                  className="edit-task-button"
                  onClick={() => startEditing(task)}
                >
                  Edit
                </button>
              )}

              <button
                className="delete-task"
                onClick={() => deleteTask(task._id)}
              >
                ×
              </button>
            </div>
          ))
        )}
      </div>
    </main>
  );
}

export default Tasks;
