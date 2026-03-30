const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Import topics data
const topics = require('./public/data/topics.json');

// API Routes
app.get('/api/topics', (req, res) => {
  res.json(topics);
});

app.get('/api/topics/:part', (req, res) => {
  const part = parseInt(req.params.part);
  const filtered = topics.topics.filter(t => t.part === part);
  res.json(filtered);
});

app.get('/api/topics/category/:category', (req, res) => {
  const category = req.params.category;
  const filtered = topics.topics.filter(t =>
    t.category.toLowerCase() === category.toLowerCase()
  );
  res.json(filtered);
});

app.get('/api/stats', (req, res) => {
  const stats = {
    totalTopics: topics.topics.length,
    part1Count: topics.topics.filter(t => t.part === 1).length,
    part2Count: topics.topics.filter(t => t.part === 2).length,
    part3Count: topics.topics.filter(t => t.part === 3).length,
    categories: [...new Set(topics.topics.map(t => t.category))]
  };
  res.json(stats);
});

app.listen(PORT, () => {
  console.log(`IELTS Speaker 运行在 http://localhost:${PORT}`);
});
