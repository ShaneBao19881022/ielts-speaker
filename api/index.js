const topicsData = require('../public/data/topics.json');

module.exports = (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const { part } = req.query;

  if (part) {
    const p = parseInt(part);
    const filtered = topicsData.topics.filter(t => t.part === p);
    return res.status(200).json(filtered);
  }

  res.status(200).json(topicsData);
};
