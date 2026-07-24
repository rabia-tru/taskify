const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

let Pool;
let pool;

try {
  Pool = require('pg').Pool;
  require('dotenv').config();
} catch (error) {
  console.log('⚠️  PostgreSQL package or .env not loaded');
}

const app = express();
const port = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'taskify_secret_jwt_key_2026';

// In-memory fallback storage
let users = [];
let tasks = [
  { id: '1', userId: '1', title: 'Design Taskify App Screens', category: 'Design', date: '2026-07-20', time: '10:00 AM', completed: false },
  { id: '2', userId: '1', title: 'React Native Navigation Setup', category: 'Coding', date: '2026-07-20', time: '02:30 PM', completed: false },
  { id: '3', userId: '1', title: 'Review Goals with Team', category: 'Management', date: '2026-07-21', time: '05:00 PM', completed: false },
];

// Pre-seed demo users for immediate testing
(async () => {
  try {
    const demoPasswordHash = await bcrypt.hash('password123', 10);
    users.push(
      { id: '1', name: 'Mehak Rafiq', email: 'mehakrafiq0987@gmail.com', password_hash: demoPasswordHash },
      { id: '2', name: 'Demo User', email: 'demo@taskify.app', password_hash: demoPasswordHash }
    );
    console.log('✅ Pre-seeded demo user accounts: mehakrafiq0987@gmail.com & demo@taskify.app (password: password123)');
  } catch (err) {
    console.error('Error seeding demo users:', err);
  }
})();

let useDatabase = false;

// PostgreSQL connection setup & table auto-creation
if (Pool && process.env.DB_NAME) {
  try {
    pool = new Pool({
      user: process.env.DB_USER || 'postgres',
      host: process.env.DB_HOST || 'localhost',
      database: process.env.DB_NAME || 'taskify_db',
      password: process.env.DB_PASSWORD || 'postgres',
      port: process.env.DB_PORT || 5432,
    });

    pool.connect(async (err, client, release) => {
      if (err) {
        console.error('❌ PostgreSQL connection failed:', err.message);
        console.log('📦 Using in-memory storage fallback');
      } else {
        console.log('✅ PostgreSQL connected successfully!');
        useDatabase = true;
        
        try {
          await client.query(`
            CREATE TABLE IF NOT EXISTS users (
              id SERIAL PRIMARY KEY,
              name VARCHAR(255) NOT NULL,
              email VARCHAR(255) UNIQUE NOT NULL,
              password_hash VARCHAR(255) NOT NULL,
              created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS tasks (
              id SERIAL PRIMARY KEY,
              user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
              title VARCHAR(255) NOT NULL,
              category VARCHAR(100) DEFAULT 'General',
              date DATE NOT NULL DEFAULT CURRENT_DATE,
              time VARCHAR(20) DEFAULT '12:00 PM',
              completed BOOLEAN DEFAULT FALSE,
              created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
              updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
          `);
          console.log('✅ PostgreSQL tables verified / created');
        } catch (tableErr) {
          console.error('⚠️  Error verifying PostgreSQL tables:', tableErr.message);
        } finally {
          release();
        }
      }
    });
  } catch (error) {
    console.log('⚠️  Database setup error, using in-memory storage');
  }
}

app.use(cors());
app.use(express.json());

// Logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Auth Middleware to protect routes
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentication required. Token missing.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired authentication token.' });
  }
};

