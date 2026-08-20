// Simple Express server for the Practice Hub demo
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';

// In-memory demo store (for a lightweight demo). Replace with PostgreSQL in production.
const users = [];

// Sample hierarchical content: boards -> classes -> subjects
const content = [
  {
    board: 'CBSE',
    classes: [
      {
        class: 10,
        subjects: [
          { name: 'Mathematics', chapters: ['Algebra', 'Geometry'] },
          { name: 'Science', chapters: ['Physics', 'Chemistry'] }
        ]
      },
      {
        class: 12,
        subjects: [
          { name: 'Physics', chapters: ['Mechanics', 'Optics'] },
          { name: 'Mathematics', chapters: ['Calculus', 'Vectors'] }
        ]
      }
    ]
  },
  {
    board: 'State Board',
    classes: [
      {
        class: 8,
        subjects: [
          { name: 'Mathematics', chapters: ['Fractions', 'Decimals'] },
          { name: 'English', chapters: ['Grammar', 'Comprehension'] }
        ]
      }
    ]
  }
];

// Middleware to protect routes
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Missing token' });
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid token' });
    req.user = user;
    next();
  });
}

app.get('/api/status', (req, res) => {
  res.json({ status: 'ok', message: 'Practice Hub demo running' });
});

app.get('/api/subjects', (req, res) => {
  res.json(content);
});

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
  const exists = users.find(u => u.email === email);
  if (exists) return res.status(409).json({ error: 'User already exists' });
  const hashed = await bcrypt.hash(password, 8);
  const user = { id: users.length + 1, name: name || 'Student', email, password: hashed, xp: 0 };
  users.push(user);
  const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email);
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

app.get('/api/profile', authenticateToken, (req, res) => {
  const user = users.find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ id: user.id, name: user.name, email: user.email, xp: user.xp });
});

// Simple practice endpoint returning sample questions
app.get('/api/practice', (req, res) => {
  const questions = [
    {
      id: 1,
      subject: 'Mathematics',
      chapter: 'Algebra',
      text: 'Solve: 2x + 3 = 11',
      choices: ['3', '4', '5', '6'],
      answer: 1 // index of correct choice (for demo only)
    },
    {
      id: 2,
      subject: 'Science',
      chapter: 'Physics',
      text: 'What is the SI unit of force?',
      choices: ['Newton', 'Joule', 'Watt', 'Pascal'],
      answer: 0
    }
  ];
  res.json(questions);
});

// Fallback to index.html for client-side routing
app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'Not found' });
  res.sendFile(__dirname + '/public/index.html');
});

app.listen(PORT, () => {
  console.log(`Practice Hub demo listening on port ${PORT}`);
});
