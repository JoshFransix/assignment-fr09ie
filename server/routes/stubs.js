const express = require('express');
const path = require('path');
const requireAuth = require('../middleware/requireAuth');

const questionsData = require(path.join(__dirname, '../../src/config/questions.json'));

const router = express.Router();

router.get('/keywords', requireAuth, (_req, res) => {
  res.json([]);
});

router.get('/keywords/:id', requireAuth, (_req, res) => {
  res.json(null);
});

router.get('/questions', requireAuth, (_req, res) => {
  const list = questionsData.map((q, index) => ({
    ...q,
    _id: q._id || q.formName || `question-${index}`,
  }));
  res.json({ list });
});

router.get('/questions/:id', (_req, res) => {
  const list = questionsData.map((q, index) => ({
    ...q,
    _id: q._id || q.formName || `question-${index}`,
  }));
  const found = list.find(
    (q) => q._id === _req.params.id || q.formName === _req.params.id
  );
  if (!found) {
    return res.status(404).json({ message: 'Question not found' });
  }
  res.json({ question: found });
});

module.exports = router;