// Normalize task rows from PostgreSQL (DATE object -> 'YYYY-MM-DD' string, id -> string)
const formatTask = (t) => {
  const formatted = { ...t };
  if (formatted.id !== undefined) formatted.id = String(formatted.id);
  if (formatted.user_id !== undefined) formatted.userId = String(formatted.user_id);
  if (formatted.date instanceof Date) {
    const d = formatted.date;
    formatted.date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  return formatted;
};

// Health Check / Test endpoint
app.get('/api/test', (req, res) => {
  res.json({ 
    message: 'Backend running!',
    storage: useDatabase ? 'PostgreSQL' : 'In-Memory',
    timestamp: new Date().toISOString()
  });
});

// GET /api/users -> List registered users
app.get('/api/users', async (req, res) => {
  try {
    if (useDatabase && pool) {
      const result = await pool.query(`
        SELECT u.id, u.name, u.email, u.created_at, COUNT(t.id) as task_count 
        FROM users u 
        LEFT JOIN tasks t ON u.id = t.user_id 
        GROUP BY u.id 
        ORDER BY u.created_at DESC
      `);
      return res.status(200).json({
        storage: 'PostgreSQL',
        totalUsers: result.rows.length,
        users: result.rows
      });
    } else {
      const formattedUsers = users.map(u => ({
        id: u.id,
        name: u.name,
        email: u.email,
        taskCount: tasks.filter(t => t.userId === u.id).length
      }));
      return res.status(200).json({
        storage: 'In-Memory',
        totalUsers: formattedUsers.length,
        users: formattedUsers
      });
    }
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch users', error: error.message });
  }
});

// ==========================================
// AUTHENTICATION ENDPOINTS
// ==========================================

// POST /api/auth/register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const hashedPassword = await bcrypt.hash(password, 10);

    if (useDatabase && pool) {
      // Check existing email in DB
      const existingUser = await pool.query('SELECT * FROM users WHERE LOWER(email) = $1', [normalizedEmail]);
      if (existingUser.rows.length > 0) {
        return res.status(400).json({ message: 'An account with this email already exists. Please Sign In.' });
      }

      // Insert new user
      const newUserRes = await pool.query(
        'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email',
        [name.trim(), normalizedEmail, hashedPassword]
      );
      const user = newUserRes.rows[0];

      const token = jwt.sign({ userId: user.id.toString(), email: user.email }, JWT_SECRET, { expiresIn: '7d' });

      console.log('✅ Registered user in PostgreSQL:', user.email);
      return res.status(201).json({
        token,
        user: { id: user.id.toString(), name: user.name, email: user.email }
      });
    } else {
      // In-Memory Mode: Check if existing, or update password if demo user
      const existingIndex = users.findIndex(u => u.email.toLowerCase() === normalizedEmail);
      if (existingIndex !== -1) {
        return res.status(400).json({ message: 'An account with this email already exists. Please Sign In.' });
      }

      const user = {
        id: Date.now().toString(),
        name: name.trim(),
        email: normalizedEmail,
        password_hash: hashedPassword
      };
      users.push(user);

      const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

      console.log('✅ Registered user in Memory:', user.email);
      return res.status(201).json({
        token,
        user: { id: user.id, name: user.name, email: user.email }
      });
    }
  } catch (error) {
    console.error('❌ Register error:', error);
    res.status(500).json({ message: 'Registration failed', error: error.message });
  }
});

// POST /api/auth/login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (useDatabase && pool) {
      const result = await pool.query('SELECT * FROM users WHERE LOWER(email) = $1', [normalizedEmail]);
      if (result.rows.length === 0) {
        return res.status(401).json({ message: 'No account found with this email. Please tap Sign Up to create an account.' });
      }

      const user = result.rows[0];
      const isMatch = await bcrypt.compare(password, user.password_hash);
      if (!isMatch) {
        return res.status(401).json({ message: 'Incorrect password. Please double-check your password and try again.' });
      }

      const token = jwt.sign({ userId: user.id.toString(), email: user.email }, JWT_SECRET, { expiresIn: '7d' });

      console.log('✅ Logged in user via PostgreSQL:', user.email);
      return res.status(200).json({
        token,
        user: { id: user.id.toString(), name: user.name, email: user.email }
      });
    } else {
      // In-Memory Mode
      const user = users.find(u => u.email.toLowerCase() === normalizedEmail);
      if (!user) {
        return res.status(401).json({ message: 'No account found with this email. Please tap Sign Up to create an account.' });
      }

      const isMatch = await bcrypt.compare(password, user.password_hash);
      if (!isMatch) {
        return res.status(401).json({ message: 'Incorrect password. Please double-check your password and try again.' });
      }

      const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

      console.log('✅ Logged in user via Memory:', user.email);
      return res.status(200).json({
        token,
        user: { id: user.id, name: user.name, email: user.email }
      });
    }
  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({ message: 'Login failed', error: error.message });
  }
});

