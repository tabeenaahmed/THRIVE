
const express = require('express');
const Habit = require('../models/Habit');

const router = express.Router();

// Get all habits
router.get('/', async (req, res) => {
  try {
    const habits = await Habit.find().sort({ createdAt: -1 });
    res.json(habits);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add a habit
router.post('/', async (req, res) => {
  try {
    const habit = await Habit.create({
      name: req.body.name
    });

    res.status(201).json(habit);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Mark habit complete or undo completion for today
router.put('/:id/toggle', async (req, res) => {
  try {
    const habit = await Habit.findById(req.params.id);

    if (!habit) {
      return res.status(404).json({ message: 'Habit not found' });
    }

    const today = new Date().toLocaleDateString('en-CA');

    if (habit.completedDates.includes(today)) {
      habit.completedDates = habit.completedDates.filter(
        date => date !== today
      );
    } else {
      habit.completedDates.push(today);
    }

    await habit.save();
    res.json(habit);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete a habit
router.delete('/:id', async (req, res) => {
  try {
    const habit = await Habit.findByIdAndDelete(req.params.id);

    if (!habit) {
      return res.status(404).json({ message: 'Habit not found' });
    }

    res.json({ message: 'Habit deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
