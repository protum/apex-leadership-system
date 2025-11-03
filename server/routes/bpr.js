const express = require('express');
const { db } = require('../database/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

// Get all BPR sessions
router.get('/sessions', (req, res) => {
  const query = `
    SELECT
      b.*,
      u.full_name as facilitator_name
    FROM bpr_sessions b
    LEFT JOIN users u ON b.facilitator_id = u.id
    ORDER BY b.session_date DESC
  `;

  db.all(query, [], (err, sessions) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch BPR sessions' });
    }
    res.json(sessions);
  });
});

// Get single BPR session with items
router.get('/sessions/:id', (req, res) => {
  const sessionQuery = `
    SELECT
      b.*,
      u.full_name as facilitator_name
    FROM bpr_sessions b
    LEFT JOIN users u ON b.facilitator_id = u.id
    WHERE b.id = ?
  `;

  const itemsQuery = `
    SELECT
      bi.*,
      p.name as property_name,
      p.location as property_location
    FROM bpr_items bi
    LEFT JOIN properties p ON bi.property_id = p.id
    WHERE bi.session_id = ?
    ORDER BY bi.status DESC, bi.property_id
  `;

  db.get(sessionQuery, [req.params.id], (err, session) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (!session) {
      return res.status(404).json({ error: 'BPR session not found' });
    }

    db.all(itemsQuery, [req.params.id], (err, items) => {
      if (err) {
        return res.status(500).json({ error: 'Failed to fetch BPR items' });
      }
      session.items = items;
      res.json(session);
    });
  });
});

// Create BPR session
router.post('/sessions', (req, res) => {
  const { session_date, week_number, month, year, attendees, notes } = req.body;

  if (!session_date) {
    return res.status(400).json({ error: 'Session date is required' });
  }

  db.run(
    `INSERT INTO bpr_sessions (session_date, week_number, month, year, facilitator_id, attendees, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [session_date, week_number, month, year, req.user.id, attendees, notes],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to create BPR session' });
      }
      res.status(201).json({ id: this.lastID, message: 'BPR session created successfully' });
    }
  );
});

// Update BPR session
router.put('/sessions/:id', (req, res) => {
  const { session_date, week_number, month, year, attendees, notes } = req.body;

  db.run(
    `UPDATE bpr_sessions
     SET session_date = ?, week_number = ?, month = ?, year = ?, attendees = ?, notes = ?
     WHERE id = ?`,
    [session_date, week_number, month, year, attendees, notes, req.params.id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to update BPR session' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'BPR session not found' });
      }
      res.json({ message: 'BPR session updated successfully' });
    }
  );
});

// Add BPR item to session
router.post('/sessions/:id/items', (req, res) => {
  const { property_id, metric_name, target_value, actual_value, status, notes, action_items } = req.body;

  if (!metric_name) {
    return res.status(400).json({ error: 'Metric name is required' });
  }

  db.run(
    `INSERT INTO bpr_items (session_id, property_id, metric_name, target_value, actual_value, status, notes, action_items)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [req.params.id, property_id, metric_name, target_value, actual_value, status || 'yellow', notes, action_items],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to add BPR item' });
      }
      res.status(201).json({ id: this.lastID, message: 'BPR item added successfully' });
    }
  );
});

// Update BPR item
router.put('/items/:id', (req, res) => {
  const { property_id, metric_name, target_value, actual_value, status, notes, action_items } = req.body;

  db.run(
    `UPDATE bpr_items
     SET property_id = ?, metric_name = ?, target_value = ?, actual_value = ?, status = ?, notes = ?, action_items = ?
     WHERE id = ?`,
    [property_id, metric_name, target_value, actual_value, status, notes, action_items, req.params.id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to update BPR item' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'BPR item not found' });
      }
      res.json({ message: 'BPR item updated successfully' });
    }
  );
});

// Get current week's dashboard data
router.get('/dashboard/current', (req, res) => {
  const queries = {
    // Property status summary
    propertyStatus: `
      SELECT
        status,
        COUNT(*) as count
      FROM properties
      GROUP BY status
    `,

    // Issues by status
    issueStatus: `
      SELECT
        status,
        COUNT(*) as count,
        category
      FROM issues
      WHERE resolved_date IS NULL OR resolved_date >= date('now', '-7 days')
      GROUP BY status, category
    `,

    // Occupancy metrics
    occupancy: `
      SELECT
        p.id,
        p.name,
        COUNT(u.id) as total_units,
        COUNT(CASE WHEN u.status = 'occupied' THEN 1 END) as occupied_units,
        ROUND(CAST(COUNT(CASE WHEN u.status = 'occupied' THEN 1 END) AS FLOAT) /
              NULLIF(COUNT(u.id), 0) * 100, 1) as occupancy_rate
      FROM properties p
      LEFT JOIN units u ON p.id = u.property_id
      GROUP BY p.id
    `,

    // Rent collection
    rentCollection: `
      SELECT
        strftime('%Y-%m', payment_date) as month,
        COUNT(*) as payment_count,
        SUM(amount) as total_collected
      FROM payments
      WHERE payment_date >= date('now', '-90 days')
      GROUP BY month
      ORDER BY month DESC
    `
  };

  const results = {};
  let completed = 0;
  const total = Object.keys(queries).length;

  Object.entries(queries).forEach(([key, query]) => {
    db.all(query, [], (err, rows) => {
      if (err) {
        console.error(`Error in ${key}:`, err);
        results[key] = [];
      } else {
        results[key] = rows;
      }

      completed++;
      if (completed === total) {
        res.json(results);
      }
    });
  });
});

module.exports = router;