// GET /api/auth/me
app.get('/api/auth/me', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId;

    if (useDatabase && pool) {
      const result = await pool.query('SELECT id, name, email FROM users WHERE id = $1', [userId]);
      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'User not found' });
      }
      const user = result.rows[0];
      return res.status(200).json({ user: { id: user.id.toString(), name: user.name, email: user.email } });
    } else {
      const user = users.find(u => u.id === userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      return res.status(200).json({ user: { id: user.id, name: user.name, email: user.email } });
    }
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch user', error: error.message });
  }
});

// ==========================================
// TASK MANAGEMENT ENDPOINTS (PROTECTED)
// ==========================================

// GET /tasks -> return tasks for logged in user
app.get('/tasks', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId;
    console.log(`📋 Fetching tasks for userId: ${userId}`);

    if (useDatabase && pool) {
      const result = await pool.query(
        'SELECT * FROM tasks WHERE user_id = $1 ORDER BY date DESC, time ASC',
        [userId]
      );
      return res.status(200).json(result.rows.map(formatTask));
    } else {
      const userTasks = tasks.filter(t => t.userId === userId);
      return res.status(200).json(userTasks);
    }
  } catch (error) {
    console.error('❌ Error fetching tasks:', error);
    res.status(500).json({ message: 'Failed to fetch tasks', error: error.message });
  }
});

// POST /tasks -> create new task for logged in user
app.post('/tasks', authMiddleware, async (req, res) => {
  const userId = req.user.userId;
  const { title, category, date, time } = req.body;

  if (!title) {
    return res.status(400).json({ message: 'Title is required' });
  }

  try {
    if (useDatabase && pool) {
      const result = await pool.query(
        `INSERT INTO tasks (user_id, title, category, date, time, completed) 
         VALUES ($1, $2, $3, $4, $5, $6) 
         RETURNING *`,
        [
          userId,
          title,
          category || 'General',
          date || new Date().toISOString().split('T')[0],
          time || '12:00 PM',
          false
        ]
      );
      const newTask = formatTask(result.rows[0]);
      return res.status(201).json(newTask);
    } else {
      const newTask = {
        id: Date.now().toString(),
        userId,
        title,
        category: category || 'General',
        date: date || new Date().toISOString().split('T')[0],
        time: time || '12:00 PM',
        completed: false,
      };
      tasks.push(newTask);
      return res.status(201).json(newTask);
    }
  } catch (error) {
    console.error('❌ Error adding task:', error);
    res.status(500).json({ message: 'Failed to create task', error: error.message });
  }
});

// PATCH /tasks/:id -> update task for logged in user
app.patch('/tasks/:id', authMiddleware, async (req, res) => {
  const userId = req.user.userId;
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
         WHERE id = $6 AND user_id = $7
         RETURNING *`,
        [title, category, date, time, completed, id, userId]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Task not found or unauthorized' });
      }

      return res.status(200).json(formatTask(result.rows[0]));
    } else {
      const task = tasks.find(t => t.id === id && t.userId === userId);
      if (!task) {
        return res.status(404).json({ message: 'Task not found or unauthorized' });
      }
      Object.assign(task, req.body);
      return res.status(200).json(task);
    }
  } catch (error) {
    console.error('❌ Error updating task:', error);
    res.status(500).json({ message: 'Failed to update task', error: error.message });
  }
});

// DELETE /tasks/:id -> delete task for logged in user
app.delete('/tasks/:id', authMiddleware, async (req, res) => {
  const userId = req.user.userId;
  const { id } = req.params;

  try {
    if (useDatabase && pool) {
      const result = await pool.query(
        'DELETE FROM tasks WHERE id = $1 AND user_id = $2 RETURNING *',
        [id, userId]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Task not found or unauthorized' });
      }

      return res.status(204).send();
    } else {
      const index = tasks.findIndex(t => t.id === id && t.userId === userId);
      if (index === -1) {
        return res.status(404).json({ message: 'Task not found or unauthorized' });
      }
      tasks.splice(index, 1);
      return res.status(204).send();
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
