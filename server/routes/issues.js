const express = require('express');
const { db } = require('../database/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

// Get all issues
router.get('/', (req, res) => {
  const { status, priority, property_id } = req.query;

  let query = `
    SELECT
      i.*,
      p.name as property_name,
      u.unit_number,
      reporter.full_name as reporter_name,
      assignee.full_name as assignee_name
    FROM issues i
    LEFT JOIN properties p ON i.property_id = p.id
    LEFT JOIN units u ON i.unit_id = u.id
    LEFT JOIN users reporter ON i.reported_by = reporter.id
    LEFT JOIN users assignee ON i.assigned_to = assignee.id
    WHERE 1=1
  `;

  const params = [];

  if (status) {
    query += ' AND i.status = ?';
    params.push(status);
  }

  if (priority) {
    query += ' AND i.priority = ?';
    params.push(priority);
  }

  if (property_id) {
    query += ' AND i.property_id = ?';
    params.push(property_id);
  }

  query += ' ORDER BY i.reported_date DESC';

  db.all(query, params, (err, issues) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Failed to fetch issues' });
    }
    res.json(issues);
  });
});

// Get single issue
router.get('/:id', (req, res) => {
  const query = `
    SELECT
      i.*,
      p.name as property_name,
      p.location as property_location,
      u.unit_number,
      reporter.full_name as reporter_name,
      reporter.email as reporter_email,
      assignee.full_name as assignee_name,
      assignee.email as assignee_email
    FROM issues i
    LEFT JOIN properties p ON i.property_id = p.id
    LEFT JOIN units u ON i.unit_id = u.id
    LEFT JOIN users reporter ON i.reported_by = reporter.id
    LEFT JOIN users assignee ON i.assigned_to = assignee.id
    WHERE i.id = ?
  `;

  db.get(query, [req.params.id], (err, issue) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (!issue) {
      return res.status(404).json({ error: 'Issue not found' });
    }
    res.json(issue);
  });
});

// Create issue
router.post('/', (req, res) => {
  const {
    title, description, category, priority, property_id, unit_id,
    assigned_to, due_date
  } = req.body;

  if (!title || !description || !category) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  // Determine initial status based on Working Together principles
  // Yellow = needs attention, Red = critical/overdue, Green = resolved
  let initialStatus = 'yellow';
  if (priority === 'high' || priority === 'critical') {
    initialStatus = 'red';
  }

  db.run(
    `INSERT INTO issues (title, description, category, priority, status, property_id,
                        unit_id, reported_by, assigned_to, due_date)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [title, description, category, priority || 'medium', initialStatus, property_id,
     unit_id, req.user.id, assigned_to, due_date],
    function(err) {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: 'Failed to create issue' });
      }
      res.status(201).json({ id: this.lastID, message: 'Issue created successfully' });
    }
  );
});

// Update issue
router.put('/:id', (req, res) => {
  const {
    title, description, category, priority, status, property_id, unit_id,
    assigned_to, due_date, cost
  } = req.body;

  db.run(
    `UPDATE issues
     SET title = ?, description = ?, category = ?, priority = ?, status = ?,
         property_id = ?, unit_id = ?, assigned_to = ?, due_date = ?, cost = ?
     WHERE id = ?`,
    [title, description, category, priority, status, property_id, unit_id,
     assigned_to, due_date, cost, req.params.id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to update issue' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Issue not found' });
      }
      res.json({ message: 'Issue updated successfully' });
    }
  );
});

// Resolve issue
router.post('/:id/resolve', (req, res) => {
  const { resolution, cost } = req.body;

  if (!resolution) {
    return res.status(400).json({ error: 'Resolution description required' });
  }

  db.run(
    `UPDATE issues
     SET status = 'green', resolution = ?, resolved_date = CURRENT_TIMESTAMP, cost = ?
     WHERE id = ?`,
    [resolution, cost || 0, req.params.id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to resolve issue' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Issue not found' });
      }
      res.json({ message: 'Issue resolved successfully' });
    }
  );
});

// Escalate issue to red status
router.post('/:id/escalate', (req, res) => {
  db.run(
    `UPDATE issues SET status = 'red', priority = 'high' WHERE id = ?`,
    [req.params.id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to escalate issue' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Issue not found' });
      }
      res.json({ message: 'Issue escalated to red status' });
    }
  );
});

// Delete issue
router.delete('/:id', (req, res) => {
  db.run('DELETE FROM issues WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Failed to delete issue' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Issue not found' });
    }
    res.json({ message: 'Issue deleted successfully' });
  });
});

module.exports = router;
