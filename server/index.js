const express = require('express');
const cors = require('cors');
let Pool;
let pool;

// Try to load PostgreSQL, but don't crash if not installed
try {
  Pool = require('pg').Pool;
  require('dotenv').config();
} catch (error) {
  console.log('⚠️  PostgreSQL not configured, using in-memory storage');
}

const app = express();
const port = process.env.PORT || 3000;

// In-memory fallback storage
let tasks = [
  { id: '1', title: 'Design Taskify App Screens', category: 'Design', date: '2026-07-20', time: '10:00 AM', completed: false },
  { id: '2', title: 'React Native Navigation Setup', category: 'Coding', date: '2026-07-20', time: '02:30 PM', completed: false },
  { id: '3', title: 'Review Goals with Team', category: 'Management', date: '2026-07-21', time: '05:00 PM', completed: false },
  { id: '4', title: 'Morning Workout', category: 'Health', date: '2026-07-22', time: '06:00 AM', completed: false },
  { id: '5', title: 'Read 30 pages', category: 'Personal', date: '2026-07-19', time: '08:00 PM', completed: true },
];

let useDatabase = false;

// PostgreSQL connection pool (only if configured)
if (Pool && process.env.DB_NAME) {
  try {
    pool = new Pool({
      user: process.env.DB_USER,
      host: process.env.DB_HOST,
      database: process.env.DB_NAME,
      password: process.env.DB_PASSWORD,
      port: process.env.DB_PORT || 5432,
    });

    // Test database connection
    pool.connect((err, client, release) => {
      if (err) {
        console.error('❌ PostgreSQL connection failed:', err.message);
        console.log('📦 Using in-memory storage instead');
      } else {
        console.log('✅ PostgreSQL connected successfully!');
        useDatabase = true;
        release();
      }
    });
  } catch (error) {
    console.log('⚠️  Database connection error, using in-memory storage');
  }
}

app.use(cors());
app.use(express.json());

// Logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Test endpoint
app.get('/api/test', (req, res) => {
  res.json({ 
    message: 'Backend running with PostgreSQL!',
    timestamp: new Date().toISOString()
  });
});

// GET /tasks -> return all tasks
app.get('/tasks', async (req, res) => {
  try {
    console.log('📋 Fetching all tasks');
    
    if (useDatabase && pool) {
      const result = await pool.query(`
        SELECT * FROM tasks 
        ORDER BY date DESC, time ASC
      `);
      console.log('✅ Tasks fetched from database:', result.rows.length);
      res.status(200).json(result.rows);
    } else {
      console.log('✅ Tasks fetched from memory:', tasks.length);
      res.status(200).json(tasks);
    }
  } catch (error) {
    console.error('❌ Error fetching tasks:', error);
    // Fallback to in-memory
    console.log('📦 Falling back to in-memory storage');
    res.status(200).json(tasks);
  }
});

// GET /tasks/:id -> return specific task
app.get('/tasks/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (useDatabase && pool) {
      const result = await pool.query('SELECT * FROM tasks WHERE id = $1', [id]);
      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Task not found' });
      }
      res.status(200).json(result.rows[0]);
    } else {
      const task = tasks.find(t => t.id === id);
      if (!task) {
        return res.status(404).json({ message: 'Task not found' });
      }
      res.status(200).json(task);
    }
  } catch (error) {
    console.error('❌ Error fetching task:', error);
    res.status(500).json({ message: 'Failed to fetch task', error: error.message });
  }
});

// POST /tasks -> create new task
app.post('/tasks', async (req, res) => {
  console.log('➕ Adding new task:', req.body);
  const { title, category, date, time } = req.body;
  
  if (!title) {
    return res.status(400).json({ message: 'Title is required' });
  }

  try {
    if (useDatabase && pool) {
      const result = await pool.query(
        `INSERT INTO tasks (title, category, date, time, completed) 
         VALUES ($1, $2, $3, $4, $5) 
         RETURNING *`,
        [
          title,
          category || 'General',
          date || new Date().toISOString().split('T')[0],
          time || '12:00 PM',
          false
        ]
      );
      const newTask = result.rows[0];
      console.log('✅ Task added to database:', newTask);
      res.status(201).json(newTask);
    } else {
      const newTask = {
        id: Date.now().toString(),
        title,
        category: category || 'General',
        date: date || new Date().toISOString().split('T')[0],
        time: time || '12:00 PM',
        completed: false,
      };
      tasks.push(newTask);
      console.log('✅ Task added to memory:', newTask);
      res.status(201).json(newTask);
    }
  } catch (error) {
    console.error('❌ Error adding task:', error);
    res.status(500).json({ message: 'Failed to create task', error: error.message });
  }
});

// PATCH /tasks/:id -> update task
app.patch('/tasks/:id', async (req, res) => {
  console.log(`✏️ Updating task ${req.params.id}:`, req.body);
  const { id } = req.params;
  const { title, category, date, time, completed } = req.body;

  try {
    if (useDatabase && pool) {
      const result = await pool.query(
        `UPDATE tasks 
         SET title = COALESCE($1, title),
             category = COALESCE($2, category),
             date = COALESCE($3, date),
             time = COALESCE($4, time),
             completed = COALESCE($5, completed)
         WHERE id = $6
         RETURNING *`,
        [title, category, date, time, completed, id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Task not found' });
      }

      console.log('✅ Task updated in database:', result.rows[0]);
      res.status(200).json(result.rows[0]);
    } else {
      const task = tasks.find(t => t.id === id);
      if (!task) {
        return res.status(404).json({ message: 'Task not found' });
      }
      Object.assign(task, req.body);
      console.log('✅ Task updated in memory:', task);
      res.status(200).json(task);
    }
  } catch (error) {
    console.error('❌ Error updating task:', error);
    res.status(500).json({ message: 'Failed to update task', error: error.message });
  }
});

// DELETE /tasks/:id -> delete task
app.delete('/tasks/:id', async (req, res) => {
  console.log(`🗑️  Deleting task ${req.params.id}`);
  const { id } = req.params;

  try {
    if (useDatabase && pool) {
      const result = await pool.query('DELETE FROM tasks WHERE id = $1 RETURNING *', [id]);
      
      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Task not found' });
      }

      console.log('✅ Task deleted from database');
      res.status(204).send();
    } else {
      const exists = tasks.some(t => t.id === id);
      if (!exists) {
        return res.status(404).json({ message: 'Task not found' });
      }
      tasks = tasks.filter(t => t.id !== id);
      console.log('✅ Task deleted from memory. Total tasks:', tasks.length);
      res.status(204).send();
    }
  } catch (error) {
    console.error('❌ Error deleting task:', error);
    res.status(500).json({ message: 'Failed to delete task', error: error.message });
  }
});

app.listen(port, '0.0.0.0', () => {
  console.log(`🚀 Taskify API running on http://localhost:${port}`);
  console.log(`📱 Mobile access: http://192.168.54.240:${port}`);
  console.log(`💾 Storage: ${useDatabase ? 'PostgreSQL' : 'In-Memory'}`);
});

