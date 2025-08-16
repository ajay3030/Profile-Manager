const express = require('express');
const router = express.Router();

const { users } = require('../data/storage');
const { logProfileUpdate } = require('../utils/auditLogger');
const { validateUserInput } = require('../middleware/validate');
const { auditLogs } = require('../data/storage');

// POST /users - Create a new user
router.post('/users', validateUserInput, (req, res) => {
  const { name, email, phone } = req.body;

  const id = Date.now().toString(); // Simple unique ID
  const newUser = { id, name, email, phone: phone || null };

  users[id] = newUser;

  // No audit log on create? Or optionally log initial values
  // Optionally: log each field as "created"

  res.status(201).json({
    success: true,
     data : newUser,
  });
});

// GET /users/:id - Retrieve current profile
router.get('/users/:id', (req, res) => {
  const { id } = req.params;
  const user = users[id];

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found',
    });
  }

  res.json({
    success: true,
    data: user,
  });
});

// PUT /users/:id - Update user profile
router.put('/users/:id', (req, res, next) => {
  const { id } = req.params;
  const updates = req.body;

  const user = users[id];
  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found',
    });
  }

  // Reuse validation if updating email or name
  if (updates.email || updates.name !== undefined) {
    const { validateUserInput } = require('../middleware/validate');
    // We'll manually validate here since we can't call middleware mid-route
    const errors = [];
    if (updates.name && (updates.name.trim().length === 0)) {
      errors.push({ field: 'name', message: 'Name cannot be empty' });
    }
    if (updates.email !== undefined) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(updates.email)) {
        errors.push({ field: 'email', message: 'Email is not valid' });
      }
    }
    if (errors.length > 0) {
      return res.status(400).json({ success: false, errors });
    }
  }

  // Keep a copy of old values
  const oldProfile = { ...user };

  // Apply updates selectively (only allowed fields)
  if (updates.name !== undefined) user.name = updates.name.trim();
  if (updates.email !== undefined) user.email = updates.email.trim();
  if ('phone' in updates) user.phone = updates.phone === null || updates.phone === '' ? null : updates.phone;

  // Log all field-level changes
  logProfileUpdate(id, oldProfile, user);

  res.json({
    success: true,
     data: user,
  });
});

// GET /users/:id/audit - Get audit history for user
router.get('/users/:id/audit', (req, res) => {
  const { id } = req.params;

  // Check if user exists
  if (!users[id]) {
    return res.status(404).json({
      success: false,
      message: 'User not found',
    });
  }

  const userAudits = auditLogs.filter(log => log.userId === id);

  res.json({
    success: true,
     userAudits,
  });
});

router.get('/users', (req, res) => {
  const allUsers = Object.values(users);
  res.json({ success: true, data: allUsers });
});

// ✅ NEW: Get all audit logs
router.get('/audit', (req, res) => {
  res.json({ success: true, data: auditLogs });
});


module.exports = router;