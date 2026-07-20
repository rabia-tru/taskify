const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());          // allows your Expo app to call this API
app.use(express.json());  // lets Express read JSON from request bodies

// Logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// ---- In-memory "database" ----
let tasks = [
  { id: '1', title: 'Design Taskify App Screens', category: 'Design', date: '2026-07-20', time: '10:00 AM', completed: false },
  { id: '2', title: 'React Native Navigation Setup', category: 'Coding', date: '2026-07-20', time: '02:30 PM', completed: false },
  { id: '3', title: 'Review Goals with Team', category: 'Management', date: '2026-07-21', time: '05:00 PM', completed: false },
  { id: '4', title: 'Morning Workout', category: 'Health', date: '2026-07-22', time: '06:00 AM', completed: false },
  { id: '5', title: 'Read 30 pages', category: 'Personal', date: '2026-07-19', time: '08:00 PM', completed: true },
];

// ---- Routes (endpoints) ----

// GET /tasks -> return all tasks
app.get('/tasks', (req, res) => {
  console.log('📋 Fetching all tasks, count:', tasks.length);
  res.status(200).json(tasks);
});

// GET /tasks/:id -> return specific task
app.get('/tasks/:id', (req, res) => {
  const task = tasks.find(t => t.id === req.params.id);
  if (!task) {
    return res.status(404).json({ message: 'Task not found' });
  }
  res.status(200).json(task);
});

// POST /tasks -> create new task
app.post('/tasks', (req, res) => {
  console.log('➕ Adding new task:', req.body);
  const { title, category, date, time } = req.body;
  if (!title) {
    return res.status(400).json({ message: 'Title is required' });
  }
  const newTask = {
    id: Date.now().toString(),
    title,
    category: category || 'General',
    date: date || new Date().toISOString().split('T')[0],
    time: time || '12:00 PM',
    completed: false,
  };
  tasks.push(newTask);
  console.log('✅ Task added successfully:', newTask);
  console.log('📊 Total tasks now:', tasks.length);
  res.status(201).json(newTask);
});

// PATCH /tasks/:id -> update task
app.patch('/tasks/:id', (req, res) => {
  console.log(`✏️ Updating task ${req.params.id}:`, req.body);
  const task = tasks.find(t => t.id === req.params.id);
  if (!task) {
    return res.status(404).json({ message: 'Task not found' });
  }
  Object.assign(task, req.body);
  console.log('✅ Task updated:', task);
  res.status(200).json(task);
});

// DELETE /tasks/:id -> delete task
app.delete('/tasks/:id', (req, res) => {
  console.log(`🗑️ Deleting task ${req.params.id}`);
  const exists = tasks.some(t => t.id === req.params.id);
  if (!exists) {
    return res.status(404).json({ message: 'Task not found' });
  }
  tasks = tasks.filter(t => t.id !== req.params.id);
  console.log('✅ Task deleted. Total tasks now:', tasks.length);
  res.status(204).send();
});

const PORT = 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Taskify API running on http://localhost:${PORT}`);
  console.log(`📱 Mobile access: http://192.168.54.240:${PORT}`);
  console.log(`📊 Current tasks in database: ${tasks.length}`);
});
