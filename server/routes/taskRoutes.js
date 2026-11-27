
const express = require('express');
const Task = require('../models/Task');

const router = express.Router();

function getToday() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${date.getFullYear()}-${month}-${day}`;
}

function isPastDate(value) {
  if (!value) return false;
  return String(value).slice(0, 10) < getToday();
}

// Get all tasks
router.get('/', async (req, res) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add a task
router.post('/', async (req, res) => {
  try {
    if (isPastDate(req.body.dueDate)) {
      return res.status(400).json({
        message: 'Due date cannot be in the past.'
      });
    }

    const task = await Task.create(req.body);
    res.status(201).json(task);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update a task
router.put('/:id', async (req, res) => {
  try {
    const existingTask = await Task.findById(req.params.id);

    if (!existingTask) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const updates = { ...req.body };

    if (
      Object.prototype.hasOwnProperty.call(updates, 'dueDate') &&
      isPastDate(updates.dueDate) &&
      String(updates.dueDate).slice(0, 10) !==
        (existingTask.dueDate
          ? existingTask.dueDate.toISOString().slice(0, 10)
          : '')
    ) {
      return res.status(400).json({
        message: 'Due date cannot be in the past.'
      });
    }

    if (updates.completed === true) {
      updates.completedAt = new Date();
    } else if (updates.completed === false) {
      updates.completedAt = null;
    }

    const task = await Task.findByIdAndUpdate(
      req.params.id,
      updates,
      { returnDocument: 'after', runValidators: true }
    );

    res.json(task);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete a task
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
